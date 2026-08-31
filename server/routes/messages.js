const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// Full message history with one other user, oldest first.
// Also marks any of their unread messages to us as read.
router.get('/:otherUserId', async (req, res) => {
  const otherUserId = Number(req.params.otherUserId);
  if (!Number.isInteger(otherUserId)) {
    return res.status(400).json({ error: 'Invalid user id.' });
  }

  try {
    const thread = await pool.query(
      `SELECT id, sender_id, receiver_id, content, created_at, read_at
       FROM messages
       WHERE (sender_id = $1 AND receiver_id = $2)
          OR (sender_id = $2 AND receiver_id = $1)
       ORDER BY created_at ASC
       LIMIT 200`,
      [req.userId, otherUserId]
    );

    await pool.query(
      `UPDATE messages SET read_at = now()
       WHERE sender_id = $1 AND receiver_id = $2 AND read_at IS NULL`,
      [otherUserId, req.userId]
    );

    const io = req.app.get('io');
    io.to(`user:${otherUserId}`).emit('messages_read', { by: req.userId });

    res.json({ messages: thread.rows });
  } catch (err) {
    console.error('Fetch thread error:', err);
    res.status(500).json({ error: 'Could not load that conversation.' });
  }
});

module.exports = router;
