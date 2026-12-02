import React, { useEffect, useState } from 'react';
import classNames from 'classnames';
import { getTodoLogs } from '../api/todos';
import { AuditAction, AuditLog } from '../types/AuditLog';
import { PRIORITY_LABELS, STATUS_LABELS, Todo } from '../types/Todo';

interface Props {
  todo: Todo;
  onClose: () => void;
}

const ACTION_META: Record<AuditAction, { label: string; icon: string }> = {
  CREATED: { label: 'Created', icon: 'fa-plus' },
  UPDATED: { label: 'Updated', icon: 'fa-pen' },
  STATUS_CHANGED: {
    label: 'Status changed',
    icon: 'fa-arrow-right-arrow-left',
  },
  BULK_STATUS_CHANGED: { label: 'Bulk status change', icon: 'fa-layer-group' },
  DELETED: { label: 'Deleted', icon: 'fa-trash-can' },
};

const describeChanges = (log: AuditLog): string[] => {
  const prev = log.previousState;
  const next = log.newState;

  if (!prev || !next) {
    return [];
  }

  const changes: string[] = [];

  if (prev.title !== next.title) {
    changes.push(`Title: “${prev.title}” → “${next.title}”`);
  }

  if (prev.status !== next.status) {
    changes.push(
      `Status: ${STATUS_LABELS[prev.status]} → ${STATUS_LABELS[next.status]}`,
    );
  }

  if (prev.priority !== next.priority) {
    changes.push(
      `Priority: ${PRIORITY_LABELS[prev.priority]} → ${PRIORITY_LABELS[next.priority]}`,
    );
  }

  return changes;
};

export const TodoHistoryModal: React.FC<Props> = ({ todo, onClose }) => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setIsLoading(true);
    setError('');

    getTodoLogs(todo.id)
      .then(setLogs)
      .catch(() => setError('Unable to load history'))
      .finally(() => setIsLoading(false));
  }, [todo.id]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="modal is-active history" data-cy="TodoHistory">
      <div className="modal-background history__backdrop" onClick={onClose} />

      <div className="history__card">
        <header className="history__head">
          <div>
            <p className="history__eyebrow">History</p>
            <h2 className="history__title">{todo.title}</h2>
          </div>
          <button
            type="button"
            className="history__close"
            aria-label="close"
            onClick={onClose}
          >
            <i className="fa-solid fa-xmark" />
          </button>
        </header>

        <section className="history__body">
          {isLoading && <div className="loader history__loader" />}

          {error && <p className="history__error">{error}</p>}

          {!isLoading && !error && logs.length === 0 && (
            <p className="history__empty">No history yet</p>
          )}

          {!isLoading && !error && logs.length > 0 && (
            <ol className="timeline">
              {logs.map(log => {
                const meta = ACTION_META[log.action];
                const changes = describeChanges(log);

                return (
                  <li key={log._id} className="timeline__item">
                    <span
                      className={classNames(
                        'timeline__dot',
                        `timeline__dot--${log.action.toLowerCase().replace(/_/g, '-')}`,
                      )}
                    >
                      <i className={classNames('fa-solid', meta.icon)} />
                    </span>

                    <div className="timeline__content">
                      <div className="timeline__row">
                        <span className="timeline__action">{meta.label}</span>
                        <time className="timeline__date">
                          {new Date(log.createdAt).toLocaleString()}
                        </time>
                      </div>

                      {changes.map(change => (
                        <p key={change} className="timeline__change">
                          {change}
                        </p>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
};
