import { ApiError, client } from '../utils/fetchClient';

interface User {
  id: number;
  name: string;
}

const STORAGE_KEY = 'todo-demo-user-id';

const createGuest = () =>
  client.post<User>('/users/demo', {}).then(user => {
    localStorage.setItem(STORAGE_KEY, String(user.id));

    return user.id;
  });

/**
 * Returns the visitor's own demo user id.
 * A new guest (with sample todos) is created on the first visit or if the
 * stored user no longer exists.
 */
export const ensureUserId = (): Promise<number> => {
  const storedId = Number(localStorage.getItem(STORAGE_KEY));

  if (!storedId) {
    return createGuest();
  }

  return client
    .get<User>(`/users/${storedId}`)
    .then(user => user.id)
    .catch(error => {
      if (error instanceof ApiError && error.status === 404) {
        return createGuest();
      }

      throw error;
    });
};
