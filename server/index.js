import {createServer} from 'node:http';
import {pathToFileURL} from 'node:url';
import {db} from './db.js';

const CURRENT_USER = 'Nam';
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJsonBody = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  if (!raw.trim()) return {};
  return JSON.parse(raw);
};

const mapBooking = (row) => ({
  id: row.id,
  roomId: row.room_id,
  roomName: row.room_name,
  owner: row.owner,
  title: row.title,
  date: row.date,
  startTime: row.start_time,
  endTime: row.end_time,
  status: row.status,
});

export const handleRequest = async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    const date = url.searchParams.get('date');
    const rooms = db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id ASC').all();
    if (!date) {
      return send(response, 200, rooms);
    }
    if (!DATE_RE.test(date)) {
      return send(response, 400, {error: 'Ngày không hợp lệ'});
    }
    const activeBookings = db
      .prepare(
        `SELECT id, room_id, start_time, end_time, status
         FROM bookings
         WHERE date = ? AND status != 'cancelled'
         ORDER BY start_time ASC, end_time ASC, id ASC`,
      )
      .all(date);
    const bookingsByRoom = new Map();
    for (const booking of activeBookings) {
      const list = bookingsByRoom.get(booking.room_id) ?? [];
      list.push({
        id: booking.id,
        startTime: booking.start_time,
        endTime: booking.end_time,
        status: booking.status,
      });
      bookingsByRoom.set(booking.room_id, list);
    }
    return send(
      response,
      200,
      rooms.map((room) => ({...room, bookings: bookingsByRoom.get(room.id) ?? []})),
    );
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const owner = url.searchParams.get('owner');
    const date = url.searchParams.get('date');
    if (date && !DATE_RE.test(date)) {
      return send(response, 400, {error: 'Ngày không hợp lệ'});
    }
    const clauses = [];
    const params = [];
    if (owner) {
      clauses.push('b.owner = ?');
      params.push(owner);
    }
    if (date) {
      clauses.push('b.date = ?');
      params.push(date);
    }
    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = db
      .prepare(
        `SELECT b.id, b.room_id, r.name AS room_name, b.owner, b.title, b.date, b.start_time, b.end_time, b.status
         FROM bookings b
         JOIN rooms r ON r.id = b.room_id
         ${where}
         ORDER BY CASE WHEN b.status = 'cancelled' THEN 1 ELSE 0 END ASC, b.date ASC, b.start_time ASC, b.id ASC`,
      )
      .all(...params);
    return send(response, 200, rows.map(mapBooking));
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let payload;
    try {
      payload = await readJsonBody(request);
    } catch {
      return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'});
    }
    const roomId = Number(payload.roomId);
    const owner = String(payload.owner ?? CURRENT_USER).trim();
    const title = String(payload.title ?? '').trim();
    const date = String(payload.date ?? '').trim();
    const startTime = String(payload.startTime ?? '').trim();
    const endTime = String(payload.endTime ?? '').trim();

    if (owner !== CURRENT_USER) {
      return send(response, 403, {error: `Chỉ hỗ trợ đặt phòng cho người dùng ${CURRENT_USER}`});
    }
    if (!title) {
      return send(response, 400, {error: 'Vui lòng nhập nội dung cuộc họp'});
    }
    if (!Number.isInteger(roomId) || roomId <= 0 || !DATE_RE.test(date) || !TIME_RE.test(startTime) || !TIME_RE.test(endTime)) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    if (endTime <= startTime) {
      return send(response, 400, {error: 'Giờ kết thúc phải sau giờ bắt đầu'});
    }

    const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId);
    if (!room) {
      return send(response, 404, {error: 'Không tìm thấy phòng họp'});
    }

    const clash = db
      .prepare(
        `SELECT id FROM bookings
         WHERE room_id = ? AND date = ? AND status != 'cancelled' AND start_time < ? AND end_time > ?`,
      )
      .get(roomId, date, endTime, startTime);
    if (clash) {
      return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    }

    const result = db
      .prepare(
        `INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status)
         VALUES (?, ?, ?, ?, ?, ?, 'active')`,
      )
      .run(roomId, owner, title, date, startTime, endTime);

    const created = db
      .prepare(
        `SELECT b.id, b.room_id, r.name AS room_name, b.owner, b.title, b.date, b.start_time, b.end_time, b.status
         FROM bookings b
         JOIN rooms r ON r.id = b.room_id
         WHERE b.id = ?`,
      )
      .get(Number(result.lastInsertRowid));

    return send(response, 201, {ok: true, booking: mapBooking(created)});
  }

  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if ((request.method === 'PATCH' || request.method === 'POST') && cancelMatch) {
    const bookingId = Number(cancelMatch[1]);
    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return send(response, 400, {error: 'Mã lịch đặt không hợp lệ'});
    }
    const existing = db.prepare('SELECT id, owner, status FROM bookings WHERE id = ?').get(bookingId);
    if (!existing) {
      return send(response, 404, {error: 'Không tìm thấy lịch đặt phòng'});
    }
    if (existing.owner !== CURRENT_USER) {
      return send(response, 403, {error: 'Bạn chỉ có thể hủy lịch đặt của mình'});
    }
    if (existing.status === 'cancelled') {
      return send(response, 409, {error: 'Lịch đặt này đã được hủy trước đó'});
    }
    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(bookingId);
    const updated = db
      .prepare(
        `SELECT b.id, b.room_id, r.name AS room_name, b.owner, b.title, b.date, b.start_time, b.end_time, b.status
         FROM bookings b
         JOIN rooms r ON r.id = b.room_id
         WHERE b.id = ?`,
      )
      .get(bookingId);
    return send(response, 200, {ok: true, booking: mapBooking(updated)});
  }

  return send(response, 404, {error: 'Không tìm thấy'});
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createServer(handleRequest).listen(5191, () => console.log('API: http://localhost:5191'));
}
