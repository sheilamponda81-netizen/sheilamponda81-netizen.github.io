import { useState, type FormEvent } from 'react';
import { DISTRICTS, REGIONS } from '../data/districts';
import { useI18n } from '../i18n/context';
import type { StationProfileInput } from '../types/domain';

interface Props {
  initial?: Partial<StationProfileInput>;
  /** Staff cannot move their station to another district. */
  allowDistrictChange: boolean;
  submitLabel: string;
  onSubmit: (input: StationProfileInput) => Promise<void>;
  onCancel?: () => void;
}

const EMPTY: StationProfileInput = {
  name: '',
  brand: '',
  districtId: '',
  area: '',
  landmark: '',
  phone: '',
  openingHours: '',
  latitude: null,
  longitude: null,
};

function parseCoord(v: string): number | null {
  if (v.trim() === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export function StationForm({ initial, allowDistrictChange, submitLabel, onSubmit, onCancel }: Props) {
  const { t } = useI18n();
  const [values, setValues] = useState<StationProfileInput>({ ...EMPTY, ...initial });
  const [lat, setLat] = useState(initial?.latitude?.toString() ?? '');
  const [lng, setLng] = useState(initial?.longitude?.toString() ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof StationProfileInput>(key: K, value: StationProfileInput[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onSubmit({ ...values, latitude: parseCoord(lat), longitude: parseCoord(lng) });
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'));
    } finally {
      setBusy(false);
    }
  };

  const text = (key: 'name' | 'brand' | 'area' | 'landmark' | 'phone' | 'openingHours', label: string, extra?: object) => (
    <label className="field">
      <span className="field__label">{label}</span>
      <input value={values[key]} onChange={(e) => set(key, e.target.value)} {...extra} />
    </label>
  );

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form__grid">
        {text('name', t('form.name'), { required: true, minLength: 2, maxLength: 80 })}
        {text('brand', t('form.brand'), { maxLength: 60 })}
        <label className="field">
          <span className="field__label">{t('form.district')}</span>
          <select
            value={values.districtId}
            required
            disabled={!allowDistrictChange}
            onChange={(e) => set('districtId', e.target.value)}
          >
            <option value="" disabled>—</option>
            {REGIONS.map((r) => (
              <optgroup key={r} label={t(`region.${r}`)}>
                {DISTRICTS.filter((d) => d.region === r).map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        {text('area', t('form.area'), { maxLength: 80 })}
        {text('landmark', t('form.landmark'), { maxLength: 120 })}
        {text('phone', t('form.phone'), { type: 'tel', maxLength: 30, inputMode: 'tel' })}
        {text('openingHours', t('form.hours'), { maxLength: 40, placeholder: '06:00 – 21:00' })}
        <div className="form__pair">
          <label className="field">
            <span className="field__label">{t('form.latitude')}</span>
            <input value={lat} onChange={(e) => setLat(e.target.value)} inputMode="decimal" placeholder="-13.96" />
          </label>
          <label className="field">
            <span className="field__label">{t('form.longitude')}</span>
            <input value={lng} onChange={(e) => setLng(e.target.value)} inputMode="decimal" placeholder="33.78" />
          </label>
        </div>
      </div>
      {error && <p className="form__error" role="alert">{error}</p>}
      <div className="form__actions">
        {onCancel && (
          <button type="button" className="btn btn--secondary" onClick={onCancel}>{t('form.cancel')}</button>
        )}
        <button type="submit" className="btn btn--primary" disabled={busy}>{submitLabel}</button>
      </div>
    </form>
  );
}
