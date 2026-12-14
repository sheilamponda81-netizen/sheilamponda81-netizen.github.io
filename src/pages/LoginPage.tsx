import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/auth';
import { DEMO_PASSWORD, SEED_USERS } from '../data/seed';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useI18n } from '../i18n/context';

export default function LoginPage() {
  const { t } = useI18n();
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useDocumentTitle(t('login.title'));

  const from = (location.state as { from?: string } | null)?.from;
  if (user) return <Navigate to={from ?? (user.role === 'admin' ? '/admin' : '/dashboard')} replace />;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const u = await signIn(email, password);
      navigate(from ?? (u.role === 'admin' ? '/admin' : '/dashboard'), { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'));
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <div className="card auth__card">
        <h1>{t('login.title')}</h1>
        <p className="muted">{t('login.subtitle')}</p>
        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            <span className="field__label">{t('login.email')}</span>
            <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="field">
            <span className="field__label">{t('login.password')}</span>
            <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p className="form__error" role="alert">{error}</p>}
          <button type="submit" className="btn btn--primary btn--block" disabled={busy}>{t('login.submit')}</button>
        </form>
      </div>

      <aside className="card auth__demo">
        <h2 className="card__title">{t('login.demoHint', { password: DEMO_PASSWORD })}</h2>
        <ul className="demo-accounts">
          {SEED_USERS.map((u) => (
            <li key={u.id}>
              <span>
                <strong>{u.name}</strong>
                <span className="muted"> · {t(`admin.role.${u.role}`)}</span>
                <br />
                <span className="mono">{u.email}</span>
              </span>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => {
                  setEmail(u.email);
                  setPassword(DEMO_PASSWORD);
                }}
              >
                {t('login.useAccount')}
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
