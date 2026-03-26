import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from './auth/auth.module';
import { TasksModule } from './tasks/tasks.module';
import { SubtasksModule } from './subtasks/subtasks.module';
import { CategoriesModule } from './categories/categories.module';
import { SettingsModule } from './settings/settings.module';
import { ProfileModule } from './profile/profile.module';
import { Task } from './tasks/entities/task.entity';
import { Subtask } from './subtasks/entities/subtask.entity';
import { Category } from './categories/entities/category.entity';
import { UserSettings } from './settings/entities/user-settings.entity';
import { UserProfile } from './profile/entities/user-profile.entity';
import { CategoriesService } from './categories/categories.service';
import { SettingsService } from './settings/settings.service';
import { ProfileService } from './profile/profile.service';
import { SchedulerModule } from './scheduler/scheduler.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get<string>('DB_USERNAME', 'postgres'),
        password: configService.get<string>('DB_PASSWORD', 'postgres'),
        database: configService.get<string>('DB_DATABASE', 'curator'),
        entities: [Task, Subtask, Category, UserSettings, UserProfile],
        synchronize: true,
        logging: process.env.NODE_ENV === 'development',
      }),
    }),
    TypeOrmModule.forFeature([Category, UserSettings, UserProfile]),
    ScheduleModule.forRoot(),
    AuthModule,
    TasksModule,
    SubtasksModule,
    CategoriesModule,
    SettingsModule,
    ProfileModule,
    SchedulerModule,
  ],
})
export class AppModule implements OnModuleInit {
  constructor(
    private categoriesService: CategoriesService,
    private settingsService: SettingsService,
    private profileService: ProfileService,
  ) {}

  async onModuleInit() {
    await this.seedCategories();
    await this.seedUserSettings();
    await this.seedProfile();
  }

  private async seedCategories() {
    try {
      const count = await this.categoriesService.countAll();
      if (count === 0) {
        for (const cat of [
          { name: 'Design System', color: '#799dff' },
          { name: 'Q4 Roadmap', color: '#fd9df6' },
          { name: 'Personal', color: '#0052cf' },
        ]) {
          await this.categoriesService.create(cat);
        }
        console.log('✓ Categories seeded');
      }
    } catch (error) {
      console.error('Failed to seed categories:', error);
    }
  }

  private async seedUserSettings() {
    try {
      const settings = await this.settingsService.findOne();
      if (!settings) {
        await this.settingsService.create({
          darkTheme: false,
          accentColor: 'blue',
          notificationsEnabled: true,
          reminderSound: true,
        });
        console.log('✓ User settings seeded');
      }
    } catch (error) {
      console.error('Failed to seed user settings:', error);
    }
  }

  private async seedProfile() {
    try {
      const profile = await this.profileService.findOne();
      if (!profile) {
        await this.profileService.create({
          name: 'Alex Sterling',
          email: 'alex.sterling@focuson.app',
        });
        console.log('✓ User profile seeded');
      }
    } catch (error) {
      console.error('Failed to seed profile:', error);
    }
  }
}
