import { useDeferredValue, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SearchIcon } from '../components/Icons';
import { StationCard } from '../components/StationCard';
import { EmptyState, ErrorState, SkeletonList } from '../components/Status';
import { DISTRICTS, REGIONS } from '../data/districts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useNow } from '../hooks/useNow';
import { useStations } from '../hooks/useStations';
import { useI18n } from '../i18n/context';
import { hasAnyFuel, searchStations, sortByAvailability } from '../lib/stations';

interface Count {
  total: number;
  withFuel: number;
}

export default function HomePage() {
  const { t } = useI18n();
  const { data: stations, error, loading, reload } = useStations();
  const [query, setQuery] = useState('');
  // Keeps typing responsive while results filter in the background.
  const deferredQuery = useDeferredValue(query);
  const now = useNow();
  useDocumentTitle(undefined);

  const counts = useMemo(() => {
    const map = new Map<string, Count>();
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
      {loading && !stations && <SkeletonList count={6} />}

      {stations && searching && (
        <section aria-labelledby="results-heading" className="section">
          <h2 id="results-heading" className="section__title">{t('home.results')}</h2>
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

      {stations && !searching &&
        REGIONS.map((region) => (
          <section key={region} className="section" aria-labelledby={`region-${region}`}>
            <h2 id={`region-${region}`} className="section__title">{t(`region.${region}`)}</h2>
            <ul className="district-grid">
              {DISTRICTS.filter((d) => d.region === region).map((d) => {
                const c = counts.get(d.id);
                const state = !c ? 'empty' : c.withFuel > 0 ? 'yes' : 'no';
                return (
                  <li key={d.id}>
                    <Link to={`/district/${d.id}`} className={`district-card district-card--${state}`}>
                      <span className="district-card__name">{d.name}</span>
                      <span className="district-card__count">
                        {c ? t('home.districtCount', { ...c }) : t('home.noStations')}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
    </>
  );
}
