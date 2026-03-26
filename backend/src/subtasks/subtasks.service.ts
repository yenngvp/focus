import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subtask } from './entities/subtask.entity';
import { Task } from '../tasks/entities/task.entity';
import { CreateSubtaskDto } from './dto/create-subtask.dto';
import { UpdateSubtaskDto } from './dto/update-subtask.dto';

@Injectable()
export class SubtasksService {
  constructor(
    @InjectRepository(Subtask) private subtasksRepository: Repository<Subtask>,
    @InjectRepository(Task) private tasksRepository: Repository<Task>,
  ) {}

  async create(taskId: number, createSubtaskDto: CreateSubtaskDto): Promise<Subtask> {
    const task = await this.tasksRepository.findOneBy({ id: taskId });
    if (!task) {
      throw new NotFoundException(`Task with ID ${taskId} not found`);
    }

    const subtask = new Subtask();
    subtask.title = createSubtaskDto.title;
    subtask.isCompleted = false;
    subtask.task = task;

    return this.subtasksRepository.save(subtask);
  }

  async findOne(id: number): Promise<Subtask> {
    const subtask = await this.subtasksRepository.findOneBy({ id });
    if (!subtask) {
      throw new NotFoundException(`Subtask with ID ${id} not found`);
    }
    return subtask;
  }

  async update(id: number, updateSubtaskDto: UpdateSubtaskDto): Promise<Subtask> {
    const subtask = await this.findOne(id);

    if (updateSubtaskDto.title !== undefined) {
      subtask.title = updateSubtaskDto.title;
    }
    if (updateSubtaskDto.isCompleted !== undefined) {
      subtask.isCompleted = updateSubtaskDto.isCompleted;
    }

    return this.subtasksRepository.save(subtask);
  }

  async delete(id: number): Promise<void> {
    const subtask = await this.findOne(id);
    await this.subtasksRepository.remove(subtask);
  }
}
