import { Link } from 'react-router-dom';
import { useAuth } from '../../context/auth';
import { useI18n } from '../../i18n/context';
import { PumpIcon } from '../Icons';

export function StaffCallout() {
  const { t } = useI18n();
  const { user } = useAuth();
  if (user) return null;
  return (
    <section className="callout">
      <span className="callout__icon" aria-hidden="true"><PumpIcon size={26} /></span>
      <div className="callout__text">
        <h2>{t('home.staffTitle')}</h2>
        <p>{t('home.staffBody')}</p>
      </div>
      <Link to="/login" className="btn btn--light">{t('home.staffCta')}</Link>
    </section>
  );
}
