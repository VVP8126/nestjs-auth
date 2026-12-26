import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { RegisterRequest } from './dto/register.dto.js';
import { LoginRequest } from './dto/login.dto.js';
import type { Request, Response } from 'express';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthResponse } from './dto/auth.dto.js';
import { AuthGuard } from '@nestjs/passport';
import { Authorization } from './decorators/authorization.decorator.js';
import { Authorized } from './decorators/authorized.decorator.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({
    summary: 'Account creation',
    description: "Method creates user's account",
  })
  @ApiOkResponse({ type: AuthResponse })
  @ApiBadRequestResponse({ description: 'Incorrect user data' })
  @ApiConflictResponse({
    description: 'Email allready in base. User should define another email',
  })
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Res({ passthrough: true }) res: Response,
    @Body() dto: RegisterRequest,
  ) {
    return await this.authService.register(res, dto);
  }

  @ApiOperation({
    summary: 'Log in system',
    description: 'Athorizes user, sends token',
  })
  @ApiOkResponse({ type: AuthResponse })
  @ApiBadRequestResponse({ description: 'Incorrect user data' })
  @ApiNotFoundResponse({ description: 'User not found. He should register' })
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Res({ passthrough: true }) res: Response,
    @Body() dto: LoginRequest,
  ) {
    return await this.authService.login(res, dto);
  }

  @ApiOperation({
    summary: 'Token update',
    description: 'Updates access token using refresh token',
  })
  @ApiOkResponse({ type: AuthResponse })
  @ApiUnauthorizedResponse({
    description: 'Refresh-token not found or expired',
  })
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    return await this.authService.refresh(request, response);
  }

  @ApiOperation({
    summary: 'Log out system',
    description: 'Deletes token (from cookie)',
  })
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Res({ passthrough: true }) response: Response) {
    return await this.authService.logout(response);
  }

  @ApiOperation({
    summary: 'User information',
    description: 'Extracts user information',
  })
  // @UseGuards(AuthGuard('jwt'))
  // Similar to @UseGuards(AuthGuard('jwt')) decorator @Authorization()
  @Authorization()
  @Get('user')
  @HttpCode(HttpStatus.OK)
  async user(@Req() request: Request) {
    return request.user;
  }

  // Using of custom decorator to get User ID
  @ApiOperation({
    summary: 'User ID information',
    description: 'Returns user ID',
  })
  @Authorization()
  @Get('userid')
  @HttpCode(HttpStatus.OK)
  async userId(@Authorized('id') id: string) {
    return id;
  }
}
