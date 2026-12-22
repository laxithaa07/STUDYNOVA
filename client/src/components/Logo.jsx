import { useId } from 'react';
import { Link } from 'react-router-dom';

export function LogoMark({ size = 34 }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="logo-mark">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E9E3FF" />
          <stop offset="0.5" stopColor="#A78BFA" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="rgba(139,92,246,0.16)" stroke="rgba(196,181,253,0.35)" />
      <path d="M32 11l5.4 14.1L51.5 30.5 37.4 36 32 50l-5.4-14L12.5 30.5l14.1-5.4z" fill={`url(#${id})`} />
      <circle cx="48.5" cy="15.5" r="3" fill="#C4B5FD" />
    </svg>
  );
}

export default function Logo({ to = '/', compact = false }) {
  return (
    <Link to={to} className="logo" aria-label="STUDYNOVA home">
      <LogoMark />
      {!compact && <span className="logo-word">STUDY<b>NOVA</b></span>}
    </Link>
  );
}
