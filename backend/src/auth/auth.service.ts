import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import {
  PasswordHasher,
  PasswordResetService,
  SignInService,
} from '@nestjs/authentication';
import type { PublicUser } from '../users/user.types.js';
import { UsersService } from '../users/users.service.js';
import type {
  ForgotPasswordDto,
  ResetPasswordDto,
  LoginDto,
  SignUpDto,
} from './auth.schemas.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly passwordHasher: PasswordHasher,
    private readonly signInService: SignInService,
    private readonly passwordResetService: PasswordResetService,
  ) {}

  async signUp({ password, ...profile }: SignUpDto) {
    if (await this.usersService.findByEmail(profile.email)) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await this.passwordHasher.hash(password);
    const user = await this.usersService.create({ ...profile, passwordHash });
    await this.signInService.signIn(user.id, { method: 'password' });

    return this.usersService.toResponse(user);
  }

  async login({ email, password }: LoginDto) {
    const found = await this.usersService.findWithPasswordHash(email);
    const valid = await this.passwordHasher.verify(
      password,
      found?.passwordHash,
    );

    if (!valid || !found) {
      throw new UnauthorizedException('Invalid email or password');
    }

    await this.signInService.signIn(found.id, { method: 'password' });
    const { passwordHash: _, ...user } = found;

    return this.usersService.toResponse(user);
  }

  async logout() {
    if (!(await this.signInService.signOut())) {
      throw new UnauthorizedException();
    }
  }

  me(user: PublicUser) {
    return this.usersService.toResponse(user);
  }

  requestPasswordReset({ email }: ForgotPasswordDto) {
    this.passwordResetService.request(email);
  }

  async resetPassword({ token, password }: ResetPasswordDto) {
    const result = await this.passwordResetService.reset(token, password, {
      signIn: true,
    });
    if (!result) {
      throw new BadRequestException(
        'This reset link is invalid or has expired',
      );
    }
  }
}
