import React, { useState, useEffect } from 'react';
import classNames from 'classnames';
import { PRIORITIES, PRIORITY_LABELS, TodoPriority } from '../types/Todo';

interface Props {
  todosCount: number;
  isAllCompleted: boolean;
  onAddTodo: (title: string, priority: TodoPriority) => Promise<void>;
  isSubmitting: boolean;
  onError: (message: string) => void;
  inputRef: React.RefObject<HTMLInputElement>;
  onToggleAll: () => void;
}

export const Header: React.FC<Props> = ({
  todosCount,
  isAllCompleted,
  onAddTodo,
  isSubmitting,
  onError,
  inputRef,
  onToggleAll,
}) => {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TodoPriority>('MEDIUM');

  useEffect(() => {
    if (!isSubmitting) {
      inputRef.current?.focus();
    }
  }, [inputRef, isSubmitting]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      onError('Title should not be empty');

      return;
    }

    onAddTodo(trimmedTitle, priority)
      .then(() => {
        setTitle('');
      })
      .catch(() => {});
  };

  return (
    <header className="todoapp__header">
      <form className="todoapp__form" onSubmit={handleSubmit}>
        {todosCount > 0 && (
          <button
            type="button"
            className={classNames('todoapp__toggle-all', {
              active: isAllCompleted,
            })}
            data-cy="ToggleAllButton"
            title="Toggle all"
            onClick={onToggleAll}
          >
            <i className="fa-solid fa-check-double" />
          </button>
        )}

        <input
          ref={inputRef}
          disabled={isSubmitting}
          data-cy="NewTodoField"
          type="text"
          className="todoapp__new-todo"
          placeholder="What needs to be done?"
          value={title}
          onChange={event => setTitle(event.target.value)}
        />
      </form>

      <div className="priority-picker" role="radiogroup" aria-label="Priority">
        <span className="priority-picker__label">Priority</span>
        {PRIORITIES.map(option => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={priority === option}
            className={classNames(
              'priority-picker__option',
              `priority-picker__option--${option.toLowerCase()}`,
              { 'priority-picker__option--active': priority === option },
            )}
            onClick={() => {
              setPriority(option);
              inputRef.current?.focus();
            }}
          >
            {PRIORITY_LABELS[option]}
          </button>
        ))}
      </div>
    </header>
  );
};
