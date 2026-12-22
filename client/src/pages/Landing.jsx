import { Link } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import Icon from '../components/Icon.jsx';
import Constellation from '../components/Constellation.jsx';
import ProgressRing from '../components/ProgressRing.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';

const FEATURES = [
  ['list', 'Smart study scheduler', 'Plan sessions by subject, topic, date and duration, with a warning whenever two sessions overlap.'],
  ['bell', 'Reminder centre', 'Sessions flip automatically between Upcoming, Due Now and Overdue as the clock moves.'],
  ['chart', 'Beautiful analytics', 'Daily minutes, weekly activity and subject distribution drawn with pure CSS.'],
  ['timer', 'Focus mode', 'A distraction-free 25-minute timer with 5-minute breaks and one-tap completion.'],
  ['flame', 'Learning streaks', 'Consecutive study days are tracked with real calendar dates, plus weekly consistency.'],
  ['calendar', 'Study calendar', 'See the whole month at a glance and spot completed and pending sessions instantly.'],
  ['book', 'Subject colours', 'Every subject gets its own colour and its own statistics.'],
  ['sparkles', 'Honest insights', 'Observations come from your own data using transparent calculations, not black-box guesses.'],
];

const STEPS = [
  ['01', 'Create your plan', 'Add the subjects and topics you need to cover, and pick a start time.'],
  ['02', 'Stay on track', 'Reminders tell you what is due now and what slipped, with no notifications to mute.'],
  ['03', 'See your growth', 'Complete sessions, build streaks and watch your study habits take shape.'],
];

export default function Landing() {
  useDocumentTitle('');
  const { status } = useAuth();
  const authed = status === 'authed';

  return (
    <div className="landing">
      <header className="land-nav">
        <Logo />
        <nav className="land-links" aria-label="Page sections">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
        </nav>
        <div className="land-cta">
          {authed ? (
            <Link to="/dashboard" className="btn btn-primary">
              Open dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary">
                Get started
              </Link>
            </>
          )}
        </div>
      </header>

      <section className="hero">
        <Constellation />
        <div className="hero-glow" aria-hidden="true" />
        <div className="hero-copy">
          <span className="pill">
            <Icon name="sparkles" size={14} /> Smart Study Planner
          </span>
          <h1>
            Your Personal <span className="grad-text">Intelligent Learning Universe.</span>
          </h1>
          <p>STUDYNOVA turns scattered revision into a calm, trackable routine. Schedule sessions, get in-app reminders, focus without distractions and see your progress grow.</p>
          <div className="hero-actions">
            <Link to={authed ? '/dashboard' : '/register'} className="btn btn-primary btn-lg">
              {authed ? 'Open dashboard' : 'Start planning free'} <Icon name="arrow-right" size={18} />
            </Link>
            {!authed && (
              <Link to="/login" className="btn btn-ghost btn-lg">
                I have an account
              </Link>
            )}
          </div>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="preview card">
            <div className="preview-head">
              <span className="eyebrow">Example view</span>
              <span className="badge badge-due">
                <span className="badge-pulse" /> DUE NOW
              </span>
            </div>
            <div className="preview-row">
              <ProgressRing value={75} size={104} stroke={10}>
                <strong>75%</strong>
              </ProgressRing>
              <div>
                <p className="preview-title">Today</p>
                <p className="preview-sub">3 of 4 sessions done</p>
                <p className="preview-sub">95 minutes focused</p>
              </div>
            </div>
            <div className="preview-session" style={{ '--subject': '#22D3EE' }}>
              <i /> <div><strong>Data Structures</strong><span>Graph traversal - 9:00 AM</span></div>
            </div>
            <div className="preview-session" style={{ '--subject': '#F472B6' }}>
              <i /> <div><strong>Machine Learning</strong><span>Cross-validation - 1:00 PM</span></div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="land-section">
        <p className="eyebrow">Everything you need</p>
        <h2>Built for how students actually study</h2>
        <div className="feature-grid">
          {FEATURES.map(([icon, title, text]) => (
            <article key={title} className="card feature">
              <span className="feature-icon">
                <Icon name={icon} size={22} />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="how" className="land-section">
        <p className="eyebrow">How it works</p>
        <h2>From plan to progress in three steps</h2>
        <div className="steps">
          {STEPS.map(([n, title, text]) => (
            <div key={n} className="step">
              <span>{n}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="land-section cta-band">
        <h2>Ready to organise your next exam season?</h2>
        <p>Create a free account and plan your first session in under a minute.</p>
        <Link to={authed ? '/dashboard' : '/register'} className="btn btn-primary btn-lg">
          {authed ? 'Open dashboard' : 'Create your account'}
        </Link>
      </section>

      <footer className="land-foot">
        <Logo />
        <p>STUDYNOVA - Your Personal Intelligent Learning Universe. Built with the MERN stack.</p>
      </footer>
    </div>
  );
}
