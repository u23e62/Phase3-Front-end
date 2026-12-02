import { useState } from 'react';
import { motion } from 'motion/react';
import { Info } from 'lucide-react';
import { useApp } from '../lib/store';
import { Link, useRouter } from '../lib/router';
import { EASE_OUT, FormMessage, useDocumentTitle, useToast } from '../components/ui';

// Only real SFSU addresses: name@sfsu.edu or name@mail.sfsu.edu (not look-alikes such as name@mysfsu.edu).
const isSfsu = (email) => /^[^\s@]+@(mail\.)?sfsu\.edu$/i.test(email.trim());

export default function AuthPage({ mode }) {
  const isLogin = mode === 'login';
  useDocumentTitle(isLogin ? 'Log in' : 'Create an account');
  return (
    <div className="mx-auto max-w-md px-5 pt-12 sm:pt-16">
      <motion.div
        key={mode}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: EASE_OUT }}
        className="card p-6 sm:p-8"
      >
        <h1 className="text-2xl font-bold">{isLogin ? 'Log in to TutorConnect' : 'Create your account'}</h1>
        <p className="mt-1.5 text-ink-2">
          {isLogin ? 'Use your SFSU email to message tutors and manage your profile.' : 'TutorConnect is only for SFSU students, so use your @sfsu.edu email.'}
        </p>
        {isLogin ? <LoginForm /> : <RegisterForm />}
      </motion.div>
      <p className="mt-5 flex items-start gap-2 px-1 text-sm text-ink-3">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
        Prototype mode: any @sfsu.edu email and password will work. Nothing is sent anywhere.
      </p>
    </div>
  );
}

function useFinishAuth() {
  const { redirectAfterLogin } = useApp();
  const { navigate } = useRouter();
  return (fallback) => {
    const to = redirectAfterLogin.current ?? fallback;
    redirectAfterLogin.current = null;
    navigate(to, { replace: true });
  };
}

function LoginForm() {
  const { login } = useApp();
  const finish = useFinishAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState({ tone: 'error', message: '' });
  const [invalid, setInvalid] = useState({});

  const submit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setInvalid({ email: !email.trim(), password: !password });
      setStatus({ tone: 'error', message: 'Please enter both your SFSU email and password.' });
      return;
    }
    if (!isSfsu(email)) {
      setInvalid({ email: true });
      setStatus({ tone: 'error', message: 'Login requires a valid @sfsu.edu email address.' });
      return;
    }
    setInvalid({});
    setStatus({ tone: 'success', message: `Logged in as ${email.trim()} (Prototype Mode)` });
    setTimeout(() => {
      login({ email: email.trim() });
      finish('/profile');
    }, 650);
  };

  return (
    <form onSubmit={submit} noValidate className="mt-6 space-y-4">
      <div>
        <label htmlFor="email" className="label">SFSU email</label>
        <input id="email" type="email" autoComplete="email" className="input" placeholder="you@sfsu.edu" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={invalid.email || undefined} />
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" type="password" autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={invalid.password || undefined} />
      </div>
      <FormMessage message={status.message} tone={status.tone} />
      <button type="submit" className="btn btn-primary btn-lg w-full" disabled={status.tone === 'success' && !!status.message}>Log in</button>
      <p className="text-center text-sm text-ink-2">
        New to TutorConnect? <Link to="/register" className="font-semibold text-brand hover:underline">Create an account</Link>
      </p>
    </form>
  );
}

function RegisterForm() {
  const { login } = useApp();
  const finish = useFinishAuth();
  const toast = useToast();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [invalid, setInvalid] = useState({});
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const missing = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, !v.trim()]));
    if (Object.values(missing).some(Boolean)) {
      setInvalid(missing);
      setError('All fields (First Name, Last Name, Email, Password) are mandatory.');
      return;
    }
    if (!isSfsu(form.email)) {
      setInvalid({ email: true });
      setError('Registration requires an email address ending in sfsu.edu.');
      return;
    }
    login({ email: form.email.trim(), firstName: form.firstName.trim(), lastName: form.lastName.trim() });
    toast(`Welcome, ${form.firstName.trim()}. Your account is ready.`);
    finish('/');
  };

  return (
    <form onSubmit={submit} noValidate className="mt-6 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="firstName" className="label">First name</label>
          <input id="firstName" autoComplete="given-name" className="input" value={form.firstName} onChange={set('firstName')} aria-invalid={invalid.firstName || undefined} />
        </div>
        <div>
          <label htmlFor="lastName" className="label">Last name</label>
          <input id="lastName" autoComplete="family-name" className="input" value={form.lastName} onChange={set('lastName')} aria-invalid={invalid.lastName || undefined} />
        </div>
      </div>
      <div>
        <label htmlFor="regEmail" className="label">SFSU email</label>
        <input id="regEmail" type="email" autoComplete="email" className="input" placeholder="you@sfsu.edu" value={form.email} onChange={set('email')} aria-invalid={invalid.email || undefined} />
      </div>
      <div>
        <label htmlFor="regPassword" className="label">Password</label>
        <input id="regPassword" type="password" autoComplete="new-password" className="input" value={form.password} onChange={set('password')} aria-invalid={invalid.password || undefined} />
        <p className="hint mt-1.5">At least 8 characters.</p>
      </div>
      <FormMessage message={error} />
      <button type="submit" className="btn btn-primary btn-lg w-full">Create account</button>
      <p className="text-center text-sm text-ink-2">
        Already have an account? <Link to="/login" className="font-semibold text-brand hover:underline">Log in</Link>
      </p>
    </form>
  );
}
