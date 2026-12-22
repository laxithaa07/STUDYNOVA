import { useEffect, useState } from 'react';

export default function Avatar({ name, avatarUrl, className = '' }) {
  const [imageFailed, setImageFailed] = useState(false);
  const initial = (name || '?').trim().charAt(0).toUpperCase() || '?';

  useEffect(() => setImageFailed(false), [avatarUrl]);

  if (avatarUrl && !imageFailed) {
    return (
      <img
        className={`avatar ${className}`.trim()}
        src={avatarUrl}
        alt={`${name || 'User'} profile`}
        onError={() => setImageFailed(true)}
      />
    );
  }

  return (
    <span className={`avatar ${className}`.trim()} aria-label={`${name || 'User'} profile`}>
      {initial}
    </span>
  );
}
