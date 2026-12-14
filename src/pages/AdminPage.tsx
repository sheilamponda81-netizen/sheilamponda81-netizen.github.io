import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { FuelBadgeList } from '../components/FuelBadgeList';
import { StationForm } from '../components/StationForm';
import { ErrorState, Loading } from '../components/Status';
import { useAuth } from '../context/auth';
import { DISTRICTS, getDistrict } from '../data/districts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useStations, useUsers } from '../hooks/useStations';
import { useI18n } from '../i18n/context';
import { repository } from '../services';
import type { Station } from '../types/domain';

type Tab = 'stations' | 'staff';

export default function AdminPage() {
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>('stations');
  useDocumentTitle(t('admin.title'));

  return (
    <>
      <header className="page-header">
        <h1>{t('admin.title')}</h1>
      </header>
      <div className="tabs" role="tablist">
        {(['stations', 'staff'] as const).map((id) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={tab === id}
            className={tab === id ? 'is-active' : undefined}
            onClick={() => setTab(id)}
          >
            {t(id === 'stations' ? 'admin.stations' : 'admin.staff')}
          </button>
        ))}
      </div>
      {tab === 'stations' ? <StationsTab /> : <StaffTab />}
    </>
  );
}

function StationsTab() {
  const { t } = useI18n();
  const { data: stations, error, loading, reload } = useStations();
  const [editing, setEditing] = useState<Station | 'new' | null>(null);
  const [district, setDistrict] = useState('');

  const visible = useMemo(
    () => (stations ?? []).filter((s) => !district || s.districtId === district),
    [stations, district],
  );

  if (error) return <ErrorState onRetry={reload} />;
  if (loading && !stations) return <Loading />;

  if (editing) {
    return (
      <section className="card">
        <h2 className="card__title">{editing === 'new' ? t('admin.addStation') : t('admin.editStation')}</h2>
        <StationForm
          initial={editing === 'new' ? undefined : editing}
          allowDistrictChange
          submitLabel={t('form.saveProfile')}
          onCancel={() => setEditing(null)}
          onSubmit={async (input) => {
            if (editing === 'new') await repository.createStation(input);
            else await repository.updateProfile(editing.id, input);
            setEditing(null);
          }}
        />
      </section>
    );
  }

  return (
    <section>
      <div className="toolbar">
        <label className="field field--inline">
          <span className="field__label">{t('admin.filterDistrict')}</span>
          <select value={district} onChange={(e) => setDistrict(e.target.value)}>
            <option value="">{t('admin.allDistricts')}</option>
            {DISTRICTS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </label>
        <button type="button" className="btn btn--primary" onClick={() => setEditing('new')}>+ {t('admin.addStation')}</button>
      </div>
      <ul className="admin-list">
        {visible.map((s) => (
          <li key={s.id} className="admin-row">
            <div className="admin-row__main">
              <Link to={`/station/${s.id}`} className="admin-row__name">{s.name}</Link>
              <span className="muted">{[s.area, getDistrict(s.districtId)?.name].filter(Boolean).join(' · ')}</span>
              <FuelBadgeList fuels={s.fuels} />
            </div>
            <div className="admin-row__actions">
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => setEditing(s)}>{t('admin.edit')}</button>
              <button
                type="button"
                className="btn btn--danger btn--sm"
                onClick={() => {
                  if (window.confirm(t('admin.confirmDeleteStation', { name: s.name }))) {
                    void repository.deleteStation(s.id);
                  }
                }}
              >
                {t('admin.delete')}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function StaffTab() {
  const { t } = useI18n();
  const { user: me } = useAuth();
  const { data: users, error, loading, reload } = useUsers();
  const { data: stations } = useStations();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [stationId, setStationId] = useState('');
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const stationName = useMemo(() => new Map((stations ?? []).map((s) => [s.id, s.name])), [stations]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const u = await repository.createStaff({ name, email, stationId });
      setMessage({ kind: 'ok', text: t('admin.staffCreated', { email: u.email }) });
      setName('');
      setEmail('');
      setStationId('');
    } catch (err) {
      setMessage({ kind: 'error', text: err instanceof Error ? err.message : t('common.error') });
    } finally {
      setBusy(false);
    }
  };

  if (error) return <ErrorState onRetry={reload} />;
  if (loading && !users) return <Loading />;

  return (
    <div className="two-col">
      <section className="card">
        <h2 className="card__title">{t('admin.addStaff')}</h2>
        <form className="form" onSubmit={handleCreate}>
          <label className="field">
            <span className="field__label">{t('admin.staffName')}</span>
            <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="field">
            <span className="field__label">{t('admin.staffEmail')}</span>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="field">
            <span className="field__label">{t('admin.staffStation')}</span>
            <select required value={stationId} onChange={(e) => setStationId(e.target.value)}>
              <option value="" disabled>{t('admin.chooseStation')}</option>
              {(stations ?? []).map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({getDistrict(s.districtId)?.name})</option>
              ))}
            </select>
          </label>
          {message && (
            <p className={message.kind === 'ok' ? 'form__ok' : 'form__error'} role="status">{message.text}</p>
          )}
          <button type="submit" className="btn btn--primary" disabled={busy}>{t('admin.addStaff')}</button>
        </form>
      </section>

      <section className="card">
        <h2 className="card__title">{t('admin.staff')}</h2>
        <ul className="admin-list">
          {(users ?? []).map((u) => (
            <li key={u.id} className="admin-row">
              <div className="admin-row__main">
                <strong>{u.name} <span className={`tag tag--${u.role}`}>{t(`admin.role.${u.role}`)}</span></strong>
                <span className="mono muted">{u.email}</span>
                {u.role === 'staff' && (
                  <span className="muted">{u.stationId ? stationName.get(u.stationId) : t('admin.unassigned')}</span>
                )}
              </div>
              {u.id !== me?.id && (
                <div className="admin-row__actions">
                  <button
                    type="button"
                    className="btn btn--danger btn--sm"
                    onClick={() => {
                      if (window.confirm(t('admin.confirmDeleteUser', { name: u.name }))) void repository.deleteUser(u.id);
                    }}
                  >
                    {t('admin.delete')}
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
