import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('user_profile')
export class UserProfile {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', default: 'Alex Sterling' })
  name: string;

  @Column({ type: 'varchar', default: 'alex.sterling@focuson.app' })
  email: string;
}
