import { memo } from 'react';
import { Link } from 'react-router-dom';
import { getDistrict } from '../data/districts';
import { useI18n } from '../i18n/context';
import { hasAnyFuel } from '../lib/stations';
import { isStale, lastUpdated, relativeTime } from '../lib/time';
import type { Station } from '../types/domain';
import { FuelBadgeList } from './FuelBadgeList';
import { ChevronIcon, PinIcon } from './Icons';
import { StaleNotice } from './StaleNotice';

interface Props {
  station: Station;
  now: number;
  showDistrict?: boolean;
}

export const StationCard = memo(function StationCard({ station, now, showDistrict }: Props) {
  const { t } = useI18n();
  const updated = lastUpdated(station);
  const any = hasAnyFuel(station);
  const district = getDistrict(station.districtId)?.name;

  return (
    <Link to={`/station/${station.id}`} className={`station-card ${any ? 'station-card--yes' : 'station-card--no'}`}>
      <div className="station-card__body">
        <div className="station-card__head">
          <h3 className="station-card__name">{station.name}</h3>
          {station.isSample && <span className="tag">{t('station.sample')}</span>}
        </div>
        <p className="station-card__meta">
          <PinIcon size={14} />
          {[station.area, showDistrict ? district : null].filter(Boolean).join(' · ')}
        </p>
        <FuelBadgeList fuels={station.fuels} />
        {isStale(updated, now) ? (
          <StaleNotice updatedAt={updated} now={now} />
        ) : (
          <p className="station-card__updated">{t('station.updated', { time: relativeTime(updated, t, now) })}</p>
        )}
      </div>
      <ChevronIcon className="station-card__chevron" />
    </Link>
  );
});
