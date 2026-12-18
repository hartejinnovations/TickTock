import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { ADMIN_EMAIL, ADMIN_PASSWORD, useStore } from '../context/StoreContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Auth({ mode }: { mode: 'login' | 'register' }) {
  const { login, register, user } = useStore();
  const [params] = useSearchParams();
  const next = params.get('next') || '/';
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={next} replace />;

  const validate = () => {
    const e: Record<string, string> = {};
    if (mode === 'register' && f.name.trim().length < 2) e.name = 'Please enter your full name';
    if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email address';
    if (mode === 'register') {
      if (f.password.length < 8 || !/\d/.test(f.password) || !/[A-Za-z]/.test(f.password)) e.password = 'Use at least 8 characters with letters and numbers';
      if (f.confirm !== f.password) e.confirm = 'Passwords do not match';
    } else if (!f.password) e.password = 'Enter your password';
    return e;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    const err = mode === 'login' ? await login(f.email, f.password) : await register(f.name, f.email, f.password);
    setBusy(false);
    if (err) setErrors({ form: err });
    else nav(next, { replace: true });
  };

  const field = (k: keyof typeof f, label: string, type = 'text', auto?: string) => (
    <label>{label}
      <input type={type} value={f[k]} autoComplete={auto} onChange={(e) => setF({ ...f, [k]: e.target.value })} aria-invalid={!!errors[k]} />
      {errors[k] && <span className="error">{errors[k]}</span>}
    </label>
  );

  return (
    <div className="container page auth">
      <form className="auth-card" onSubmit={submit} noValidate>
        <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p className="muted">{mode === 'login' ? 'Log in to checkout and view your orders.' : 'Join TickTock for faster checkout and order tracking.'}</p>
        {errors.form && <div className="alert">{errors.form}</div>}
        {mode === 'register' && field('name', 'Full name', 'text', 'name')}
        {field('email', 'Email', 'email', 'email')}
        {field('password', 'Password', 'password', mode === 'login' ? 'current-password' : 'new-password')}
        {mode === 'register' && field('confirm', 'Confirm password', 'password', 'new-password')}
        <button className="btn btn-dark full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Login' : 'Create account'}</button>
        <p className="muted small center">
          {mode === 'login' ? <>New to TickTock? <Link to={`/register?next=${encodeURIComponent(next)}`}>Create an account</Link></> : <>Already have an account? <Link to={`/login?next=${encodeURIComponent(next)}`}>Login</Link></>}
        </p>
        {mode === 'login' && <p className="demo-note">Admin demo: {ADMIN_EMAIL} / {ADMIN_PASSWORD}</p>}
      </form>
    </div>
  );
}
