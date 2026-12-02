import { TodoStatus } from '@prisma/client';

export const ALLOWED_TRANSITIONS: Record<TodoStatus, TodoStatus[]> = {
  TODO: ['IN_PROGRESS', 'DONE', 'ARCHIVED'],
  IN_PROGRESS: ['TODO', 'DONE', 'ARCHIVED'],
  DONE: ['TODO', 'IN_PROGRESS', 'ARCHIVED'],
  ARCHIVED: ['TODO'],
};

export const canTransition = (from: TodoStatus, to: TodoStatus): boolean =>
  from === to || ALLOWED_TRANSITIONS[from].includes(to);

/** Statuses from which a transition to `to` is allowed (excluding `to` itself). */
export const sourcesFor = (to: TodoStatus): TodoStatus[] =>
  (Object.keys(ALLOWED_TRANSITIONS) as TodoStatus[]).filter(
    from => from !== to && ALLOWED_TRANSITIONS[from].includes(to),
  );
