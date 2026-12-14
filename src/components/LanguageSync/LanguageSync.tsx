'use client';

import { useEffect } from 'react';
import { useLanguageStore } from '@/store/language';

export default function LanguageSync() {
  const hydrateLocale = useLanguageStore((s) => s.hydrateLocale);

  useEffect(() => {
    hydrateLocale();
  }, [hydrateLocale]);

  return null;
}
