import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/context';

export default function NotFoundPage() {
  const { t } = useI18n();
  return (
    <div className="status status--empty">
      <p>{t('common.notFound')}</p>
      <Link to="/" className="btn btn--secondary">{t('common.goHome')}</Link>
    </div>
  );
}
