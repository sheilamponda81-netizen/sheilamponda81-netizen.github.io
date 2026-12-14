import { useState, type FormEvent } from 'react';
import { useI18n } from '../i18n/context';
import { fromDateTimeLocal, relativeTime, toDateTimeLocal } from '../lib/time';
import type { FuelStock, FuelType, FuelUpdateInput } from '../types/domain';
import { CheckIcon, CrossIcon } from './Icons';

interface Props {
  fuel: FuelType;
  stock: FuelStock;
  now: number;
  onSave: (input: FuelUpdateInput) => Promise<void>;
}

/** Staff control for one fuel: big available/none toggle plus litres and delivery date. */
export function FuelEditor({ fuel, stock, now, onSave }: Props) {
  const { t } = useI18n();
  const [available, setAvailable] = useState(stock.available);
  const [litres, setLitres] = useState(stock.litres?.toString() ?? '');
  const [delivery, setDelivery] = useState(toDateTimeLocal(stock.nextDelivery));
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  // Re-sync when the stored record changes (e.g. updated from another device).
  const [syncedAt, setSyncedAt] = useState(stock.updatedAt);
  if (syncedAt !== stock.updatedAt) {
    setSyncedAt(stock.updatedAt);
    setAvailable(stock.available);
    setLitres(stock.litres?.toString() ?? '');
    setDelivery(toDateTimeLocal(stock.nextDelivery));
  }

  const dirty =
    available !== stock.available ||
    litres !== (stock.litres?.toString() ?? '') ||
    delivery !== toDateTimeLocal(stock.nextDelivery);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setState('saving');
    setError(null);
    try {
      const parsed = litres.trim() === '' ? null : Number(litres);
      await onSave({
        available,
        litres: parsed !== null && Number.isFinite(parsed) ? parsed : null,
        nextDelivery: fromDateTimeLocal(delivery),
      });
      setState('saved');
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'));
      setState('error');
    }
  };

  const label = t(`fuel.${fuel}`);

  return (
    <form className={`fuel-editor fuel-editor--${available ? 'yes' : 'no'}`} onSubmit={handleSubmit}>
      <div className="fuel-editor__head">
        <h3>{label}</h3>
        <span className="muted">{t('station.updated', { time: relativeTime(stock.updatedAt, t, now) })}</span>
      </div>

      <div className="segmented" role="radiogroup" aria-label={label}>
        <button
          type="button"
          role="radio"
          aria-checked={available}
          className={`segmented__opt segmented__opt--yes ${available ? 'is-active' : ''}`}
          onClick={() => { setAvailable(true); setState('idle'); }}
        >
          <CheckIcon size={16} /> {t('dash.markAvailable')}
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={!available}
          className={`segmented__opt segmented__opt--no ${!available ? 'is-active' : ''}`}
          onClick={() => { setAvailable(false); setState('idle'); }}
        >
          <CrossIcon size={16} /> {t('dash.markNone')}
        </button>
      </div>

      <div className="form__pair">
        <label className="field">
          <span className="field__label">{t('station.litres')}</span>
          <input
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            disabled={!available}
            value={available ? litres : '0'}
            onChange={(e) => { setLitres(e.target.value); setState('idle'); }}
          />
        </label>
        <label className="field">
          <span className="field__label">{t('station.nextDelivery')}</span>
          <input
            type="datetime-local"
            value={delivery}
            onChange={(e) => { setDelivery(e.target.value); setState('idle'); }}
          />
        </label>
      </div>

      {error && <p className="form__error" role="alert">{error}</p>}
      <button type="submit" className="btn btn--primary btn--block" disabled={!dirty || state === 'saving'}>
        {state === 'saved' && !dirty ? <><CheckIcon size={16} /> {t('dash.saved')}</> : t('dash.save')}
      </button>
    </form>
  );
}
