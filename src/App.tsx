import React, { useState, useEffect, useRef } from 'react';
import { ensureUserId } from './api/users';
import {
  getTodos,
  createTodo,
  deleteTodo,
  updateTodo,
  bulkUpdateStatus,
  deleteCompleted,
} from './api/todos';
import { Todo, TodoPatch, TodoPriority } from './types/Todo';
import { FilterType } from './types/Filter';
import { Header } from './components/Header';
import { TodoList } from './components/TodoList';
import { Footer } from './components/Footer';
import { ErrorNotification } from './components/ErrorNotification';
import { TodoHistoryModal } from './components/TodoHistoryModal';

const isCompleted = (todo: Todo) => todo.status === 'DONE';
const isActive = (todo: Todo) =>
  todo.status === 'TODO' || todo.status === 'IN_PROGRESS';

export const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<FilterType>(FilterType.All);
  const [errorMessage, setErrorMessage] = useState('');

  const [tempTodo, setTempTodo] = useState<Todo | null>(null);
  const [loadingTodoIds, setLoadingTodoIds] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [historyTodo, setHistoryTodo] = useState<Todo | null>(null);
  const [userId, setUserId] = useState(0);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isWakingUp, setIsWakingUp] = useState(false);

  useEffect(() => {
    setErrorMessage('');

    // free hosting sleeps when idle: explain a slow first response
    const wakeTimer = setTimeout(() => setIsWakingUp(true), 3000);

    ensureUserId()
      .then(id => {
        setUserId(id);

        return getTodos(id);
      })
      .then(setTodos)
      .catch(() => {
        setErrorMessage('Unable to load todos');
      })
      .finally(() => {
        clearTimeout(wakeTimer);
        setIsWakingUp(false);
        setIsInitialLoading(false);
      });

    return () => clearTimeout(wakeTimer);
  }, []);

  useEffect(() => {
    if (!errorMessage) {
      return;
    }

    const timerId = setTimeout(() => {
      setErrorMessage('');
    }, 3000);

    return () => clearTimeout(timerId);
  }, [errorMessage]);

  const inputRef = useRef<HTMLInputElement>(null);

  const focusInput = () => {
    inputRef.current?.focus();
  };

  const addLoading = (ids: number[]) =>
    setLoadingTodoIds(prev => [...prev, ...ids]);
  const removeLoading = (ids: number[]) =>
    setLoadingTodoIds(prev => prev.filter(id => !ids.includes(id)));

  const handleAddTodo = (
    title: string,
    priority: TodoPriority,
  ): Promise<void> => {
    setIsSubmitting(true);
    setErrorMessage('');

    const now = new Date().toISOString();

    setTempTodo({
      id: 0,
      title,
      userId,
      status: 'TODO',
      priority,
      createdAt: now,
      updatedAt: now,
    });

    return createTodo(userId, title, priority)
      .then(newTodo => {
        setTodos(prevTodos => [...prevTodos, newTodo]);
      })
      .catch(error => {
        setErrorMessage('Unable to add a todo');

        throw error;
      })
      .finally(() => {
        setTempTodo(null);
        setIsSubmitting(false);
      });
  };

  const handleDeleteTodo = (todoId: number) => {
    setErrorMessage('');
    addLoading([todoId]);

    deleteTodo(todoId)
      .then(() => {
        setTodos(prevTodos => prevTodos.filter(todo => todo.id !== todoId));
      })
      .catch(() => {
        setErrorMessage('Unable to delete a todo');
      })
      .finally(() => {
        removeLoading([todoId]);
        focusInput();
      });
  };

  const handleUpdateTodo = (id: number, patch: TodoPatch): Promise<void> => {
    setErrorMessage('');
    addLoading([id]);

    return updateTodo(id, patch)
      .then(updatedTodo =>
        setTodos(prevTodos =>
          prevTodos.map(todo =>
            todo.id === updatedTodo.id ? updatedTodo : todo,
          ),
        ),
      )
      .catch(error => {
        setErrorMessage(
          error instanceof Error && error.message
            ? `Unable to update a todo: ${error.message}`
            : 'Unable to update a todo',
        );

        throw error;
      })
      .finally(() => {
        removeLoading([id]);
      });
  };

  const handleToggleAll = () => {
    setErrorMessage('');
    const targetStatus = todos.every(isCompleted) ? 'TODO' : 'DONE';
    const idsToUpdate = todos
      .filter(todo => todo.status !== targetStatus)
      .map(todo => todo.id);

    addLoading(idsToUpdate);

    bulkUpdateStatus(userId, targetStatus)
      .then(({ todos: updatedTodos }) => {
        const byId = new Map(updatedTodos.map(todo => [todo.id, todo]));

        setTodos(prevTodos => prevTodos.map(todo => byId.get(todo.id) ?? todo));
      })
      .catch(() => {
        setErrorMessage('Unable to update a todo');
      })
      .finally(() => {
        removeLoading(idsToUpdate);
      });
  };

  const handleClearCompleted = () => {
    setErrorMessage('');
    const completedIds = todos.filter(isCompleted).map(todo => todo.id);

    addLoading(completedIds);

    deleteCompleted(userId)
      .then(({ ids }) => {
        setTodos(prevTodos => prevTodos.filter(todo => !ids.includes(todo.id)));
      })
      .catch(() => {
        setErrorMessage('Unable to delete a todo');
      })
      .finally(() => {
        removeLoading(completedIds);
        focusInput();
      });
  };

  const handleSetError = (message: string) => {
    setErrorMessage('');
    setTimeout(() => {
      setErrorMessage(message);
    });
  };

  const handleCloseError = () => {
    setErrorMessage('');
  };

  const visibleTodos = todos.filter(todo => {
    switch (filter) {
      case FilterType.Active:
        return isActive(todo);
      case FilterType.Completed:
        return isCompleted(todo);
      default:
        return true;
    }
  });

  const activeTodosCount = todos.filter(isActive).length;
  const hasCompletedTodos = todos.some(isCompleted);

  return (
    <div className="todoapp">
      <header className="todoapp__hero">
        <h1 className="todoapp__title">todos</h1>
        <p className="todoapp__subtitle">
          {isInitialLoading && 'Loading your tasks…'}
          {!isInitialLoading &&
            (todos.length === 0
              ? 'Nothing planned yet — add your first task'
              : `${activeTodosCount} active · ${todos.filter(isCompleted).length} done`)}
        </p>
      </header>

      <div className="todoapp__content">
        {isWakingUp && (
          <p className="todoapp__waking">
            <span className="loader" />
            Waking up the demo server… this can take up to a minute on free
            hosting.
          </p>
        )}

        <Header
          todosCount={todos.length}
          isAllCompleted={todos.length > 0 && todos.every(isCompleted)}
          onAddTodo={handleAddTodo}
          isSubmitting={isSubmitting || !userId}
          onError={handleSetError}
          inputRef={inputRef}
          onToggleAll={handleToggleAll}
        />

        {(todos.length > 0 || tempTodo) && (
          <TodoList
            todos={visibleTodos}
            tempTodo={tempTodo}
            loadingTodoIds={loadingTodoIds}
            onDeleteTodo={handleDeleteTodo}
            onUpdateTodo={handleUpdateTodo}
            onShowHistory={setHistoryTodo}
          />
        )}

        {todos.length > 0 && (
          <Footer
            activeTodosCount={activeTodosCount}
            hasCompletedTodos={hasCompletedTodos}
            currentFilter={filter}
            onFilterChange={setFilter}
            onClearCompleted={handleClearCompleted}
          />
        )}
      </div>

      <ErrorNotification message={errorMessage} onClose={handleCloseError} />

      {historyTodo && (
        <TodoHistoryModal
          todo={historyTodo}
          onClose={() => setHistoryTodo(null)}
        />
      )}
    </div>
  );
};
