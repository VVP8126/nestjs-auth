import { ConflictException, Injectable } from '@nestjs/common';
import { RegisterRequest } from './dto/register.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { hash } from 'argon2';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { JwtPayload } from './interfaces/jwt.interface.js';

@Injectable()
export class AuthService {
  private readonly JWT_SECRET: string;
  private readonly JWT_ACCESS_TOKEN_TTL: string;
  private readonly JWT_REFRESH_TOKEN_TTL: string;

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
  }

  async register(dto: RegisterRequest) {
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
    return this.generateTokens(user.id);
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
}
