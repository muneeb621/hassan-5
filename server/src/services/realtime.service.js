import mongoose from 'mongoose';
import { Server } from 'socket.io';
import { env } from '../config/env.js';
import Notification from '../models/Notification.js';
import Conversation from '../models/Conversation.js';
import User from '../models/User.js';
import { verifyToken } from '../utils/token.js';

let io = null;

const isValidId = (value) => mongoose.Types.ObjectId.isValid(value);

export function initRealtime(httpServer) {
  io = new Server(httpServer, {
    cors: { origin: env.clientUrls, credentials: true },
    serveClient: false,
  });

  io.use(async (socket, next) => {
    const headerToken = socket.handshake.headers?.authorization?.startsWith('Bearer ')
      ? socket.handshake.headers.authorization.slice(7)
      : null;
    const token = socket.handshake.auth?.token || headerToken;
    if (!token) return next();

    try {
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.sub).select('name role avatar');
      if (user) socket.user = user;
    } catch {
      /* anonymous sockets are allowed for public floor-plan updates */
    }
    next();
  });

  io.on('connection', (socket) => {
    if (socket.user) {
      socket.join(`user:${socket.user._id}`);
      if (['admin', 'organizer'].includes(socket.user.role)) socket.join('organizers');
    }

    socket.on('join:expo', (expoId) => {
      if (isValidId(expoId)) socket.join(`expo:${expoId}`);
    });

    socket.on('leave:expo', (expoId) => {
      if (isValidId(expoId)) socket.leave(`expo:${expoId}`);
    });

    socket.on('join:conversation', async (conversationId) => {
      if (!socket.user || !isValidId(conversationId)) return;
      const conversation = await Conversation.findById(conversationId).select('participants');
      const allowed = conversation?.participants.some(
        (participant) => String(participant) === String(socket.user._id),
      );
      if (allowed) socket.join(`conversation:${conversationId}`);
    });

    socket.on('typing', ({ conversationId, isTyping } = {}) => {
      if (!socket.user || !isValidId(conversationId)) return;
      socket.to(`conversation:${conversationId}`).emit('typing', {
        conversationId,
        user: { _id: socket.user._id, name: socket.user.name },
        isTyping: Boolean(isTyping),
      });
    });
  });

  return io;
}

export const getIO = () => io;

export function emitToUser(userId, event, payload) {
  io?.to(`user:${userId}`).emit(event, payload);
}

export function emitToExpo(expoId, event, payload) {
  io?.to(`expo:${expoId}`).emit(event, payload);
}

export function emitToConversation(conversationId, event, payload) {
  io?.to(`conversation:${conversationId}`).emit(event, payload);
}

/** Persist a notification then push it to the user's room. */
export async function notify(userId, { type = 'info', title, message = '', link = '', meta = {} }) {
  try {
    const notification = await Notification.create({
      user: userId,
      type,
      title,
      message,
      link,
      meta,
    });
    emitToUser(userId, 'notification:new', notification);
    return notification;
  } catch (error) {
    console.error('[notify] failed:', error.message);
    return null;
  }
}

export async function notifyMany(userIds, payload) {
  const unique = [...new Set(userIds.map((id) => String(id)))];
  return Promise.all(unique.map((id) => notify(id, payload)));
}
