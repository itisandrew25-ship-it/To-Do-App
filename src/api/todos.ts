import { AuditLog } from '../types/AuditLog';
import {
  Paginated,
  Todo,
  TodoPatch,
  TodoPriority,
  TodoStatus,
} from '../types/Todo';
import { client } from '../utils/fetchClient';

export const getTodos = (userId: number) =>
  client
    .get<Paginated<Todo>>(`/todos?userId=${userId}&limit=100`)
    .then(response => response.data);

export const createTodo = (
  userId: number,
  title: string,
  priority?: TodoPriority,
) => client.post<Todo>('/todos', { title, userId, priority });

export const updateTodo = (id: number, patch: TodoPatch) =>
  client.patch<Todo>(`/todos/${id}`, patch);

export const deleteTodo = (id: number) => client.delete(`/todos/${id}`);

export const bulkUpdateStatus = (userId: number, status: TodoStatus) =>
  client.patch<{ updated: number; todos: Todo[] }>('/todos/bulk-status', {
    userId,
    status,
  });

export const deleteCompleted = (userId: number) =>
  client.delete<{ deleted: number; ids: number[] }>(
    `/todos/completed?userId=${userId}`,
  );

export const getTodoLogs = (id: number) =>
  client.get<AuditLog[]>(`/todos/${id}/logs`);
