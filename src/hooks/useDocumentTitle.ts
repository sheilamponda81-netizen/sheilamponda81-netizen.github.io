import { useEffect } from 'react';

export function useDocumentTitle(title: string | undefined): void {
  useEffect(() => {
    document.title = title ? `${title} · FuelWatch Malawi` : 'FuelWatch Malawi';
  }, [title]);
}
