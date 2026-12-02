export type TodoStatus = 'TODO' | 'IN_PROGRESS' | 'DONE' | 'ARCHIVED';
export type TodoPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export const TODO_STATUSES: TodoStatus[] = [
  'TODO',
  'IN_PROGRESS',
  'DONE',
  'ARCHIVED',
];

export const STATUS_LABELS: Record<TodoStatus, string> = {
  TODO: 'To do',
  IN_PROGRESS: 'In progress',
  DONE: 'Done',
  ARCHIVED: 'Archived',
};

export interface Todo {
  id: number;
  userId: number;
  title: string;
  status: TodoStatus;
  priority: TodoPriority;
  createdAt: string;
  updatedAt: string;
}

export type TodoPatch = Partial<Pick<Todo, 'title' | 'status' | 'priority'>>;

export interface Paginated<T> {
  data: T[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export const PRIORITIES: TodoPriority[] = ['LOW', 'MEDIUM', 'HIGH'];

export const PRIORITY_LABELS: Record<TodoPriority, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
};
