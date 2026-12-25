import { useState } from 'react';

const STORAGE_KEY = 'room-booking:date';

export const toDateText = (date: Date) => date.toISOString().slice(0, 10);

export const readInitialDate = (today: string): string => {
  const savedDate = sessionStorage.getItem(STORAGE_KEY);
  const hasUsableSavedDate = savedDate !== null && savedDate >= today;

  return hasUsableSavedDate ? savedDate : today;
};

export const useSelectedDate = () => {
  const today = toDateText(new Date());
  const [date, setDate] = useState(() => readInitialDate(today));

  const selectDate = (nextDate: string) => {
    const isPastDate = nextDate < today;

    if (isPastDate) {
      return;
    }

    sessionStorage.setItem(STORAGE_KEY, nextDate);
    setDate(nextDate);
  };

  return { date, today, selectDate };
};
