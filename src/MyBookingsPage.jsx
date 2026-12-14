import {useEffect, useState} from 'react';
import {CURRENT_USER, formatDateVN} from './dateUtils.js';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmBooking, setConfirmBooking] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const loadBookings = async (signal) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}`, {signal});
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Không thể tải danh sách lịch đặt');
      }
      setBookings(data);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Không thể tải danh sách lịch đặt');
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    loadBookings(controller.signal);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!confirmBooking) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !cancelling) {
        setConfirmBooking(null);
        setCancelError('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmBooking, cancelling]);

  const handleConfirmCancel = async () => {
    if (!confirmBooking) return;
    setCancelling(true);
    setCancelError('');
    try {
      const response = await fetch(`/api/bookings/${confirmBooking.id}/cancel`, {
        method: 'PATCH',
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Hủy lịch không thành công');
      }
      const cancelledTitle = confirmBooking.title;
      setConfirmBooking(null);
      setSuccessMessage(`Đã hủy lịch "${cancelledTitle}"`);
      await loadBookings();
    } catch (err) {
      setCancelError(err.message || 'Không thể hủy lịch. Vui lòng thử lại.');
    } finally {
      setCancelling(false);
    }
  };

  const closeDialog = () => {
    if (cancelling) return;
    setConfirmBooking(null);
    setCancelError('');
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Lịch của tôi</h1>

      {error && (
        <p role="alert" className="state-message state-message-error">
          {error}
        </p>
      )}

      {successMessage && (
        <p role="status" className="feedback-banner feedback-banner-success">
          {successMessage}
        </p>
      )}

      {loading ? (
        <p className="state-message">Đang tải danh sách lịch đặt...</p>
      ) : bookings.length === 0 ? (
        <p className="state-message">Bạn chưa có lịch đặt phòng nào.</p>
      ) : (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';
            return (
              <article key={booking.id} className="card booking-card">
                <h2 className="card-title">{booking.title}</h2>
                <p className="card-meta">{booking.roomName}</p>
                <p className="card-meta">
                  {formatDateVN(booking.date)} · {booking.startTime}–{booking.endTime}
                </p>
                <span className={`status-pill ${isCancelled ? 'status-cancelled' : 'status-active'}`}>
                  {isCancelled ? 'Đã hủy' : 'Đã đặt'}
                </span>
                {!isCancelled && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => {
                        setCancelError('');
                        setConfirmBooking(booking);
                      }}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {confirmBooking && (
        <div className="modal-backdrop" onClick={closeDialog}>
          <div
            className="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="cancel-dialog-title" className="modal-title">
              Xác nhận hủy lịch
            </h2>
            <p className="modal-body">
              Bạn có chắc chắn muốn hủy lịch <strong>{confirmBooking.title}</strong> tại{' '}
              <strong>{confirmBooking.roomName}</strong> ({formatDateVN(confirmBooking.date)} ·{' '}
              {confirmBooking.startTime}–{confirmBooking.endTime}) không?
            </p>
            {cancelError && (
              <p role="alert" className="form-message form-message-error">
                {cancelError}
              </p>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={closeDialog}
                disabled={cancelling}
              >
                Không
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={handleConfirmCancel}
                disabled={cancelling}
              >
                {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
