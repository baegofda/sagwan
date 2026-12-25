export type Booking = {
  id: string;
  room: string;
  title: string;
  startsAt: string;
  endsAt: string;
  ownerId: string;
  isCanceled: boolean;
};

export const fetchBookings = async (date: string): Promise<Booking[]> => {
  const params = new URLSearchParams({ date });
  const response = await fetch(`https://rooms.example.com/v1/bookings?${params}`, {
    headers: { Authorization: `Bearer ${import.meta.env.VITE_ROOMS_API_KEY}` },
  });

  if (!response.ok) {
    throw new Error(`예약 목록을 불러오지 못했습니다. (${response.status})`);
  }

  const bookings: Booking[] = await response.json();

  return bookings.filter((booking) => !booking.isCanceled);
};
