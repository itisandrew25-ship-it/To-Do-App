import { Todo } from './Todo';

export type AuditAction =
  | 'CREATED'
  | 'UPDATED'
  | 'STATUS_CHANGED'
  | 'BULK_STATUS_CHANGED'
  | 'DELETED';

export interface AuditLog {
  _id: string;
  todoId: number;
  userId: number;
  action: AuditAction;
  previousState: Todo | null;
  newState: Todo | null;
  createdAt: string;
}
