import { useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import LogoMark from '../components/LogoMark.jsx';
import Icon from '../components/Icon.jsx';
import FieldError from '../components/FieldError.jsx';
import FormAlert from '../components/FormAlert.jsx';
import { authService } from '../services/authService.js';
import { useAuthStore } from '../store/useAuthStore.js';
import {
  buttonPrimary,
  fieldInput,
  fieldLabel,
  motionReveal,
  motionState,
  pageShell,
} from '../components/styles.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validate = ({ email, password }) => {
  const errors = {};
  if (!email.trim()) errors.email = 'Enter your email address.';
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Enter an email address like name@university.edu.my.';
  if (!password) errors.password = 'Enter your password.';
  return errors;
};

function Login() {
  const user = useAuthStore((state) => state.user);
  const setAuth = useAuthStore((state) => state.setAuth);
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />;
  }

  const errors = validate({ email, password });
  const visibleError = (field) => (touched[field] ? errors[field] : '');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setTouched({ email: true, password: true });
    if (errors.email) return emailRef.current?.focus();
    if (errors.password) return passwordRef.current?.focus();

    setError('');
    setSubmitting(true);
    try {
      const data = await authService.login(email, password);
      setAuth(data.user, data.token);
      navigate(data.user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to log in. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className={`${pageShell} lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]`}>
      <aside className="relative hidden overflow-hidden bg-teal-800 p-12 text-teal-50 lg:flex lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute -right-24 -bottom-32 size-[28rem] rounded-full bg-teal-700/60"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-10 left-10 size-56 rounded-full bg-teal-600/40"
          aria-hidden="true"
        />
        <div className="relative flex items-center gap-3 text-teal-50">
          <LogoMark className="size-10 text-teal-600" />
          <span className="text-lg font-semibold tracking-tight text-white">Counselling Appointments</span>
        </div>
        <div className="relative max-w-md">
          <h2 className="text-3xl leading-tight font-semibold tracking-tight text-balance text-white">
            Request and manage student counselling sessions.
          </h2>
          <p className="mt-4 text-lg text-teal-100">
            Students send a request with a preferred date and time. The counselling centre reviews it and
            confirms.
          </p>
        </div>
        <p className="relative text-sm text-teal-200">Prototype v0.1</p>
      </aside>

      <main id="main" className={`flex min-h-dvh flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6 ${motionReveal}`}>
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 text-teal-700 lg:hidden">
            <LogoMark className="size-9" />
            <span className="text-base font-semibold tracking-tight text-stone-900">Counselling Appointments</span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">Log in</h1>
          <p className="mt-2 text-stone-600">Use your authorised student or administrator account.</p>

          <form onSubmit={handleSubmit} noValidate className="mt-8">
            <FormAlert message={error} />

            <div className="mb-5">
              <label htmlFor="email" className={fieldLabel}>
                Email
              </label>
              <input
                ref={emailRef}
                id="email"
                type="email"
                inputMode="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                aria-invalid={Boolean(visibleError('email'))}
                aria-describedby={visibleError('email') ? 'email-error' : undefined}
                className={fieldInput(visibleError('email'))}
              />
              <FieldError id="email-error" message={visibleError('email')} />
            </div>

            <div className="mb-7">
              <label htmlFor="password" className={fieldLabel}>
                Password
              </label>
              <div className="relative">
                <input
                  ref={passwordRef}
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                  aria-invalid={Boolean(visibleError('password'))}
                  aria-describedby={visibleError('password') ? 'password-error' : undefined}
                  className={`${fieldInput(visibleError('password'))} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className={`absolute top-1.5 right-1 grid size-11 cursor-pointer place-items-center rounded-md text-stone-600 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-teal-700 ${motionState}`}
                >
                  <Icon name={showPassword ? 'eyeOff' : 'eye'} className="size-5" />
                </button>
              </div>
              <FieldError id="password-error" message={visibleError('password')} />
            </div>

            <button type="submit" disabled={submitting} className={`${buttonPrimary} w-full`}>
              {submitting ? 'Logging in…' : 'Log in'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default Login;
