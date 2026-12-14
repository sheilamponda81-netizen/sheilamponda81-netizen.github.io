import { Link, useParams } from 'react-router-dom';
import { FuelBadge } from '../components/FuelBadge';
import { BackIcon, ClockIcon, PhoneIcon, PinIcon, TruckIcon } from '../components/Icons';
import { StaleNotice } from '../components/StaleNotice';
import { ErrorState, Loading } from '../components/Status';
import { getDistrict } from '../data/districts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useNow } from '../hooks/useNow';
import { useStation, useStationEvents } from '../hooks/useStations';
import { useI18n } from '../i18n/context';
import { mapsUrl } from '../lib/stations';
import { formatDateTime, formatLitres, isStale, relativeTime } from '../lib/time';
import { FUEL_TYPES, type FuelStock, type FuelType } from '../types/domain';

function FuelPanel({ fuel, stock, now }: { fuel: FuelType; stock: FuelStock; now: number }) {
  const { t, lang } = useI18n();
  const when = (iso: string | null) =>
    iso ? (
      <>
        {formatDateTime(iso, lang)} <span className="muted">({relativeTime(iso, t, now)})</span>
      </>
    ) : (
      <span className="muted">{t('station.unknown')}</span>
    );

  return (
    <article className={`fuel-panel fuel-panel--${stock.available ? 'yes' : 'no'}`}>
      <header className="fuel-panel__head">
        <FuelBadge fuel={fuel} available={stock.available} size="md" />
        <strong className="fuel-panel__state">{t(stock.available ? 'status.available' : 'status.none')}</strong>
      </header>
      <dl className="facts">
        <div>
          <dt>{t('station.litres')}</dt>
          <dd>{stock.litres === null ? <span className="muted">{t('station.unknown')}</span> : formatLitres(stock.litres, lang)}</dd>
        </div>
        <div>
          <dt><TruckIcon size={14} /> {t('station.nextDelivery')}</dt>
          <dd>{when(stock.nextDelivery)}</dd>
        </div>
        <div>
          <dt>{t('station.lastRanOut')}</dt>
          <dd>{when(stock.lastRanOut)}</dd>
        </div>
      </dl>
      {isStale(stock.updatedAt, now) ? (
        <StaleNotice updatedAt={stock.updatedAt} now={now} />
      ) : (
        <p className="fuel-panel__updated">{t('station.updated', { time: relativeTime(stock.updatedAt, t, now) })}</p>
      )}
    </article>
  );
}

export default function StationPage() {
  const { stationId = '' } = useParams();
  const { t, lang } = useI18n();
  const { data: station, error, loading, reload } = useStation(stationId);
  const { data: events } = useStationEvents(stationId, 8);
  const now = useNow(30_000);
  useDocumentTitle(station?.name);

  if (error) return <ErrorState onRetry={reload} />;
  if (loading && station === undefined) return <Loading />;
  if (!station) {
    return (
      <div className="status status--empty">
        <p>{t('station.notFound')}</p>
        <Link to="/" className="btn btn--secondary">{t('common.goHome')}</Link>
      </div>
    );
  }

  const district = getDistrict(station.districtId);
  const map = mapsUrl(station);

  return (
    <>
      {district && (
        <Link to={`/district/${district.id}`} className="back-link"><BackIcon size={16} />{district.name}</Link>
      )}
      <header className="page-header station-header">
        <p className="eyebrow">
          {station.brand || '—'}
          {station.isSample && <span className="tag">{t('station.sample')}</span>}
          <span className="live-pill"><span className="live-dot" aria-hidden="true" />{t('common.live')}</span>
        </p>
        <h1>{station.name}</h1>
        <p className="station-header__loc"><PinIcon size={16} />{[station.area, district?.name].filter(Boolean).join(', ')}</p>
      </header>

      <section className="fuel-grid" aria-label={t('dash.fuelStatus')}>
        {FUEL_TYPES.map((f) => (
          <FuelPanel key={f} fuel={f} stock={station.fuels[f]} now={now} />
        ))}
      </section>

      <div className="two-col">
        <section className="card">
          <h2 className="card__title">{t('station.location')}</h2>
          <dl className="facts">
            <div><dt>{t('station.area')}</dt><dd>{station.area || '—'}</dd></div>
            <div><dt>{t('station.landmark')}</dt><dd>{station.landmark || '—'}</dd></div>
            <div><dt><ClockIcon size={14} /> {t('station.hours')}</dt><dd>{station.openingHours || '—'}</dd></div>
            <div>
              <dt><PhoneIcon size={14} /> {t('station.phone')}</dt>
              <dd>{station.phone ? <a href={`tel:${station.phone.replace(/\s/g, '')}`}>{station.phone}</a> : '—'}</dd>
            </div>
          </dl>
          <div className="card__actions">
            {map && <a className="btn btn--secondary" href={map} target="_blank" rel="noopener noreferrer"><PinIcon size={16} />{t('station.openMap')}</a>}
            {station.phone && <a className="btn btn--secondary" href={`tel:${station.phone.replace(/\s/g, '')}`}><PhoneIcon size={16} />{t('station.call')}</a>}
          </div>
        </section>

        <section className="card">
          <h2 className="card__title">{t('station.history')}</h2>
          {!events || events.length === 0 ? (
            <p className="muted">{t('station.noHistory')}</p>
          ) : (
            <ol className="timeline">
              {events.map((e) => (
                <li key={e.id} className={`timeline__item timeline__item--${e.available ? 'yes' : 'no'}`}>
                  <span>
                    {t('station.historyEntry', {
                      fuel: t(`fuel.${e.fuel}`),
                      status: t(e.available ? 'status.available' : 'status.none'),
                      who: e.byUserName,
                    })}
                    {e.available && e.litres !== null && ` (${formatLitres(e.litres, lang)})`}
                  </span>
                  <time dateTime={e.at} className="muted">{relativeTime(e.at, t, now)}</time>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </>
  );
}
