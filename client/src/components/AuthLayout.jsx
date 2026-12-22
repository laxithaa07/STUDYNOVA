import Logo from './Logo.jsx';
import Icon from './Icon.jsx';
import Constellation from './Constellation.jsx';

const POINTS = [
  ['clock', 'Reminders that show Due Now and Overdue automatically'],
  ['flame', 'Streaks and weekly consistency to keep you going'],
  ['chart', 'Clear analytics built from your own study data'],
];

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth">
      <aside className="auth-brand">
        <Constellation />
        <Logo />
        <div className="auth-brand-body">
          <h2>
            Your Personal <span className="grad-text">Intelligent Learning Universe.</span>
          </h2>
          <ul>
            {POINTS.map(([icon, text]) => (
              <li key={text}>
                <span>
                  <Icon name={icon} size={18} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="auth-brand-foot">Plan. Focus. Grow.</p>
      </aside>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-mobile-logo">
            <Logo />
          </div>
          <h1>{title}</h1>
          <p className="page-sub">{subtitle}</p>
          {children}
          <p className="auth-footer">{footer}</p>
        </div>
      </section>
    </div>
  );
}
