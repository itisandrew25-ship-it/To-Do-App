import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, User } from '@prisma/client';
import { AuditLogService } from '../audit-log/audit-log.service';
import { AuditAction } from '../audit-log/schemas/audit-log.schema';
import { PrismaService } from '../prisma/prisma.service';

const SAMPLE_TODOS: Omit<Prisma.TodoCreateManyInput, 'userId'>[] = [
  { title: 'Explore this demo app', status: 'IN_PROGRESS', priority: 'HIGH' },
  {
    title: 'Click a priority chip to change it',
    status: 'TODO',
    priority: 'MEDIUM',
  },
  { title: 'Open the history of a task', status: 'TODO', priority: 'LOW' },
  { title: 'Set up the project locally', status: 'DONE', priority: 'MEDIUM' },
];

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLog: AuditLogService,
  ) {}

  async findOne(id: number): Promise<User> {
    const user = await this.prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new NotFoundException(`User #${id} not found`);
    }

    return user;
  }

  /** Creates an isolated guest user pre-filled with sample todos. */
  async createDemoUser(): Promise<User> {
    const { user, todos } = await this.prisma.$transaction(async tx => {
      const created = await tx.user.create({
        data: {
          name: 'Guest',
          email: `guest-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@demo.local`,
        },
      });

      const guest = await tx.user.update({
        where: { id: created.id },
        data: { name: `Guest #${created.id}` },
      });

      const createdTodos = await Promise.all(
        SAMPLE_TODOS.map(data =>
          tx.todo.create({ data: { ...data, userId: guest.id } }),
        ),
      );

      return { user: guest, todos: createdTodos };
    });

    await this.auditLog.record(
      todos.map(todo => ({
        todoId: todo.id,
        userId: user.id,
        action: AuditAction.CREATED,
        newState: todo,
      })),
    );

    return user;
  }
}
