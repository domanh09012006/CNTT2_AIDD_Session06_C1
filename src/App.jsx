import {useEffect, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import MyBookingsPage from './MyBookingsPage.jsx';
import RoomsPage from './RoomsPage.jsx';
import {DEFAULT_ROOMS_DATE} from './dateUtils.js';

const NAV_ITEMS = [
  {id: 'book', hash: '#book', label: 'Đặt phòng'},
  {id: 'rooms', hash: '#rooms', label: 'Phòng họp'},
  {id: 'my-bookings', hash: '#my-bookings', label: 'Lịch của tôi'},
];

function getTabFromHash() {
  const hash = window.location.hash;
  if (hash === '#rooms') return 'rooms';
  if (hash === '#my-bookings') return 'my-bookings';
  return 'book';
}

export default function App() {
  const [activeTab, setActiveTab] = useState(getTabFromHash);
  const [roomsDate, setRoomsDate] = useState(DEFAULT_ROOMS_DATE);
  const [bookingPreset, setBookingPreset] = useState(null);

  useEffect(() => {
    const syncTabFromUrl = () => setActiveTab(getTabFromHash());
    window.addEventListener('hashchange', syncTabFromUrl);
    window.addEventListener('popstate', syncTabFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncTabFromUrl);
      window.removeEventListener('popstate', syncTabFromUrl);
    };
  }, []);

  const navigate = (tabId) => {
    const target = NAV_ITEMS.find((item) => item.id === tabId) ?? NAV_ITEMS[0];
    setActiveTab(target.id);
    if (window.location.hash !== target.hash) {
      window.history.pushState(null, '', target.hash);
    }
  };

  const handleBookRoom = (room, date) => {
    setBookingPreset({roomId: String(room.id), date, key: Date.now()});
    navigate('book');
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <span className="brand-name">Đặt phòng họp</span>
          <nav className="main-nav" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => navigate(item.id)}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="page-container">
        {activeTab === 'book' && <BookingForm preset={bookingPreset} />}
        {activeTab === 'rooms' && (
          <RoomsPage
            date={roomsDate}
            onDateChange={setRoomsDate}
            onBookRoom={handleBookRoom}
          />
        )}
        {activeTab === 'my-bookings' && <MyBookingsPage />}
      </main>
    </div>
  );
}
