import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export enum AuditAction {
  CREATED = 'CREATED',
  UPDATED = 'UPDATED',
  STATUS_CHANGED = 'STATUS_CHANGED',
  BULK_STATUS_CHANGED = 'BULK_STATUS_CHANGED',
  DELETED = 'DELETED',
}

@Schema({
  collection: 'audit_logs',
  timestamps: { createdAt: true, updatedAt: false },
  versionKey: false,
})
export class AuditLog {
  @Prop({ required: true, index: true })
  todoId: number;

  @Prop({ required: true, index: true })
  userId: number;

  @Prop({ required: true, enum: AuditAction, type: String })
  action: AuditAction;

  @Prop({ type: Object, default: null })
  previousState: Record<string, unknown> | null;

  @Prop({ type: Object, default: null })
  newState: Record<string, unknown> | null;

  createdAt: Date;
}

export type AuditLogDocument = HydratedDocument<AuditLog>;
export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);
