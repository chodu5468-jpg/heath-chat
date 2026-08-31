const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// Everyone the current user could message, with a preview of the most
// recent message between the two of them (if any), most recent first.
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         u.id,
         u.username,
         last_msg.content     AS last_message,
         last_msg.created_at  AS last_message_at,
         last_msg.sender_id   AS last_message_sender_id,
         COALESCE(unread.count, 0) AS unread_count
       FROM users u
       LEFT JOIN LATERAL (
         SELECT content, created_at, sender_id
         FROM messages
         WHERE (sender_id = u.id AND receiver_id = $1)
            OR (sender_id = $1 AND receiver_id = u.id)
         ORDER BY created_at DESC
         LIMIT 1
       ) last_msg ON true
       LEFT JOIN LATERAL (
         SELECT COUNT(*)::int AS count
         FROM messages
         WHERE sender_id = u.id AND receiver_id = $1 AND read_at IS NULL
       ) unread ON true
       WHERE u.id != $1
       ORDER BY last_msg.created_at DESC NULLS LAST, u.username ASC`,
      [req.userId]
    );

    res.json({ contacts: result.rows });
  } catch (err) {
    console.error('List contacts error:', err);
    res.status(500).json({ error: 'Could not load your contacts.' });
  }
});

router.get('/me', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, username, email, theme, custom_bg FROM users WHERE id = $1',
      [req.userId]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'User not found.' });
    const row = result.rows[0];
    res.json({ user: { id: row.id, username: row.username, email: row.email, theme: row.theme, customBg: row.custom_bg } });
  } catch (err) {
    console.error('Get me error:', err);
    res.status(500).json({ error: 'Could not load your profile.' });
  }
});

router.patch('/me', async (req, res) => {
  try {
    const { theme, customBg } = req.body || {};
    if (theme && !['light', 'dark'].includes(theme)) {
      return res.status(400).json({ error: 'Theme must be "light" or "dark".' });
    }

    const result = await pool.query(
      `UPDATE users
       SET theme = COALESCE($1, theme),
           custom_bg = CASE WHEN $2::boolean THEN $3 ELSE custom_bg END
       WHERE id = $4
       RETURNING id, username, email, theme, custom_bg`,
      [theme || null, customBg !== undefined, customBg || null, req.userId]
    );

    const row = result.rows[0];
    res.json({ user: { id: row.id, username: row.username, email: row.email, theme: row.theme, customBg: row.custom_bg } });
  } catch (err) {
    console.error('Update me error:', err);
    res.status(500).json({ error: 'Could not save your preferences.' });
  }
});

module.exports = router;
