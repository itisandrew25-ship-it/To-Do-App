import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuditAction, AuditLog } from './schemas/audit-log.schema';

export interface AuditEntry {
  todoId: number;
  userId: number;
  action: AuditAction;
  previousState?: object | null;
  newState?: object | null;
}

@Injectable()
export class AuditLogService {
  private readonly logger = new Logger(AuditLogService.name);

  constructor(
    @InjectModel(AuditLog.name) private readonly auditModel: Model<AuditLog>,
  ) {}

  /** Writes log entries; failures are logged but never break the request. */
  async record(entries: AuditEntry | AuditEntry[]): Promise<void> {
    const list = Array.isArray(entries) ? entries : [entries];

    if (list.length === 0) {
      return;
    }

    try {
      await this.auditModel.insertMany(
        list.map(entry => ({
          ...entry,
          previousState: entry.previousState ?? null,
          newState: entry.newState ?? null,
        })),
      );
    } catch (error) {
      this.logger.error('Failed to write audit log', error as Error);
    }
  }

  findByTodo(todoId: number) {
    return this.auditModel
      .find({ todoId })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
  }
}
