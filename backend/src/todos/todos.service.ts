import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Todo } from '@prisma/client';
import { AuditLogService } from '../audit-log/audit-log.service';
import { AuditAction } from '../audit-log/schemas/audit-log.schema';
import { PrismaService } from '../prisma/prisma.service';
import { BulkStatusDto } from './dto/bulk-status.dto';
import { CreateTodoDto } from './dto/create-todo.dto';
import { QueryTodosDto } from './dto/query-todos.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { canTransition, sourcesFor } from './todo-status.transitions';

@Injectable()
export class TodosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLog: AuditLogService,
  ) {}

  async findAll(query: QueryTodosDto) {
    const { userId, status, priority, search, page, limit } = query;

    const where: Prisma.TodoWhereInput = {
      userId,
      status,
      priority,
      ...(search ? { title: { contains: search, mode: 'insensitive' } } : {}),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.todo.findMany({
        where,
        orderBy: { createdAt: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.todo.count({ where }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: number): Promise<Todo> {
    const todo = await this.prisma.todo.findUnique({ where: { id } });

    if (!todo) {
      throw new NotFoundException(`Todo #${id} not found`);
    }

    return todo;
  }

  async create(dto: CreateTodoDto): Promise<Todo> {
    const user = await this.prisma.user.findUnique({
      where: { id: dto.userId },
    });

    if (!user) {
      throw new NotFoundException(`User #${dto.userId} not found`);
    }

    const todo = await this.prisma.todo.create({ data: dto });

    await this.auditLog.record({
      todoId: todo.id,
      userId: todo.userId,
      action: AuditAction.CREATED,
      newState: todo,
    });

    return todo;
  }

  async update(id: number, dto: UpdateTodoDto): Promise<Todo> {
    const previous = await this.findOne(id);

    if (dto.status && !canTransition(previous.status, dto.status)) {
      throw new BadRequestException(
        `Cannot change status from ${previous.status} to ${dto.status}`,
      );
    }

    const updated = await this.prisma.todo.update({ where: { id }, data: dto });

    const onlyStatusChanged =
      dto.status !== undefined &&
      dto.status !== previous.status &&
      dto.title === undefined &&
      dto.priority === undefined;

    await this.auditLog.record({
      todoId: id,
      userId: updated.userId,
      action: onlyStatusChanged
        ? AuditAction.STATUS_CHANGED
        : AuditAction.UPDATED,
      previousState: previous,
      newState: updated,
    });

    return updated;
  }

  async bulkUpdateStatus({ userId, status }: BulkStatusDto) {
    const { previous, updated } = await this.prisma.$transaction(async tx => {
      const toUpdate = await tx.todo.findMany({
        where: { userId, status: { in: sourcesFor(status) } },
      });
      const ids = toUpdate.map(todo => todo.id);

      await tx.todo.updateMany({
        where: { id: { in: ids } },
        data: { status },
      });

      const after = await tx.todo.findMany({
        where: { id: { in: ids } },
        orderBy: { createdAt: 'asc' },
      });

      return { previous: toUpdate, updated: after };
    });

    const afterById = new Map(updated.map(todo => [todo.id, todo]));

    await this.auditLog.record(
      previous.map(todo => ({
        todoId: todo.id,
        userId,
        action: AuditAction.BULK_STATUS_CHANGED,
        previousState: todo,
        newState: afterById.get(todo.id) ?? null,
      })),
    );

    return { updated: updated.length, todos: updated };
  }

  async remove(id: number): Promise<void> {
    const previous = await this.findOne(id);

    await this.prisma.todo.delete({ where: { id } });

    await this.auditLog.record({
      todoId: id,
      userId: previous.userId,
      action: AuditAction.DELETED,
      previousState: previous,
    });
  }

  async removeCompleted(userId: number) {
    const deleted = await this.prisma.$transaction(async tx => {
      const done = await tx.todo.findMany({
        where: { userId, status: 'DONE' },
      });

      await tx.todo.deleteMany({
        where: { id: { in: done.map(todo => todo.id) } },
      });

      return done;
    });

    await this.auditLog.record(
      deleted.map(todo => ({
        todoId: todo.id,
        userId,
        action: AuditAction.DELETED,
        previousState: todo,
      })),
    );

    return { deleted: deleted.length, ids: deleted.map(todo => todo.id) };
  }

  findLogs(id: number) {
    return this.auditLog.findByTodo(id);
  }
}
