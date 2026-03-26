import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('user_settings')
export class UserSettings {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: false })
  darkTheme: boolean;

  @Column({ default: 'curator-blue' })
  accentColor: string;

  @Column({ default: true })
  notificationsEnabled: boolean;

  @Column({ default: true })
  reminderSound: boolean;

  @Column({ type: 'varchar', nullable: true })
  name: string | null;

  @Column({ type: 'varchar', nullable: true })
  email: string | null;
}
