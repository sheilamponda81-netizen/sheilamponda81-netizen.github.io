import { useMemo } from 'react';
import { useI18n } from '../../i18n/context';
import { hasAnyFuel } from '../../lib/stations';
import { isStale, lastUpdated } from '../../lib/time';
import type { Station } from '../../types/domain';
import { StationCard } from '../StationCard';

/** Freshly updated stations that have fuel: an instant answer without browsing. */
export function RecentStations({ stations, now, limit = 4 }: { stations: Station[]; now: number; limit?: number }) {
  const { t } = useI18n();
  const recent = useMemo(
    () =>
      stations
        .filter((s) => hasAnyFuel(s) && !isStale(lastUpdated(s), now))
        .sort((a, b) => lastUpdated(b).localeCompare(lastUpdated(a)))
        .slice(0, limit),
    [stations, now, limit],
  );

  if (recent.length === 0) return null;
  return (
    <section className="section" aria-labelledby="recent-title">
      <header className="section-head">
        <h2 id="recent-title"><span className="live-dot" aria-hidden="true" /> {t('home.recentTitle')}</h2>
        <p>{t('home.recentIntro')}</p>
      </header>
      <div className="station-list">
        {recent.map((s) => (
          <StationCard key={s.id} station={s} now={now} showDistrict />
        ))}
      </div>
    </section>
  );
}
