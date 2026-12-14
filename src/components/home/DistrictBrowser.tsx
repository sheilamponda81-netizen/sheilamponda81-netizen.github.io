import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { DISTRICTS, isRegion, REGIONS } from '../../data/districts';
import { useI18n } from '../../i18n/context';
import { readJSON, writeJSON } from '../../services/storage';
import type { RegionId } from '../../types/domain';
import { ChevronIcon } from '../Icons';
import { EmptyState } from '../Status';

export interface DistrictCount {
  total: number;
  withFuel: number;
}

const REGION_KEY = 'fw.region';

/**
 * One region at a time with a compact district list, instead of all 28
 * districts at once. The chosen region is remembered between visits.
 */
export function DistrictBrowser({ counts }: { counts: Map<string, DistrictCount> }) {
  const { t } = useI18n();
  const [params, setParams] = useSearchParams();
  const fromUrl = params.get('region');
  const [stored, setStored] = useState<RegionId>(() => {
    const saved = readJSON<string>(REGION_KEY, 'central');
    return isRegion(saved) ? saved : 'central';
  });
  // The URL wins (?region=northern), so region links can be shared and the footer can open a tab.
  const region: RegionId = isRegion(fromUrl) ? fromUrl : stored;
  const [onlyWithFuel, setOnlyWithFuel] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const changedByTab = useRef(false);

  const setRegion = (r: RegionId) => {
    writeJSON(REGION_KEY, r);
    setStored(r);
    changedByTab.current = true;
    setParams({ region: r }, { replace: true });
  };

  // Arriving from a region link (e.g. the footer): bring the district list into view.
  // Tab clicks also change the URL, but must not make the page jump.
  useEffect(() => {
    if (changedByTab.current) {
      changedByTab.current = false;
      return;
    }
    if (isRegion(fromUrl)) sectionRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [fromUrl]);

  const regionFuel = useMemo(() => {
    const out = new Map<RegionId, number>();
    for (const d of DISTRICTS) out.set(d.region, (out.get(d.region) ?? 0) + (counts.get(d.id)?.withFuel ?? 0));
    return out;
  }, [counts]);

  const districts = DISTRICTS.filter(
    (d) => d.region === region && (!onlyWithFuel || (counts.get(d.id)?.withFuel ?? 0) > 0),
  );

  return (
    <section ref={sectionRef} className="browse" aria-labelledby="browse-title">
      <header className="section-head">
        <h2 id="browse-title">{t('home.browseTitle')}</h2>
        <p>{t('home.browseIntro')}</p>
      </header>

      <div className="region-tabs" role="tablist" aria-label={t('footer.regions')}>
        {REGIONS.map((r) => (
          <button
            key={r}
            type="button"
            role="tab"
            id={`tab-${r}`}
            aria-selected={region === r}
            aria-controls="district-panel"
            className={region === r ? 'is-active' : undefined}
            onClick={() => setRegion(r)}
          >
            <span>{t(`region.${r}`)}</span>
            <span className="region-tabs__count" title={t('home.regionCountLabel')}>
              {regionFuel.get(r) ?? 0}
              <span className="sr-only"> {t('home.regionCountLabel')}</span>
            </span>
          </button>
        ))}
      </div>

      <div id="district-panel" role="tabpanel" aria-labelledby={`tab-${region}`} className="browse__panel">
        <label className="switch">
          <input type="checkbox" checked={onlyWithFuel} onChange={(e) => setOnlyWithFuel(e.target.checked)} />
          <span className="switch__track" aria-hidden="true" />
          {t('home.onlyWithFuel')}
        </label>

        {districts.length === 0 ? (
          <EmptyState>{t('home.noDistrictsWithFuel')}</EmptyState>
        ) : (
          <ul className="district-list">
            {districts.map((d) => {
              const c = counts.get(d.id);
              const state = !c ? 'empty' : c.withFuel > 0 ? 'yes' : 'no';
              return (
                <li key={d.id}>
                  <Link to={`/district/${d.id}`} className={`district-row district-row--${state}`}>
                    <span className="district-row__dot" aria-hidden="true" />
                    <span className="district-row__name">{d.name}</span>
                    <span className="district-row__count">
                      {c ? t('home.districtCount', { ...c }) : t('home.noStations')}
                    </span>
                    <ChevronIcon size={16} className="district-row__chev" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
