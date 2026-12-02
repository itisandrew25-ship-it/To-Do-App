import React from 'react';
import { Todo, TodoPatch } from '../types/Todo';
import { TodoItem } from './TodoItem';

interface Props {
  todos: Todo[];
  tempTodo: Todo | null;
  loadingTodoIds: number[];
  onDeleteTodo: (id: number) => void;
  onUpdateTodo: (id: number, patch: TodoPatch) => Promise<void>;
  onShowHistory: (todo: Todo) => void;
}

export const TodoList: React.FC<Props> = ({
  todos,
  tempTodo,
  loadingTodoIds,
  onDeleteTodo,
  onUpdateTodo,
  onShowHistory,
}) => {
  return (
    <section className="todoapp__main" data-cy="TodoList">
      {todos.map(todo => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onDelete={onDeleteTodo}
          isLoading={loadingTodoIds.includes(todo.id)}
          onUpdate={onUpdateTodo}
          onShowHistory={onShowHistory}
        />
      ))}

      {tempTodo && <TodoItem todo={tempTodo} isLoading={true} />}
    </section>
  );
};
