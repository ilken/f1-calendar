'use client';

import { useEffect } from 'react';
import { useSetAtom } from 'jotai';
import { timezoneAtom } from '@/atoms/timezone';

export function DetectTimezone() {
  const setTimezone = useSetAtom(timezoneAtom);

  useEffect(() => {
    if (localStorage.getItem('timezone') === null) {
      setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    }
  }, [setTimezone]);

  return null;
}
