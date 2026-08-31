const jwt = require('jsonwebtoken');
const pool = require('./db');

// Tracks how many sockets each user currently has open (a person can have
// the app open in more than one tab/device at once).
const onlineCounts = new Map();

function markOnline(io, userId) {
  const next = (onlineCounts.get(userId) || 0) + 1;
  onlineCounts.set(userId, next);
  if (next === 1) io.emit('presence', { userId, online: true });
}

function markOffline(io, userId) {
  const next = (onlineCounts.get(userId) || 1) - 1;
  if (next <= 0) {
    onlineCounts.delete(userId);
    io.emit('presence', { userId, online: false });
  } else {
    onlineCounts.set(userId, next);
  }
}

function attachSocket(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth && socket.handshake.auth.token;
    if (!token) return next(new Error('Missing auth token'));
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = payload.userId;
      next();
    } catch (err) {
      next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.userId;
    socket.join(`user:${userId}`);
    markOnline(io, userId);

    // Let the newly-connected client know who else is already online.
    socket.emit('online_list', { userIds: Array.from(onlineCounts.keys()) });

    socket.on('send_message', async ({ receiverId, content }, ack) => {
      const trimmed = typeof content === 'string' ? content.trim() : '';
      const receiver = Number(receiverId);

      if (!trimmed || !Number.isInteger(receiver)) {
        if (typeof ack === 'function') ack({ error: 'Message needs content and a valid recipient.' });
        return;
      }
      if (trimmed.length > 4000) {
        if (typeof ack === 'function') ack({ error: 'That message is too long.' });
        return;
      }

      try {
        const result = await pool.query(
          `INSERT INTO messages (sender_id, receiver_id, content)
           VALUES ($1, $2, $3)
           RETURNING id, sender_id, receiver_id, content, created_at, read_at`,
          [userId, receiver, trimmed]
        );
        const message = result.rows[0];

        io.to(`user:${receiver}`).emit('new_message', message);
        io.to(`user:${userId}`).emit('new_message', message);
        if (typeof ack === 'function') ack({ message });
      } catch (err) {
        console.error('send_message error:', err);
        if (typeof ack === 'function') ack({ error: 'Your message could not be sent.' });
      }
    });

    socket.on('typing', ({ receiverId }) => {
      const receiver = Number(receiverId);
      if (Number.isInteger(receiver)) {
        io.to(`user:${receiver}`).emit('typing', { userId });
      }
    });

    socket.on('disconnect', () => {
      markOffline(io, userId);
    });
  });
}

module.exports = { attachSocket };
