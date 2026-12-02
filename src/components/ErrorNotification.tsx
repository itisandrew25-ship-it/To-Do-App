import React from 'react';
import classNames from 'classnames';

interface Props {
  message: string;
  onClose: () => void;
}

export const ErrorNotification: React.FC<Props> = ({ message, onClose }) => {
  return (
    <div
      data-cy="ErrorNotification"
      role="alert"
      className={classNames('toast', { 'toast--hidden': !message })}
    >
      <i className="fa-solid fa-circle-exclamation toast__icon" />
      <span className="toast__message">{message}</span>
      <button
        data-cy="HideErrorButton"
        type="button"
        className="toast__close"
        aria-label="Hide error"
        onClick={onClose}
      >
        <i className="fa-solid fa-xmark" />
      </button>
    </div>
  );
};
