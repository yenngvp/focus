import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubtasksService } from './subtasks.service';
import { SubtasksController, SubtasksDetailController } from './subtasks.controller';
import { Subtask } from './entities/subtask.entity';
import { Task } from '../tasks/entities/task.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Subtask, Task])],
  providers: [SubtasksService],
  controllers: [SubtasksController, SubtasksDetailController],
  exports: [SubtasksService],
})
export class SubtasksModule {}
