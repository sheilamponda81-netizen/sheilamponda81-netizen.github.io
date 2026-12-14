import { useDeferredValue, useMemo, useState } from 'react';
import { HowItWorks } from '../components/home/HowItWorks';
import { DistrictBrowser, type DistrictCount } from '../components/home/DistrictBrowser';
import { RecentStations } from '../components/home/RecentStations';
import { StaffCallout } from '../components/home/StaffCallout';
import { SearchIcon } from '../components/Icons';
import { StationCard } from '../components/StationCard';
import { EmptyState, ErrorState, SkeletonList } from '../components/Status';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useNow } from '../hooks/useNow';
import { useStations } from '../hooks/useStations';
import { useI18n } from '../i18n/context';
import { hasAnyFuel, searchStations, sortByAvailability } from '../lib/stations';

export default function HomePage() {
  const { t } = useI18n();
  const { data: stations, error, loading, reload } = useStations();
  const [query, setQuery] = useState('');
  // Keeps typing responsive while results filter in the background.
  const deferredQuery = useDeferredValue(query);
  const now = useNow();
  useDocumentTitle(undefined);

  const counts = useMemo(() => {
    const map = new Map<string, DistrictCount>();
    for (const s of stations ?? []) {
      const c = map.get(s.districtId) ?? { total: 0, withFuel: 0 };
      c.total += 1;
      if (hasAnyFuel(s)) c.withFuel += 1;
      map.set(s.districtId, c);
    }
    return map;
  }, [stations]);

  const totals = useMemo(() => {
    const all = stations ?? [];
    return { total: all.length, withFuel: all.filter(hasAnyFuel).length };
  }, [stations]);

  const results = useMemo(
    () => sortByAvailability(searchStations(stations ?? [], deferredQuery)),
    [stations, deferredQuery],
  );
  const searching = deferredQuery.trim().length > 0;

  return (
    <>
      <section className="hero">
        <h1>{t('appName')}</h1>
        <p className="hero__tagline">{t('tagline')}</p>
        <label className="search">
          <span className="sr-only">{t('home.searchLabel')}</span>
          <SearchIcon className="search__icon" />
          <input
            type="search"
            value={query}
            placeholder={t('home.searchPlaceholder')}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
          />
        </label>
        {stations && (
          <p className="hero__stats">
            <span className="live-dot" aria-hidden="true" />
            {t('home.stats', totals)}
          </p>
        )}
      </section>

      {error && <ErrorState onRetry={reload} />}
      {loading && !stations && <SkeletonList count={4} />}

      {stations && searching && (
        <section aria-labelledby="results-heading" className="section">
          <header className="section-head">
            <h2 id="results-heading">{t('home.results')}</h2>
          </header>
          {results.length === 0 ? (
            <EmptyState>{t('home.noResults', { q: deferredQuery })}</EmptyState>
          ) : (
            <div className="station-list">
              {results.map((s) => (
                <StationCard key={s.id} station={s} now={now} showDistrict />
              ))}
            </div>
          )}
        </section>
      )}

      {stations && !searching && (
        <>
          <HowItWorks />
          <DistrictBrowser counts={counts} />
          <RecentStations stations={stations} now={now} />
          <StaffCallout />
        </>
      )}
    </>
  );
}
