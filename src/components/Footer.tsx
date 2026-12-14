import { Link } from 'react-router-dom';
import { REGIONS } from '../data/districts';
import { useI18n } from '../i18n/context';
import { PumpIcon } from './Icons';
import { LanguageToggle } from './LanguageToggle';

export function Footer() {
  const { t } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <Link to="/" className="brand brand--footer">
            <span className="brand__logo"><PumpIcon size={20} /></span>
            <span className="brand__name">FuelWatch <span>Malawi</span></span>
          </Link>
          <p>{t('footer.about')}</p>
          <LanguageToggle />
        </div>

        <nav aria-label={t('footer.explore')}>
          <h2>{t('footer.explore')}</h2>
          <ul>
            <li><Link to="/">{t('nav.home')}</Link></li>
            <li><Link to="/district/lilongwe">Lilongwe</Link></li>
            <li><Link to="/district/blantyre">Blantyre</Link></li>
            <li><Link to="/district/mzimba">Mzuzu (Mzimba)</Link></li>
            <li><Link to="/district/zomba">Zomba</Link></li>
          </ul>
        </nav>

        <nav aria-label={t('footer.regions')}>
          <h2>{t('footer.regions')}</h2>
          <ul>
            {REGIONS.map((r) => (
              <li key={r}>
                <Link to={`/?region=${r}`}>{t(`region.${r}`)}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t('footer.forStations')}>
          <h2>{t('footer.forStations')}</h2>
          <ul>
            <li><Link to="/login">{t('nav.login')}</Link></li>
          </ul>
        </nav>
      </div>

      <div className="container footer__bottom">
        <p>{t('footer.disclaimer')}</p>
        <p>{t('footer.rights', { year })}</p>
      </div>
    </footer>
  );
}
