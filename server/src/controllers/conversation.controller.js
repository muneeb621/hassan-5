import mongoose from 'mongoose';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  emitToConversation,
  emitToUser,
  notify,
} from '../services/realtime.service.js';

const participantsProjection = 'name avatar role company.name title';

async function loadConversation(id, userId) {
  if (!mongoose.Types.ObjectId.isValid(id)) throw ApiError.notFound('Conversation not found');
  const conversation = await Conversation.findById(id);
  if (!conversation) throw ApiError.notFound('Conversation not found');
  const isParticipant = conversation.participants.some(
    (participant) => String(participant) === String(userId),
  );
  if (!isParticipant) throw ApiError.forbidden('You are not part of this conversation');
  return conversation;
}

async function pushMessage(conversation, sender, text, attachments = []) {
  const message = await Message.create({
    conversation: conversation._id,
    sender: sender._id,
    text,
    attachments,
    readBy: [sender._id],
  });

  conversation.lastMessage = { text, sender: sender._id, at: message.createdAt };
  await conversation.save();

  const populated = await message.populate('sender', participantsProjection);

  for (const participant of conversation.participants) {
    if (String(participant) === String(sender._id)) continue;
    emitToUser(participant, 'conversation:updated', {
      conversationId: String(conversation._id),
      lastMessage: conversation.lastMessage,
    });
    await notify(participant, {
      type: 'message',
      title: `New message from ${sender.name}`,
      message: text.slice(0, 140),
      link: `/app/messages/${conversation._id}`,
      meta: { conversationId: String(conversation._id) },
    });
  }

  emitToConversation(conversation._id, 'message:new', populated);
  emitToUser(sender._id, 'conversation:updated', {
    conversationId: String(conversation._id),
    lastMessage: conversation.lastMessage,
  });

  return populated;
}

export const listConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({ participants: req.user._id })
    .populate('participants', participantsProjection)
    .populate('expo', 'title slug')
    .sort({ updatedAt: -1 })
    .lean();

  const enriched = await Promise.all(
    conversations.map(async (conversation) => {
      const partner = conversation.participants.find(
        (participant) => String(participant._id) !== String(req.user._id),
      );
      const unread = await Message.countDocuments({
        conversation: conversation._id,
        sender: { $ne: req.user._id },
        readBy: { $ne: req.user._id },
      });
      return { ...conversation, partner, unread };
    }),
  );

  res.json({ success: true, data: { conversations: enriched } });
});

export const startConversation = asyncHandler(async (req, res) => {
  const { participantId, expo, subject, message } = req.body;
  if (String(participantId) === String(req.user._id)) {
    throw ApiError.badRequest('You cannot start a conversation with yourself');
  }

  const participant = await User.findById(participantId).select(
    'name avatar role company.name title',
  );
  if (!participant) throw ApiError.notFound('That person could not be found');

  let conversation = await Conversation.findOne({
    participants: { $all: [req.user._id, participant._id] },
    status: 'active',
  });

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [req.user._id, participant._id],
      expo: expo || null,
      subject: subject || '',
    });
    await notify(participant._id, {
      type: 'message',
      title: `${req.user.name} started a conversation`,
      message: subject || 'Open EventSphere to reply.',
      link: `/app/messages/${conversation._id}`,
    });
  }

  if (message?.trim()) {
    await pushMessage(conversation, req.user, message.trim());
  }

  const populated = await Conversation.findById(conversation._id)
    .populate('participants', participantsProjection)
    .populate('expo', 'title slug');

  res.status(201).json({ success: true, data: { conversation: populated } });
});

export const getMessages = asyncHandler(async (req, res) => {
  const conversation = await loadConversation(req.params.id, req.user._id);

  await Message.updateMany(
    { conversation: conversation._id, readBy: { $ne: req.user._id } },
    { $addToSet: { readBy: req.user._id } },
  );

  const messages = await Message.find({ conversation: conversation._id })
    .populate('sender', participantsProjection)
    .sort({ createdAt: 1 })
    .limit(300)
    .lean();

  const populated = await conversation.populate([
    { path: 'participants', select: participantsProjection },
    { path: 'expo', select: 'title slug' },
  ]);

  res.json({ success: true, data: { conversation: populated, messages } });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const conversation = await loadConversation(req.params.id, req.user._id);
  const message = await pushMessage(
    conversation,
    req.user,
    req.body.text,
    req.body.attachments || [],
  );

  res.status(201).json({ success: true, data: { message } });
});
