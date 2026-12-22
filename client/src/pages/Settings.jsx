import { useEffect, useState } from 'react';
import Icon from '../components/Icon.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Avatar from '../components/Avatar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';

export default function Settings() {
  useDocumentTitle('Settings');
  const { user, updateProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const toast = useToast();
  const [name, setName] = useState(user?.name || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [saving, setSaving] = useState(false);
  const [friendEmail, setFriendEmail] = useState('');

  useEffect(() => {
    setName(user?.name || '');
    setAvatarUrl(user?.avatarUrl || '');
  }, [user?.name, user?.avatarUrl]);

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ name, avatarUrl });
      toast.success('Your profile has been updated.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  const copyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/register`);
      toast.success('StudyNova sign-up link copied. Share it with your friend!');
    } catch {
      toast.error('Could not copy the invite link. Check your browser clipboard permissions.');
    }
  };

  const inviteByEmail = (event) => {
    event.preventDefault();
    const subject = encodeURIComponent(`${user?.name || 'A friend'} invited you to study on StudyNova`);
    const message = encodeURIComponent(
      `Hi! I'm using StudyNova to plan my study sessions. Join me: ${window.location.origin}/register`
    );
    window.location.href = `mailto:${encodeURIComponent(friendEmail)}?subject=${subject}&body=${message}`;
  };

  return (
    <div className="page settings-page">
      <PageHeader title="Settings" subtitle="Personalize your StudyNova experience and invite a study buddy." />

      <section className="card settings-section" aria-labelledby="appearance-title">
        <div className="card-head">
          <div>
            <h2 id="appearance-title">Appearance</h2>
            <p className="muted">Choose the look that feels right for your study sessions.</p>
          </div>
        </div>
        <div className="theme-options" role="group" aria-label="Color theme">
          <button type="button" className={`theme-option ${theme === 'light' ? 'selected' : ''}`} onClick={() => setTheme('light')} aria-pressed={theme === 'light'}>
            <Icon name="sun" size={22} />
            <span><strong>Bright mode</strong><small>Light backgrounds</small></span>
          </button>
          <button type="button" className={`theme-option ${theme === 'dark' ? 'selected' : ''}`} onClick={() => setTheme('dark')} aria-pressed={theme === 'dark'}>
            <Icon name="moon" size={22} />
            <span><strong>Dark mode</strong><small>Easy on the eyes</small></span>
          </button>
        </div>
      </section>

      <section className="card settings-section" aria-labelledby="profile-title">
        <div className="card-head">
          <div>
            <h2 id="profile-title">Your profile</h2>
            <p className="muted">Update the name and picture shown in your StudyNova account.</p>
          </div>
        </div>
        <form className="form" onSubmit={saveProfile}>
          <div className="profile-preview">
            <Avatar name={name} avatarUrl={avatarUrl} />
            <div>
              <strong>{name || 'Your name'}</strong>
              <span>{user?.email}</span>
            </div>
          </div>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="profile-name">Display name</label>
              <input id="profile-name" name="name" type="text" minLength="2" maxLength="50" autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="profile-avatar">Profile picture URL <span className="optional">Optional</span></label>
              <input id="profile-avatar" name="avatarUrl" type="url" maxLength="500" placeholder="https://example.com/your-photo.jpg" value={avatarUrl} onChange={(event) => setAvatarUrl(event.target.value)} />
            </div>
          </div>
          <p className="muted settings-hint">Use a publicly accessible HTTPS image URL. Clear the field to remove your picture.</p>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save profile'}
            </button>
          </div>
        </form>
      </section>

      <section className="card settings-section" aria-labelledby="invite-title">
        <div className="card-head">
          <div>
            <h2 id="invite-title">Invite a friend to study</h2>
            <p className="muted">Study together by sharing the StudyNova sign-up link.</p>
          </div>
        </div>
        <form className="invite-form" onSubmit={inviteByEmail}>
          <div className="field">
            <label htmlFor="friend-email">Friend's email</label>
            <input id="friend-email" name="email" type="email" autoComplete="email" placeholder="friend@example.com" required value={friendEmail} onChange={(event) => setFriendEmail(event.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary">
            <Icon name="mail" size={18} /> Invite by email
          </button>
        </form>
        <button type="button" className="btn btn-ghost invite-copy" onClick={copyInviteLink}>
          <Icon name="copy" size={18} /> Copy invite link
        </button>
        <p className="muted settings-hint">Email invitations open your default mail app. Study sessions are currently private to each account.</p>
      </section>
    </div>
  );
}
