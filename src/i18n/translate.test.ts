import { describe, expect, it } from 'vitest';
import { translate } from './translate';

describe('translate', () => {
  it('interpolates parameters', () => {
    expect(translate('en', 'home.stats', { withFuel: 3, total: 9 })).toBe('3 of 9 stations have fuel right now');
  });
  it('uses Chichewa where available', () => {
    expect(translate('ny', 'fuel.petrol')).toBe('Petulo');
  });
  it('falls back to English for missing Chichewa strings', () => {
    expect(translate('ny', 'admin.addStation')).toBe('Add station');
  });
});
