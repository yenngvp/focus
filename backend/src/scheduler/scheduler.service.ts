import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { TasksService } from '../tasks/tasks.service';

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);

  constructor(private readonly tasksService: TasksService) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async cleanCompletedTasks() {
    try {
      const deleted = await this.tasksService.cleanCompletedPreviousDays();
      this.logger.log(`Daily cleanup: removed ${deleted} completed task(s) from previous days`);
    } catch (error) {
      this.logger.error('Daily cleanup failed', error);
    }
  }
}
