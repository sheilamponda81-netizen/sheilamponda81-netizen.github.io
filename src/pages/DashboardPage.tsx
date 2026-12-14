import { Link } from 'react-router-dom';
import { FuelEditor } from '../components/FuelEditor';
import { StationForm } from '../components/StationForm';
import { EmptyState, ErrorState, Loading } from '../components/Status';
import { useAuth } from '../context/auth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useNow } from '../hooks/useNow';
import { useStation } from '../hooks/useStations';
import { useI18n } from '../i18n/context';
import { repository } from '../services';
import { FUEL_TYPES } from '../types/domain';

export default function DashboardPage() {
  const { t } = useI18n();
  const { user } = useAuth();
  const stationId = user?.stationId ?? '';
  const { data: station, error, loading, reload } = useStation(stationId);
  const now = useNow(30_000);
  useDocumentTitle(t('nav.dashboard'));

  if (!stationId) return <EmptyState>{t('dash.noStation')}</EmptyState>;
  if (error) return <ErrorState onRetry={reload} />;
  if (loading && station === undefined) return <Loading />;
  if (!station) return <EmptyState>{t('dash.noStation')}</EmptyState>;

  return (
    <>
      <header className="page-header page-header--row">
        <div>
          <h1>{t('dash.title', { name: station.name })}</h1>
          <p className="muted">{t('dash.subtitle')}</p>
        </div>
        <Link to={`/station/${station.id}`} className="btn btn--secondary">{t('dash.viewPublic')}</Link>
      </header>

      <section className="fuel-grid" aria-label={t('dash.fuelStatus')}>
        {FUEL_TYPES.map((f) => (
          <FuelEditor
            key={f}
            fuel={f}
            stock={station.fuels[f]}
            now={now}
            onSave={async (input) => {
              await repository.updateFuel(station.id, f, input);
            }}
          />
        ))}
      </section>

      <section className="card section">
        <h2 className="card__title">{t('dash.profile')}</h2>
        <StationForm
          key={station.id}
          initial={station}
          allowDistrictChange={false}
          submitLabel={t('form.saveProfile')}
          onSubmit={async (input) => {
            await repository.updateProfile(station.id, input);
          }}
        />
      </section>
    </>
  );
}
