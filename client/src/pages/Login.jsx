import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import FormField from '../components/FormField.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { validateLogin } from '../utils/validation.js';

export default function Login() {
  useDocumentTitle('Log in');
  const { login } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
    setFormError('');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validateLogin(form);
    if (Object.keys(found).length) {
      setErrors(found);
      return;
    }
    setBusy(true);
    setFormError('');
    try {
      const user = await login({ email: form.email.trim(), password: form.password });
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      // PublicOnlyRoute redirects to the dashboard (or the page that required login).
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setFormError(err.message);
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to continue your learning journey."
      footer={
        <>
          New to STUDYNOVA? <Link to="/register">Create an account</Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="form">
        {formError && (
          <div className="form-alert" role="alert">
            <Icon name="alert" size={18} /> {formError}
          </div>
        )}
        <FormField label="Email" error={errors.email}>
          {(p) => <input {...p} name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={onChange} />}
        </FormField>
        <FormField label="Password" error={errors.password}>
          {(p) => <PasswordInput {...p} name="password" autoComplete="current-password" placeholder="Your password" value={form.password} onChange={onChange} />}
        </FormField>
        <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Logging in...' : 'Log in'}
        </button>
      </form>
    </AuthLayout>
  );
}
