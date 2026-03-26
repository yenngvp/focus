import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserProfile } from './entities/user-profile.entity';

export interface UpdateProfileDto {
  name?: string;
  email?: string;
}

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(UserProfile)
    private profileRepository: Repository<UserProfile>,
  ) {}

  async findOne(): Promise<UserProfile | null> {
    return this.profileRepository.findOneBy({ id: 1 });
  }

  async create(data: Partial<UserProfile>): Promise<UserProfile> {
    const profile = new UserProfile();
    profile.id = 1;
    profile.name = data.name || 'Alex Sterling';
    profile.email = data.email || 'alex.sterling@focuson.app';
    return this.profileRepository.save(profile);
  }

  async update(dto: UpdateProfileDto): Promise<UserProfile> {
    let profile = await this.findOne();
    if (!profile) {
      profile = await this.create({});
    }
    if (dto.name !== undefined) profile.name = dto.name;
    if (dto.email !== undefined) profile.email = dto.email;
    return this.profileRepository.save(profile);
  }
}
