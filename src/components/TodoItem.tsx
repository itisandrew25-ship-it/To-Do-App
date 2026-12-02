import React, { useEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import {
  PRIORITIES,
  PRIORITY_LABELS,
  STATUS_LABELS,
  TODO_STATUSES,
  Todo,
  TodoPatch,
  TodoStatus,
} from '../types/Todo';

interface Props {
  todo: Todo;
  onDelete?: (id: number) => void;
  isLoading?: boolean;
  onUpdate?: (id: number, patch: TodoPatch) => Promise<void>;
  onShowHistory?: (todo: Todo) => void;
}

export const TodoItem: React.FC<Props> = ({
  todo,
  onDelete,
  isLoading = false,
  onUpdate,
  onShowHistory,
}) => {
  const { id, title, status, priority } = todo;
  const completed = status === 'DONE';
  const priorityKey = priority.toLowerCase();
  const statusKey = status.toLowerCase().replace('_', '-');

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(title);

  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      editInputRef.current?.focus();
    }
  }, [isEditing]);

  const update = (patch: TodoPatch) => {
    onUpdate?.(id, patch).catch(() => {});
  };

  const cyclePriority = () => {
    const next =
      PRIORITIES[(PRIORITIES.indexOf(priority) + 1) % PRIORITIES.length];

    update({ priority: next });
  };

  const handleSubmit = (event?: React.FormEvent) => {
    event?.preventDefault();

    const trimmedTitle = editTitle.trim();

    if (trimmedTitle === title) {
      setIsEditing(false);

      return;
    }

    if (!trimmedTitle) {
      onDelete?.(id);

      return;
    }

    onUpdate?.(id, { title: trimmedTitle })
      .then(() => setIsEditing(false))
      .catch(() => {
        editInputRef.current?.focus();
      });
  };

  const handleKeyUp = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setEditTitle(title);
      setIsEditing(false);
    }
  };

  return (
    <div
      data-cy="Todo"
      className={classNames('todo', `todo--${priorityKey}`, {
        completed,
        'todo--archived': status === 'ARCHIVED',
      })}
    >
      <label
        className="todo__status-label"
        htmlFor={`todo-status-${id}`}
        aria-label="Todo status"
      >
        <input
          id={`todo-status-${id}`}
          data-cy="TodoStatus"
          type="checkbox"
          className="todo__status"
          checked={completed}
          onChange={() => update({ status: completed ? 'TODO' : 'DONE' })}
        />
        <span className="todo__checkmark">
          <i className="fa-solid fa-check" />
        </span>
      </label>

      <div className="todo__body">
        {isEditing ? (
          <form onSubmit={handleSubmit}>
            <input
              ref={editInputRef}
              data-cy="TodoTitleField"
              type="text"
              className="todo__title-field"
              value={editTitle}
              onChange={e => setEditTitle(e.target.value)}
              onBlur={() => handleSubmit()}
              onKeyUp={handleKeyUp}
            />
          </form>
        ) : (
          <span
            data-cy="TodoTitle"
            className="todo__title"
            onDoubleClick={() => setIsEditing(true)}
          >
            {title}
          </span>
        )}

        {onUpdate && !isEditing && (
          <div className="todo__meta">
            <button
              type="button"
              className={classNames(
                'chip chip--priority',
                `chip--${priorityKey}`,
              )}
              title="Click to change priority"
              onClick={cyclePriority}
            >
              <span className="chip__dot" />
              {PRIORITY_LABELS[priority]}
            </button>

            <select
              aria-label="Change status"
              className={classNames('chip chip--status', `chip--${statusKey}`)}
              value={status}
              onChange={e => update({ status: e.target.value as TodoStatus })}
            >
              {TODO_STATUSES.map(option => (
                <option key={option} value={option}>
                  {STATUS_LABELS[option]}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {onUpdate && !isEditing && (
        <div className="todo__actions">
          <button
            type="button"
            className="todo__action"
            title="Show history"
            onClick={() => onShowHistory?.(todo)}
          >
            <i className="fa-solid fa-clock-rotate-left" />
          </button>

          <button
            type="button"
            className="todo__action todo__remove"
            data-cy="TodoDelete"
            title="Delete"
            onClick={() => onDelete?.(id)}
          >
            <i className="fa-solid fa-trash-can" />
          </button>
        </div>
      )}

      <div
        data-cy="TodoLoader"
        className={classNames('modal overlay', {
          'is-active': isLoading,
        })}
      >
        <div className="modal-background" />
        <div className="loader" />
      </div>
    </div>
  );
};
