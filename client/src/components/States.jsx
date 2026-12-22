import Icon from './Icon.jsx';

export function LoadingState({ label = 'Loading...' }) {
  return (
    <div className="state" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state state-error" role="alert">
      <Icon name="alert" size={26} />
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-ghost" onClick={onRetry}>
          <Icon name="reset" size={16} /> Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon = 'sparkles', title, text, action }) {
  return (
    <div className="state state-empty">
      <span className="state-icon">
        <Icon name={icon} size={26} />
      </span>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

export function FullScreenLoader({ label }) {
  return (
    <div className="fullscreen-state">
      <LoadingState label={label} />
    </div>
  );
}
