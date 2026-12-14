import {useEffect, useState} from 'react';
import DatePicker from './DatePicker.jsx';

export default function RoomsPage({date, onDateChange, onBookRoom}) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    fetch(`/api/rooms?date=${encodeURIComponent(date)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Không thể tải danh sách phòng họp');
        }
        return data;
      })
      .then((data) => {
        if (!cancelled) setRooms(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Không thể tải danh sách phòng họp');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [date]);

  return (
    <section className="page-section">
      <h1 className="page-title">Phòng họp</h1>

      <div className="rooms-toolbar">
        <DatePicker
          id="rooms-filter-date"
          value={date}
          onChange={onDateChange}
          prefix="Ngày: "
          className="date-picker-pill"
          ariaLabel="Chọn ngày lọc phòng họp"
        />
      </div>

      {error && (
        <p role="alert" className="state-message state-message-error">
          {error}
        </p>
      )}

      {loading ? (
        <p className="state-message">Đang tải danh sách phòng họp...</p>
      ) : (
        <div className="card-grid">
          {rooms.map((room) => {
            const bookedSlots = room.bookings ?? [];
            return (
              <article key={room.id} className="card room-card">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>
                <div className="room-slots">
                  {bookedSlots.length > 0 ? (
                    bookedSlots.map((slot) => (
                      <p key={slot.id} className="card-meta">
                        {slot.startTime}–{slot.endTime} đã đặt
                      </p>
                    ))
                  ) : (
                    <p className="card-meta">Còn trống cả ngày</p>
                  )}
                </div>
                <div className="card-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onBookRoom(room, date)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
