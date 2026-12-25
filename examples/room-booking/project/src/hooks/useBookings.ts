import { useQuery } from '@tanstack/react-query';

import { fetchBookings } from '../api/bookings';

export const useBookings = (date: string) =>
  useQuery({
    queryKey: ['bookings', date],
    queryFn: () => fetchBookings(date),
    select: (bookings) => [...bookings].sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
    refetchInterval: 5 * 60_000,
  });
