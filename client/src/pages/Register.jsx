import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import FormField from '../components/FormField.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { validateRegister } from '../utils/validation.js';

export default function Register() {
  useDocumentTitle('Create account');
  const { register } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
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
    const found = validateRegister(form);
    if (Object.keys(found).length) {
      setErrors(found);
      return;
    }
    setBusy(true);
    setFormError('');
    try {
      const user = await register({ name: form.name.trim(), email: form.email.trim(), password: form.password, confirmPassword: form.confirmPassword });
      toast.success(`Welcome to STUDYNOVA, ${user.name.split(' ')[0]}!`);
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setFormError(err.message);
      setBusy(false);
    }
  };

  const rules = [
    ['At least 8 characters', form.password.length >= 8],
    ['A letter and a number', /[A-Za-z]/.test(form.password) && /\d/.test(form.password)],
  ];

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start planning smarter study sessions in under a minute."
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="form">
        {formError && (
          <div className="form-alert" role="alert">
            <Icon name="alert" size={18} /> {formError}
          </div>
        )}
        <FormField label="Full name" error={errors.name}>
          {(p) => <input {...p} name="name" autoComplete="name" placeholder="Your name" value={form.name} onChange={onChange} />}
        </FormField>
        <FormField label="Email" error={errors.email}>
          {(p) => <input {...p} name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={onChange} />}
        </FormField>
        <FormField label="Password" error={errors.password}>
          {(p) => <PasswordInput {...p} name="password" autoComplete="new-password" placeholder="Create a password" value={form.password} onChange={onChange} />}
        </FormField>
        <ul className="rules" aria-label="Password requirements">
          {rules.map(([text, ok]) => (
            <li key={text} className={ok ? 'ok' : ''}>
              <Icon name="check" size={14} strokeWidth={3} /> {text}
            </li>
          ))}
        </ul>
        <FormField label="Confirm password" error={errors.confirmPassword}>
          {(p) => <PasswordInput {...p} name="confirmPassword" autoComplete="new-password" placeholder="Repeat your password" value={form.confirmPassword} onChange={onChange} />}
        </FormField>
        <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </AuthLayout>
  );
}
