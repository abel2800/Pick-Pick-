import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import * as nodemailer from 'nodemailer';
import { RegisterDto, LoginDto, VerifyOtpDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const { 
      email, 
      password, 
      firstName, 
      lastName, 
      phone, 
      role = 'customer',
      vehicleType,
      licenseNumber,
      plateNumber,
      year,
      color,
      model
    } = registerDto;

    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new BadRequestException('User already exists with this email');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash: hashedPassword,
        fullName: `${firstName} ${lastName}`,
        phone,
        isDriver: role === 'driver',
        role: role.toUpperCase(),
      },
    });

    // If driver, create vehicle record
    if (role === 'driver' && plateNumber) {
      await this.prisma.vehicle.create({
        data: {
          driverId: user.id,
          plate: plateNumber || '',
          model: model || 'Unknown',
          color: color || 'Unknown',
          seats: 4, // Default seats, can be made configurable
        },
      });
    }

    // Generate OTP for email verification
    const otp = this.generateOTP();
    await this.storeOTP(email, otp);

    // Send OTP via email (in production, use a proper email service)
    await this.sendOTPEmail(email, otp);

    // Return user without password hash and temporary token for OTP verification
    const { passwordHash, ...userWithoutPassword } = user;
    return {
      user: userWithoutPassword,
      message: 'Registration successful. Please verify your email with the OTP sent.',
    };
  }

  async verifyOTP(verifyOtpDto: VerifyOtpDto) {
    const { email, otp } = verifyOtpDto;

    // Verify OTP
    const storedOTP = await this.getStoredOTP(email);
    if (!storedOTP || storedOTP !== otp) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    // Mark user as verified (you might want to add an isVerified field to User model)
    await this.prisma.user.update({
      where: { email },
      data: { /* Add verification logic here if needed */ },
    });

    // Remove used OTP
    await this.removeOTP(email);

    // Generate tokens
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new BadRequestException('User not found');
    }

    return this.generateTokens(user);
  }

  async validateUser(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return null;
    }

    const { passwordHash, ...result } = user;
    return result;
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.generateTokens(user);
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || 'your-refresh-secret',
      });

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      return this.generateTokens(user);
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private async generateTokens(user: any) {
    const payload = { email: user.email, sub: user.id, isDriver: user.isDriver };

    const accessToken = this.jwtService.sign(payload, { expiresIn: '15m' });
    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET || 'your-refresh-secret',
      expiresIn: '7d',
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        isDriver: user.isDriver,
      },
    };
  }

  private generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  private async storeOTP(email: string, otp: string) {
    // In production, use Redis or a proper cache
    // For now, we'll store in memory (not persistent across restarts)
    // You should implement proper OTP storage
  }

  private async getStoredOTP(email: string): Promise<string | null> {
    // In production, retrieve from Redis or cache
    // For now, return null (OTP verification won't work in this demo)
    return null;
  }

  private async removeOTP(email: string) {
    // Remove OTP from storage
  }

  private async sendOTPEmail(email: string, otp: string) {
    // Create transporter (in production, use proper SMTP service)
    const transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      auth: {
        user: 'ethereal.user@ethereal.email',
        pass: 'ethereal.pass',
      },
    });

    const mailOptions = {
      from: 'Pick Pick <noreply@pickpick.app>',
      to: email,
      subject: 'Verify Your Email - Pick Pick',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Welcome to Pick Pick!</h2>
          <p>Thank you for registering with Pick Pick Ethiopia.</p>
          <p>Your verification code is:</p>
          <h1 style="background-color: #f0f0f0; padding: 20px; text-align: center; font-size: 24px;">${otp}</h1>
          <p>This code will expire in 10 minutes.</p>
          <p>If you didn't request this code, please ignore this email.</p>
        </div>
      `,
    };

    try {
      await transporter.sendMail(mailOptions);
      console.log(`OTP email sent to ${email}`);
    } catch (error) {
      console.error('Error sending OTP email:', error);
      // In production, you might want to throw an error here
    }
  }
}
