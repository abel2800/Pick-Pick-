import { Controller, Get, Patch, Body, UseGuards, Request, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UsersService } from './users.service';
import { UpdateUserDto, UpdateProfileDto } from './dto/users.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  async getProfile(@Request() req) {
    return this.usersService.findOne(req.user.id);
  }

  @Patch('me')
  async updateProfile(@Request() req, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(req.user.id, updateUserDto);
  }

  @Patch('me/profile')
  async updateUserProfile(@Request() req, @Body() updateProfileDto: UpdateProfileDto) {
    return this.usersService.updateProfile(req.user.id, updateProfileDto);
  }

  @Patch('me/avatar')
  @UseInterceptors(FileInterceptor('avatar'))
  async uploadAvatar(@Request() req, @UploadedFile() file: Express.Multer.File) {
    // In a real implementation, you'd upload to S3 or similar
    const avatarUrl = `/uploads/avatars/${req.user.id}-${Date.now()}.${file.mimetype.split('/')[1]}`;

    // Here you would save the file and get the URL
    // For now, we'll just return a mock URL
    const mockAvatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${req.user.id}`;

    return this.usersService.updateProfile(req.user.id, { avatarUrl: mockAvatarUrl });
  }
}
