import { useI18n } from '../../i18n/context';
import { AlertIcon, CheckIcon, CrossIcon, PinIcon, PumpIcon, TruckIcon } from '../Icons';

const STEPS = [
  { icon: PinIcon, title: 'home.step1Title', body: 'home.step1Body' },
  { icon: PumpIcon, title: 'home.step2Title', body: 'home.step2Body' },
  { icon: TruckIcon, title: 'home.step3Title', body: 'home.step3Body' },
] as const;

/** Plain-language explainer: three steps plus the colour key. */
export function HowItWorks() {
  const { t } = useI18n();
  return (
    <section className="how" aria-labelledby="how-title">
      <div className="how__intro">
        <h2 id="how-title">{t('home.howTitle')}</h2>
        <p>{t('home.howIntro')}</p>
      </div>
      <ol className="how__steps">
        {STEPS.map(({ icon: Icon, title, body }, i) => (
          <li key={title} className="how__step">
            <span className="how__icon" aria-hidden="true">
              <Icon size={20} />
              <span className="how__num">{i + 1}</span>
            </span>
            <div>
              <h3>{t(title)}</h3>
              <p>{t(body)}</p>
            </div>
          </li>
        ))}
      </ol>
      <Legend />
    </section>
  );
}

export function Legend() {
  const { t } = useI18n();
  return (
    <div className="legend" role="note" aria-label={t('legend.title')}>
      <h3 className="legend__title">{t('legend.title')}</h3>
      <ul>
        <li>
          <span className="legend__swatch legend__swatch--yes"><CheckIcon size={12} /></span>
          <span><strong>{t('legend.yes')}</strong> {t('legend.yesBody')}</span>
        </li>
        <li>
          <span className="legend__swatch legend__swatch--no"><CrossIcon size={12} /></span>
          <span><strong>{t('legend.no')}</strong> {t('legend.noBody')}</span>
        </li>
        <li>
          <span className="legend__swatch legend__swatch--stale"><AlertIcon size={12} /></span>
          <span><strong>{t('legend.stale')}</strong> {t('legend.staleBody')}</span>
        </li>
      </ul>
    </div>
  );
}
