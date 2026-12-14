import { useState } from 'react';
import { useI18n } from '../i18n/context';

interface Props {
  label: string;
  /** Question shown inline once the button is pressed. */
  question: string;
  onConfirm: () => void | Promise<void>;
}

/**
 * Two-step destructive button with an inline confirmation.
 * Avoids window.confirm, which is blocked in embedded/sandboxed views and awkward on phones.
 */
export function ConfirmButton({ label, question, onConfirm }: Props) {
  const { t } = useI18n();
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <button type="button" className="btn btn--danger btn--sm" onClick={() => setAsking(true)}>
        {label}
      </button>
    );
  }
  return (
    <span className="confirm" role="group" aria-label={question}>
      <span className="confirm__q">{question}</span>
      <button type="button" className="btn btn--secondary btn--sm" onClick={() => setAsking(false)} autoFocus>
        {t('form.cancel')}
      </button>
      <button
        type="button"
        className="btn btn--danger btn--sm"
        onClick={() => {
          setAsking(false);
          void onConfirm();
        }}
      >
        {label}
      </button>
    </span>
  );
}
