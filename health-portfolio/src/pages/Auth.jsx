import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/authContextStore';

const API_URL = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_URL || '');

export default function Auth({ mode }) {
  const isSignup = mode === 'signup';
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      if (isSignup && form.password !== form.confirmPassword) {
        throw new Error('Passwords do not match.');
      }

      const endpoint = isSignup ? '/api/users' : '/api/auth/signin';
      const body = isSignup
        ? form
        : { email: form.email, password: form.password };
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const payload = await response.json().catch(() => ({}));

      if (!response.ok || payload.success !== true) {
        throw new Error(payload.message || 'The request could not be completed.');
      }

      if (isSignup) {
        navigate('/signin', {
          replace: true,
          state: { success: 'Your account has been created. Please sign in.' },
        });
      } else {
        if (typeof payload.token !== 'string' || !payload.token) {
          throw new Error('The server did not return an authentication token.');
        }
        login(payload.token);
        navigate(location.state?.from?.pathname || '/admin', { replace: true });
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  return (
    <main className="auth-page">
      <section className="page-header">
        <div className="container">
          <h1>{isSignup ? 'Create an account' : 'Sign in'}</h1>
          <p className="lead">
            {isSignup ? 'Create an account to get started.' : 'Sign in to your account.'}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="card auth-card">
            {error && <div className="admin-error" role="alert">{error}</div>}
            {success && <div className="auth-success" role="status">{success}</div>}
            <form onSubmit={submit}>
              {isSignup && (
                <>
                  <div className="form-group">
                    <label htmlFor="signup-first-name">First name</label>
                    <input
                      id="signup-first-name"
                      name="firstName"
                      autoComplete="given-name"
                      value={form.firstName}
                      onChange={updateField}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="signup-last-name">Last name</label>
                    <input
                      id="signup-last-name"
                      name="lastName"
                      autoComplete="family-name"
                      value={form.lastName}
                      onChange={updateField}
                      required
                    />
                  </div>
                </>
              )}
              <div className="form-group">
                <label htmlFor="auth-email">Email</label>
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={updateField}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="auth-password">Password</label>
                <input
                  id="auth-password"
                  name="password"
                  type="password"
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                  minLength="6"
                  value={form.password}
                  onChange={updateField}
                  required
                />
              </div>
              {isSignup && (
                <div className="form-group">
                  <label htmlFor="auth-confirm-password">Confirm password</label>
                  <input
                    id="auth-confirm-password"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    minLength="6"
                    value={form.confirmPassword}
                    onChange={updateField}
                    required
                  />
                </div>
              )}
              <button type="submit" className="btn" disabled={submitting}>
                {submitting ? 'Please wait...' : isSignup ? 'Create account' : 'Sign in'}
              </button>
            </form>
            <p className="auth-switch">
              {isSignup ? 'Already have an account? ' : 'Need an account? '}
              <Link to={isSignup ? '/signin' : '/signup'}>
                {isSignup ? 'Sign in' : 'Sign up'}
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
