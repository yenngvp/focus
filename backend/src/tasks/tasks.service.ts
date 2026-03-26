import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, LessThan, Repository } from 'typeorm';
import { Task } from './entities/task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Category } from '../categories/entities/category.entity';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task) private tasksRepository: Repository<Task>,
    @InjectRepository(Category) private categoriesRepository: Repository<Category>,
  ) {}

  async create(createTaskDto: CreateTaskDto): Promise<Task> {
    const task = new Task();
    task.title = createTaskDto.title;
    task.description = createTaskDto.description ?? null;
    task.priority = createTaskDto.priority || 'medium';
    task.dueDate = createTaskDto.dueDate ?? null;
    task.reminderTime = createTaskDto.reminderTime ?? null;
    task.isCompleted = false;
    task.subtasks = [];
    task.categories = [];

    if (createTaskDto.categoryIds && createTaskDto.categoryIds.length > 0) {
      const categories = await this.categoriesRepository.findBy({
        id: In(createTaskDto.categoryIds),
      });
      task.categories = categories;
    }

    return this.tasksRepository.save(task);
  }

  async findAll(): Promise<Task[]> {
    return this.tasksRepository.find({
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findOne(id: number): Promise<Task> {
    const task = await this.tasksRepository.findOneBy({ id });
    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }
    return task;
  }

  async update(id: number, updateTaskDto: UpdateTaskDto): Promise<Task> {
    const task = await this.findOne(id);

    if (updateTaskDto.title !== undefined) {
      task.title = updateTaskDto.title;
    }
    if (updateTaskDto.description !== undefined) {
      task.description = updateTaskDto.description;
    }
    if (updateTaskDto.priority !== undefined) {
      task.priority = updateTaskDto.priority;
    }
    if (updateTaskDto.dueDate !== undefined) {
      task.dueDate = updateTaskDto.dueDate;
    }
    if (updateTaskDto.reminderTime !== undefined) {
      task.reminderTime = updateTaskDto.reminderTime;
    }
    if (updateTaskDto.isCompleted !== undefined) {
      task.isCompleted = updateTaskDto.isCompleted;
      task.completedAt = updateTaskDto.isCompleted ? new Date() : (null);
    }

    if (
      updateTaskDto.categoryIds !== undefined &&
      updateTaskDto.categoryIds.length >= 0
    ) {
      if (updateTaskDto.categoryIds.length > 0) {
        const categories = await this.categoriesRepository.findBy({
          id: In(updateTaskDto.categoryIds),
        });
        task.categories = categories;
      } else {
        task.categories = [];
      }
    }

    return this.tasksRepository.save(task);
  }

  async toggleComplete(id: number): Promise<Task> {
    const task = await this.findOne(id);
    task.isCompleted = !task.isCompleted;
    task.completedAt = task.isCompleted ? new Date() : (null);
    return this.tasksRepository.save(task);
  }

  async delete(id: number): Promise<void> {
    const task = await this.findOne(id);
    await this.tasksRepository.remove(task);
  }

  async cleanCompletedPreviousDays(): Promise<number> {
    const startOfToday = new Date()
    startOfToday.setHours(0, 0, 0, 0)
    const toDelete = await this.tasksRepository.find({
      where: { isCompleted: true, completedAt: LessThan(startOfToday) },
    })
    if (toDelete.length > 0) {
      await this.tasksRepository.remove(toDelete)
    }
    return toDelete.length
  }

  async findOverduePending(): Promise<Task[]> {
    const startOfToday = new Date()
    startOfToday.setHours(0, 0, 0, 0)
    const todayStr = startOfToday.toISOString().split('T')[0]
    return this.tasksRepository
      .createQueryBuilder('task')
      .where('task.isCompleted = false')
      .andWhere('task.dueDate IS NOT NULL')
      .andWhere('task.dueDate < :today', { today: todayStr })
      .orderBy('task.dueDate', 'ASC')
      .getMany()
  }
}
