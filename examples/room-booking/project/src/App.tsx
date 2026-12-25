import { BookingList } from './components/BookingList';
import { useBookings } from './hooks/useBookings';
import { useSelectedDate } from './hooks/useSelectedDate';

const MAX_MY_BOOKINGS = 5;
const MY_USER_ID = import.meta.env.VITE_USER_ID;

export const App = () => {
  const { date, today, selectDate } = useSelectedDate();
  const { data: bookings = [], isPending, isError, refetch } = useBookings(date);

  const now = new Date().toISOString();
  const myBookings = bookings
    .filter((booking) => booking.ownerId === MY_USER_ID && booking.endsAt > now)
    .slice(0, MAX_MY_BOOKINGS);

  return (
    <main>
      <input type="date" value={date} min={today} onChange={(event) => selectDate(event.target.value)} />
      {isPending && <p>불러오는 중입니다.</p>}
      {isError && <button onClick={() => refetch()}>다시 시도</button>}
      <h2>내 예약</h2>
      <BookingList bookings={myBookings} emptyText="내 예약이 없습니다." />
      <h2>전체 예약</h2>
      <BookingList bookings={bookings} emptyText="예약이 없습니다." />
    </main>
  );
};
