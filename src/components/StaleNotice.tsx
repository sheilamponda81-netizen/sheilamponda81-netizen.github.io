import { useI18n } from '../i18n/context';
import { relativeTime } from '../lib/time';
import { AlertIcon } from './Icons';

export function StaleNotice({ updatedAt, now }: { updatedAt: string; now: number }) {
  const { t } = useI18n();
  return (
    <p className="stale-notice" role="note">
      <AlertIcon size={14} />
      {t('stale.warning', { time: relativeTime(updatedAt, t, now) })}
    </p>
  );
}
