import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import { ClientIpThrottlerGuard } from '../common/client-ip-throttler.guard.js';
import type { PublicUser } from '../users/user.types.js';
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  loginSchema,
  signUpSchema,
  type ForgotPasswordDto,
  type ResetPasswordDto,
  type LoginDto,
  type SignUpDto,
} from './auth.schemas.js';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @UseGuards(ClientIpThrottlerGuard)
  @Post('signup')
  signUp(@Body({ schema: signUpSchema }) body: SignUpDto) {
    return this.authService.signUp(body);
  }

  @Public()
  @UseGuards(ClientIpThrottlerGuard)
  @Post('login')
  @HttpCode(200)
  login(@Body({ schema: loginSchema }) body: LoginDto) {
    return this.authService.login(body);
  }

  @Public()
  @Post('logout')
  @HttpCode(204)
  logout() {
    return this.authService.logout();
  }

  @Public()
  @UseGuards(ClientIpThrottlerGuard)
  @Post('password/forgot')
  @HttpCode(202)
  forgotPassword(
    @Body({ schema: forgotPasswordSchema }) body: ForgotPasswordDto,
  ) {
    this.authService.requestPasswordReset(body);
  }

  @Public()
  @Post('password/reset')
  @HttpCode(204)
  resetPassword(@Body({ schema: resetPasswordSchema }) body: ResetPasswordDto) {
    return this.authService.resetPassword(body);
  }

  @Get('me')
  me(@CurrentUser() user: PublicUser) {
    return this.authService.me(user);
  }
}
