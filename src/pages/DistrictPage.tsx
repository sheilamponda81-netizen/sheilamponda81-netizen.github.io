import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BackIcon } from '../components/Icons';
import { StationCard } from '../components/StationCard';
import { EmptyState, ErrorState, SkeletonList } from '../components/Status';
import { getDistrict } from '../data/districts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useNow } from '../hooks/useNow';
import { useStations } from '../hooks/useStations';
import { useI18n } from '../i18n/context';
import { matchesFilter, sortByAvailability, type FuelFilter } from '../lib/stations';
import { FUEL_TYPES } from '../types/domain';
import NotFoundPage from './NotFoundPage';

export default function DistrictPage() {
  const { districtId = '' } = useParams();
  const district = getDistrict(districtId);
  const { t } = useI18n();
  const { data: stations, error, loading, reload } = useStations();
  const [filter, setFilter] = useState<FuelFilter>('all');
  const now = useNow();
  useDocumentTitle(district?.name);

  const inDistrict = useMemo(
    () => sortByAvailability((stations ?? []).filter((s) => s.districtId === districtId)),
    [stations, districtId],
  );
  const visible = useMemo(() => inDistrict.filter((s) => matchesFilter(s, filter)), [inDistrict, filter]);

  if (!district) return <NotFoundPage />;

  const filters: FuelFilter[] = ['all', 'any', ...FUEL_TYPES];
  const filterLabel = (f: FuelFilter) =>
    f === 'all' ? t('district.filterAll') : f === 'any' ? t('district.filterAny') : t(`fuel.${f}`);

  return (
    <>
      <Link to="/" className="back-link"><BackIcon size={16} />{t('district.back')}</Link>
      <header className="page-header">
        <p className="eyebrow">{t(`region.${district.region}`)}</p>
        <h1>{t('district.title', { name: district.name })}</h1>
      </header>

      {inDistrict.length > 0 && (
        <div className="chips" role="group" aria-label={t('district.filterLabel')}>
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              className={`chip ${filter === f ? 'is-active' : ''}`}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {filterLabel(f)}
            </button>
          ))}
        </div>
      )}

      {error && <ErrorState onRetry={reload} />}
      {loading && !stations && <SkeletonList />}
      {stations && inDistrict.length === 0 && <EmptyState>{t('district.empty')}</EmptyState>}
      {stations && inDistrict.length > 0 && visible.length === 0 && (
        <EmptyState>{t('district.emptyFiltered')}</EmptyState>
      )}
      <div className="station-list">
        {visible.map((s) => (
          <StationCard key={s.id} station={s} now={now} />
        ))}
      </div>
    </>
  );
}
