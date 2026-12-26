import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { RegisterRequest } from './dto/register.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { hash, verify } from 'argon2';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import type { JwtPayload } from './interfaces/jwt.interface.js';
import { LoginRequest } from './dto/login.dto.js';
import type { Request, Response } from 'express';
import { isDev } from '../utils/is-dev.utils.js';

@Injectable()
export class AuthService {
  private readonly JWT_SECRET: string;
  private readonly JWT_ACCESS_TOKEN_TTL: string;
  private readonly JWT_REFRESH_TOKEN_TTL: string;
  private readonly COOKIE_DOMAIN: string;

  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
  ) {
    this.JWT_SECRET = this.configService.getOrThrow<string>('JWT_SECRET');
    this.JWT_ACCESS_TOKEN_TTL = this.configService.getOrThrow<string>(
      'JWT_ACCESS_TOKEN_TTL',
    );
    this.JWT_REFRESH_TOKEN_TTL = this.configService.getOrThrow<string>(
      'JWT_REFRESH_TOKEN_TTL',
    );
    this.COOKIE_DOMAIN = this.configService.getOrThrow<string>('COOKIE_DOMAIN');
  }

  async register(res: Response, dto: RegisterRequest) {
    const { name, mail, pass } = dto;
    const existingUser = await this.prismaService.user.findUnique({
      where: { email: mail },
    });
    if (existingUser) {
      const message = `User with email ${mail} already registered. Define another mail`;
      throw new ConflictException(message);
    }
    const user = await this.prismaService.user.create({
      data: {
        email: mail,
        name,
        password: await hash(pass),
      },
    });
    return this.auth(res, user.id);
  }

  async login(res: Response, dto: LoginRequest) {
    const { mail, pass } = dto;
    const user = await this.prismaService.user.findUnique({
      where: {
        email: mail,
      },
    });
    if (!user) {
      throw new NotFoundException('User not found !');
    }
    const isPasswordValid = await verify(user.password, pass);
    if (!isPasswordValid) {
      throw new NotFoundException('User not found !');
    }
    return this.auth(res, user.id);
  }

  async refresh(req: Request, res: Response) {
    const refreshToken = req.cookies['trefresh'];
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token not valid');
    }
    const payload: JwtPayload = await this.jwtService.verifyAsync(refreshToken);
    if (payload) {
      const user = await this.prismaService.user.findUnique({
        where: { id: payload.id },
      });
      if (!user) {
        throw new NotFoundException('User not found !');
      }
      return this.auth(res, user.id);
    }
    // By logic:
    // throw new NotFoundException('User not found !');
  }

  async logout(res: Response) {
    this.setCookie(res, 'trefresh', new Date(0));
    return true;
  }

  async validate(id: string) {
    const user = this.prismaService.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  private auth(res: Response, id: string) {
    const { accessToken, refreshToken } = this.generateTokens(id);
    this.setCookie(res, refreshToken, new Date(Date.now() + 60 * 60 * 24 * 7));
    return { accessToken };
  }

  private generateTokens(id: string) {
    const payload: JwtPayload = { id };
    const accessToken = this.jwtService.sign(payload, {
      expiresIn: this.JWT_ACCESS_TOKEN_TTL,
      secret: this.JWT_SECRET,
    } as JwtSignOptions);
    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: this.JWT_REFRESH_TOKEN_TTL,
      secret: this.JWT_SECRET,
    } as JwtSignOptions);
    return {
      accessToken,
      refreshToken,
    };
  }

  private setCookie(res: Response, value: string, expires: Date) {
    // httpOnly: true   - settings let send and receive cookie with server without client
    res.cookie('trefresh', value, {
      httpOnly: true,
      domain: this.COOKIE_DOMAIN,
      expires,
      secure: !isDev(this.configService), // if true protocol https using
      sameSite: isDev(this.configService) ? 'none' : 'lax',
    });
  }
}
