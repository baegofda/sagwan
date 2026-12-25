import type { Booking } from '../api/bookings';

type BookingListProps = {
  bookings: Booking[];
  emptyText: string;
};

const toTimeText = (dateTime: string) => dateTime.slice(11, 16);

export const BookingList = ({ bookings, emptyText }: BookingListProps) => {
  const isEmpty = bookings.length === 0;

  if (isEmpty) {
    return <p>{emptyText}</p>;
  }

  return (
    <ul>
      {bookings.map((booking) => (
        <li key={booking.id}>
          {toTimeText(booking.startsAt)}~{toTimeText(booking.endsAt)} {booking.room} {booking.title}
        </li>
      ))}
    </ul>
  );
};
