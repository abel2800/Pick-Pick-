import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto } from './dto/users.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { profile: true, vehicle: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: { profile: true, vehicle: true },
    });
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const user = await this.prisma.user.update({
      where: { id },
      data: updateUserDto,
      include: { profile: true, vehicle: true },
    });

    return user;
  }

  async updateProfile(id: string, profileData: any) {
    // Check if profile exists
    const existingProfile = await this.prisma.profile.findUnique({
      where: { userId: id },
    });

    if (existingProfile) {
      return this.prisma.profile.update({
        where: { userId: id },
        data: profileData,
      });
    } else {
      return this.prisma.profile.create({
        data: {
          userId: id,
          ...profileData,
        },
      });
    }
  }
}
