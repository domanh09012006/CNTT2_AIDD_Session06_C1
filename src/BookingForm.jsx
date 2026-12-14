import {useEffect, useState} from 'react';
import DatePicker from './DatePicker.jsx';
import {CURRENT_USER, DEFAULT_BOOKING_DATE} from './dateUtils.js';

const empty = {
  roomId: '1',
  owner: CURRENT_USER,
  title: '',
  date: DEFAULT_BOOKING_DATE,
  startTime: '09:00',
  endTime: '10:00',
};

export default function BookingForm({preset = null}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(() =>
    preset
      ? {...empty, roomId: String(preset.roomId), date: preset.date || empty.date}
      : empty,
  );
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/rooms')
      .then((response) => {
        if (!response.ok) throw new Error('Không thể tải danh sách phòng họp');
        return response.json();
      })
      .then((data) => {
        if (!cancelled) setRooms(data);
      })
      .catch(() => {
        if (!cancelled) {
          setIsError(true);
          setMessage('Không thể tải danh sách phòng họp');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!preset) return;
    setForm((prev) => ({
      ...prev,
      roomId: String(preset.roomId),
      date: preset.date || prev.date,
    }));
    setMessage('');
    setIsError(false);
  }, [preset?.key]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm((prev) => ({...prev, [name]: event.target.value})),
  });

  const submit = async (event) => {
    event.preventDefault();
    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      setIsError(true);
      setMessage('Vui lòng nhập nội dung cuộc họp');
      return;
    }
    if (!form.date || !form.startTime || !form.endTime) {
      setIsError(true);
      setMessage('Vui lòng chọn đầy đủ ngày và khung giờ');
      return;
    }
    if (form.endTime <= form.startTime) {
      setIsError(true);
      setMessage('Giờ kết thúc phải sau giờ bắt đầu');
      return;
    }

    setSubmitting(true);
    setMessage('');
    setIsError(false);
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({...form, title: trimmedTitle}),
      });
      const result = await response.json();
      if (response.ok) {
        setIsError(false);
        setMessage('Đã đặt phòng');
        setForm((prev) => ({...prev, title: ''}));
      } else {
        setIsError(true);
        setMessage(result.error || 'Đặt phòng không thành công');
      }
    } catch {
      setIsError(true);
      setMessage('Không thể kết nối máy chủ. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Đặt phòng</h1>
      <form className="card form-card" onSubmit={submit}>
        <div className="form-field">
          <label className="field-label" htmlFor="booking-room">
            Phòng
          </label>
          <select id="booking-room" name="roomId" className="field-control" {...field('roomId')}>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label className="field-label" htmlFor="booking-title">
            Nội dung
          </label>
          <input
            id="booking-title"
            name="title"
            className="field-control"
            type="text"
            placeholder="Nhập nội dung cuộc họp"
            {...field('title')}
          />
        </div>

        <div className="form-field">
          <label className="field-label" htmlFor="booking-date">
            Ngày
          </label>
          <DatePicker
            id="booking-date"
            name="date"
            value={form.date}
            onChange={(nextDate) => setForm((prev) => ({...prev, date: nextDate}))}
            className="field-control date-picker-input"
            ariaLabel="Chọn ngày đặt phòng"
            showIcon
          />
        </div>

        <div className="form-row">
          <div className="form-field">
            <label className="field-label" htmlFor="booking-start-time">
              Từ
            </label>
            <input
              id="booking-start-time"
              name="startTime"
              className="field-control"
              type="time"
              {...field('startTime')}
            />
          </div>

          <div className="form-field">
            <label className="field-label" htmlFor="booking-end-time">
              Đến
            </label>
            <input
              id="booking-end-time"
              name="endTime"
              className="field-control"
              type="time"
              {...field('endTime')}
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Đang đặt phòng...' : 'Đặt phòng'}
          </button>
        </div>

        {message && (
          <p
            role={isError ? 'alert' : 'status'}
            className={`form-message ${isError ? 'form-message-error' : 'form-message-success'}`}
          >
            {message}
          </p>
        )}
      </form>
    </section>
  );
}
