import { Controller, Post, Get, Body, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { GoogleAuthGuard } from './guards/google-auth.guard';
import { AppleAuthGuard } from './guards/apple-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  register(@Body() body: { email: string; password: string; name?: string }) {
    return this.authService.register(body.email, body.password, body.name);
  }

  @UseGuards(LocalAuthGuard)
  @Post('login')
  login(@Req() req) {
    return this.authService.generateToken(req.user);
  }

  @UseGuards(GoogleAuthGuard)
  @Get('google')
  googleLogin() {} // Redirects to Google

  @UseGuards(GoogleAuthGuard)
  @Get('google/callback')
  googleCallback(@Req() req) {
    return this.authService.generateToken(req.user);
  }

  @UseGuards(AppleAuthGuard)
  @Get('apple')
  appleLogin() {} // Redirects to Apple

  @UseGuards(AppleAuthGuard)
  @Post('apple/callback') // Apple uses POST for callback
  appleCallback(@Req() req) {
    return this.authService.generateToken(req.user);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  getProfile(@Req() req) {
    return req.user;
  }
}