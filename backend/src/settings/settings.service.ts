import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserSettings } from './entities/user-settings.entity';

export interface UpdateSettingsDto {
  darkTheme?: boolean;
  accentColor?: string;
  notificationsEnabled?: boolean;
  reminderSound?: boolean;
  name?: string;
  email?: string;
}

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(UserSettings)
    private settingsRepository: Repository<UserSettings>,
  ) {}

  async create(data: Partial<UserSettings>): Promise<UserSettings> {
    const settings = new UserSettings();
    settings.id = 1;
    settings.darkTheme = data.darkTheme || false;
    settings.accentColor = data.accentColor || 'curator-blue';
    settings.notificationsEnabled = data.notificationsEnabled !== false;
    settings.reminderSound = data.reminderSound !== false;

    return this.settingsRepository.save(settings);
  }

  async findOne(): Promise<UserSettings | null> {
    return this.settingsRepository.findOneBy({ id: 1 });
  }

  async update(updateSettingsDto: UpdateSettingsDto): Promise<UserSettings> {
    let settings = await this.findOne();

    if (!settings) {
      settings = await this.create({});
    }

    if (updateSettingsDto.darkTheme !== undefined) {
      settings.darkTheme = updateSettingsDto.darkTheme;
    }
    if (updateSettingsDto.accentColor !== undefined) {
      settings.accentColor = updateSettingsDto.accentColor;
    }
    if (updateSettingsDto.notificationsEnabled !== undefined) {
      settings.notificationsEnabled = updateSettingsDto.notificationsEnabled;
    }
    if (updateSettingsDto.reminderSound !== undefined) {
      settings.reminderSound = updateSettingsDto.reminderSound;
    }
    if (updateSettingsDto.name !== undefined) {
      settings.name = updateSettingsDto.name;
    }
    if (updateSettingsDto.email !== undefined) {
      settings.email = updateSettingsDto.email;
    }

    return this.settingsRepository.save(settings);
  }
}
