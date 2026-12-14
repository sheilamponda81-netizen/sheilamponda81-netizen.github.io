import { memo } from 'react';
import { useI18n } from '../i18n/context';
import type { FuelType } from '../types/domain';
import { CheckIcon, CrossIcon } from './Icons';

interface Props {
  fuel: FuelType;
  available: boolean;
  size?: 'sm' | 'md';
}

/**
 * Green/red fuel indicator. Uses an icon and text as well as colour,
 * so it stays readable for colour-blind users.
 */
export const FuelBadge = memo(function FuelBadge({ fuel, available, size = 'sm' }: Props) {
  const { t } = useI18n();
  const label = t(`fuel.${fuel}`);
  return (
    <span
      className={`fuel-badge fuel-badge--${available ? 'yes' : 'no'} fuel-badge--${size}`}
      title={`${label}: ${t(available ? 'status.available' : 'status.none')}`}
    >
      <span className="fuel-badge__dot" aria-hidden="true">
        {available ? <CheckIcon size={10} /> : <CrossIcon size={10} />}
      </span>
      {label}
      <span className="sr-only">: {t(available ? 'status.yes' : 'status.no')}</span>
    </span>
  );
});
