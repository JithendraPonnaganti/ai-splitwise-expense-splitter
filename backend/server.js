require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/auth');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
app.set('io', io);
io.on('connection', (socket) => {
  socket.on('join-group', (id) => socket.join(String(id)));
  socket.on('leave-group', (id) => socket.leave(String(id)));
});

app.use(cors());
app.use(express.json());
// Express 4 doesn't catch async errors: wrap every route handler
const wrap = (router) => { router.stack.forEach((l) => l.route && l.route.stack.forEach((h) => {
  const fn = h.handle; if (fn.length < 4) h.handle = (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
})); return router; };
app.use('/api/auth', wrap(require('./routes/auth')));
app.use('/api/groups', wrap(require('./routes/groups')));
app.use('/api/expenses', wrap(require('./routes/expenses')));
app.use('/api/balances', wrap(require('./routes/balances')));
app.use('/api/ai', wrap(require('./routes/ai')));
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
connectDB().then(() => server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`)))
  .catch((e) => { console.error('MongoDB connection failed:', e.message); process.exit(1); });
