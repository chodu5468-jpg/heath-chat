require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const messageRoutes = require('./routes/messages');
const { attachSocket } = require('./socket');

if (!process.env.JWT_SECRET) {
  console.error('Missing JWT_SECRET in environment. Set it in your .env file (see .env.example).');
  process.exit(1);
}

const app = express();
const server = http.createServer(app);

// In production the client is served from this same origin (see below),
// so CORS only needs to allow a separate dev server / configured origin.
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_ORIGIN || '*' }
});
app.set('io', io);
attachSocket(io);

app.use(cors({ origin: process.env.CLIENT_ORIGIN || '*' }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/messages', messageRoutes);

// Serve the built React app (npm run build in /client outputs to
// /client/dist) so a single Render Web Service can host everything.
const clientDist = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientDist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(clientDist, 'index.html'));
});

app.use((req, res) => res.status(404).json({ error: 'Not found.' }));
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Something went wrong on our end.' });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Hearth server listening on port ${PORT}`);
});
