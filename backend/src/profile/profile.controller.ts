import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { ProfileService, UpdateProfileDto } from './profile.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('profile')
@UseGuards(JwtAuthGuard)
export class ProfileController {
  constructor(private profileService: ProfileService) {}

  @Get()
  findOne() {
    return this.profileService.findOne();
  }

  @Put()
  update(@Body() dto: UpdateProfileDto) {
    return this.profileService.update(dto);
  }
}
