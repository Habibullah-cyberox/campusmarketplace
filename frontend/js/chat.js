/**
 * Chat Module - Real-time messaging with Socket.io integration
 */

import socketClient from './socket-client.js';
import { showToast } from './core-interactions.js';

// State
let currentConversationId = null;
let conversations = [];
let messages = [];
let typingUsers = new Set();
let unreadCounts = {};

// DOM Elements
let conversationsList = null;
let chatMessages = null;
let chatInput = null;
let chatForm = null;
let chatPartnerName = null;
let chatPartnerAvatar = null;
let chatPartnerListing = null;
let unreadBadge = null;

// Initialize
export function initChat() {
  conversationsList = document.getElementById('conversations-list');
  chatMessages = document.getElementById('chat-messages');
  chatInput = document.getElementById('chat-input');
  chatForm = document.getElementById('chat-input-form');
  chatPartnerName = document.getElementById('chat-partner-name');
  chatPartnerAvatar = document.getElementById('chat-partner-avatar');
  chatPartnerListing = document.getElementById('chat-partner-listing');

  if (!conversationsList) return;

  setupSocketListeners();
  loadConversations();
  setupEventListeners();
}

// Setup Socket.io listeners
function setupSocketListeners() {
  // New message received
  socketClient.on('new_message', (data) => {
    handleNewMessage(data);
  });

  // New offer received
  socketClient.on('new_offer', (data) => {
    handleNewOffer(data);
  });

  // User typing
  socketClient.on('user_typing', (data) => {
    handleUserTyping(data);
  });

  // Messages read
  socketClient.on('messages_read', (data) => {
    handleMessagesRead(data);
  });

  // Notification
  socketClient.on('notification', (data) => {
    handleNotification(data);
  });

  // User status (online/offline)
  socketClient.on('user_status', (data) => {
    handleUserStatus(data);
  });

  // Connected
  socketClient.on('connected', () => {
    // Re-join active conversation
    if (currentConversationId) {
      socketClient.joinConversation(currentConversationId);
    }
  });
}

// Setup DOM event listeners
function setupEventListeners() {
  // Chat form submission
  if (chatForm) {
    chatForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = chatInput.value.trim();
      if (!text || !currentConversationId) return;

      await sendMessage(currentConversationId, text);
      chatInput.value = '';
      socketClient.setTyping(currentConversationId, false);
    });
  }

  // Typing indicator
  if (chatInput) {
    let typingTimeout;
    chatInput.addEventListener('input', () => {
      if (!currentConversationId) return;
      socketClient.setTyping(currentConversationId, true);

      clearTimeout(typingTimeout);
      typingTimeout = setTimeout(() => {
        socketClient.setTyping(currentConversationId, false);
      }, 2000);
    });

    chatInput.addEventListener('blur', () => {
      if (currentConversationId) {
        socketClient.setTyping(currentConversationId, false);
      }
    });
  }

  // Conversation item clicks (delegated)
  conversationsList.addEventListener('click', (e) => {
    const item = e.target.closest('.conversation-item');
    if (item) {
      openConversation(parseInt(item.dataset.convId));
    }
  });

  // Close chat button
  const closeBtn = document.getElementById('chat-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', closeConversation);
  }
}

// Load conversations from API
async function loadConversations() {
  try {
    const response = await fetch('/api/messages/conversations', {
      headers: { 'Authorization': `Bearer ${getAuthToken()}` }
    });
    const data = await response.json();
    if (data.success) {
      conversations = data.data.conversations;
      renderConversations();
    }
  } catch (error) {
    console.error('Failed to load conversations:', error);
  }
}

// Render conversations list
function renderConversations() {
  if (!conversationsList) return;

  conversationsList.innerHTML = conversations.map(conv => `
    <div class="conversation-item ${conv.unread_count > 0 ? 'unread' : ''}" data-conv-id="${conv.id}">
      <img src="${conv.other_user_image || `https://ui-avatars.com/api/?name=${encodeURIComponent(conv.other_user_name)}&background=8b3dff&color=fff`}" alt="${conv.other_user_name}" class="conversation-avatar">
      <div class="conversation-info">
        <div class="conversation-name">${conv.other_user_name}</div>
        <div class="conversation-preview ${conv.listing_id ? 'listing' : ''}">
          ${conv.listing_id ? `<i class="fa-solid fa-tag"></i> ${conv.listing_title}` : conv.last_message ? conv.last_message.substring(0, 50) : 'No messages yet'}
        </div>
      </div>
      <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 4px;">
        <span class="conversation-time">${formatRelativeTime(conv.last_message_at)}</span>
        ${conv.unread_count > 0 ? `<span class="conversation-unread">${conv.unread_count}</span>` : ''}
      </div>
    </div>
  `).join('');
}

// Open conversation
async function openConversation(conversationId) {
  const conv = conversations.find(c => c.id === conversationId);
  if (!conv) return;

  currentConversationId = conversationId;

  // Update UI
  document.querySelectorAll('.conversation-item').forEach(item => {
    item.classList.toggle('active', parseInt(item.dataset.convId) === conversationId);
  });

  // Show chat area
  const placeholder = document.querySelector('.chat-placeholder');
  const active = document.getElementById('chat-active');
  if (placeholder) placeholder.classList.add('hidden');
  if (active) active.classList.remove('hidden');

  // Update header
  if (chatPartnerAvatar) chatPartnerAvatar.src = conv.other_user_image || `https://ui-avatars.com/api/?name=${encodeURIComponent(conv.other_user_name)}&background=8b3dff&color=fff`;
  if (chatPartnerName) chatPartnerName.textContent = conv.other_user_name;
  if (chatPartnerListing) {
    if (conv.listing_id) {
      chatPartnerListing.innerHTML = `<i class="fa-solid fa-tag"></i> ${conv.listing_title}`;
    } else {
      chatPartnerListing.textContent = '';
    }
  }

  // Join conversation room
  socketClient.joinConversation(conversationId);

  // Load messages
  await loadMessages(conversationId);

  // Mark as read
  await markAsRead(conversationId);
}

// Load messages for conversation
async function loadMessages(conversationId) {
  if (!chatMessages) return;

  try {
    const response = await fetch(`/api/messages/conversations/${conversationId}/messages`, {
      headers: { 'Authorization': `Bearer ${getAuthToken()}` }
    });
    const data = await response.json();
    if (data.success) {
      messages = data.data.messages;
      renderMessages();
    }
  } catch (error) {
    console.error('Failed to load messages:', error);
  }
}

// Render messages
function renderMessages() {
  if (!chatMessages) return;

  chatMessages.innerHTML = messages.map(msg => `
    <div class="chat-message ${msg.sender_id === getCurrentUserId() ? 'sent' : 'received'}">
      ${msg.sender_id !== getCurrentUserId() ? `<div class="message-avatar"><img src="${msg.sender_image || `https://ui-avatars.com/api/?name=${encodeURIComponent(msg.sender_name)}&background=8b3dff&color=fff`}" alt="${msg.sender_name}"></div>` : ''}
      <div class="message-content">
        ${msg.sender_id !== getCurrentUserId() ? `<div class="message-sender">${msg.sender_name}</div>` : ''}
        <div class="message-text">${escapeHtml(msg.message)}</div>
        <div class="message-time">${formatRelativeTime(msg.created_at)}</div>
      </div>
    </div>
  `).join('');

  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Send message via REST API
async function sendMessage(conversationId, text) {
  try {
    const response = await fetch(`/api/messages/conversations/${conversationId}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getAuthToken()}`
      },
      body: JSON.stringify({ message: text })
    });

    const data = await response.json();
    if (data.success) {
      // Add to local messages
      messages.push(data.data.message);
      renderMessages();

      // Send via Socket.io for real-time
      socketClient.sendMessage(conversationId, data.data.message);
    }
  } catch (error) {
    console.error('Failed to send message:', error);
  }
}

// Handle incoming message
function handleNewMessage(data) {
  if (data.conversation_id === currentConversationId) {
    // Add to messages if not already there (avoid duplicates)
    const exists = messages.some(m => m.id === data.id);
    if (!exists) {
      messages.push(data);
      renderMessages();
    }
  } else {
    // Update conversation preview
    updateConversationPreview(data.conversation_id, data.message, data.sender_id !== getCurrentUserId());
  }

  // Play notification sound
  playNotificationSound();
}

// Handle incoming offer
function handleNewOffer(data) {
  handleNewMessage(data); // Treat offer as message
}

// Handle typing indicator
function handleUserTyping(data) {
  if (data.conversation_id !== currentConversationId) return;

  if (data.isTyping) {
    typingUsers.add(data.user_id);
    showTypingIndicator(data.user_id);
  } else {
    typingUsers.delete(data.user_id);
    hideTypingIndicator(data.user_id);
  }
}

function showTypingIndicator(userId) {
  // Show "X is typing..." in chat
  let indicator = document.getElementById('typing-indicator');
  if (!indicator) {
    indicator = document.createElement('div');
    indicator.id = 'typing-indicator';
    indicator.className = 'typing-indicator';
    indicator.innerHTML = '<span class="typing-dots"><span></span><span></span><span></span></span> Someone is typing...';
    chatMessages?.parentElement?.appendChild(indicator);
  }
}

function hideTypingIndicator(userId) {
  if (typingUsers.size === 0) {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) indicator.remove();
  }
}

// Handle messages read
function handleMessagesRead(data) {
  if (data.conversation_id === currentConversationId && data.read_by !== getCurrentUserId()) {
    // Update message read status
    messages.forEach(msg => {
      if (!msg.is_read && msg.sender_id === data.read_by) {
        msg.is_read = true;
      }
    });
  }
}

// Handle notification
function handleNotification(data) {
  if (window.showToast) {
    window.showToast(data.message, 'info');
  }

  // Update notification badge
  const badge = document.getElementById('notification-count');
  if (badge) {
    const count = parseInt(badge.textContent) + 1;
    badge.textContent = count;
    badge.style.display = 'flex';
  }
}

// Handle user status
function handleUserStatus(data) {
  // Update online status in conversations list
  const item = conversationsList?.querySelector(`[data-conv-id]`);
  // Would need to map userId to conversation
}

// Update conversation preview
function updateConversationPreview(conversationId, message, isIncoming) {
  const item = conversationsList?.querySelector(`[data-conv-id="${conversationId}"]`);
  if (!item) return;

  const preview = item.querySelector('.conversation-preview');
  if (preview) {
    preview.textContent = message.substring(0, 50);
  }

  const timeEl = item.querySelector('.conversation-time');
  if (timeEl) {
    timeEl.textContent = 'Just now';
  }

  if (isIncoming) {
    item.classList.add('unread');
    let badge = item.querySelector('.conversation-unread');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'conversation-unread';
      item.querySelector('.conversation-info').parentElement.appendChild(badge);
    }
    badge.textContent = (parseInt(badge.textContent) || 0) + 1;
  }
}

// Mark conversation as read
async function markAsRead(conversationId) {
  try {
    await fetch(`/api/messages/conversations/${conversationId}/read`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${getAuthToken()}` }
    });

    // Update local unread count
    const conv = conversations.find(c => c.id === conversationId);
    if (conv) {
      conv.unread_count = 0;
      renderConversations();
    }
  } catch (error) {
    console.error('Failed to mark as read:', error);
  }
}

// Close conversation
function closeConversation() {
  if (currentConversationId) {
    socketClient.leaveConversation(currentConversationId);
    currentConversationId = null;
  }

  const placeholder = document.querySelector('.chat-placeholder');
  const active = document.getElementById('chat-active');
  if (placeholder) placeholder.classList.remove('hidden');
  if (active) active.classList.add('hidden');

  document.querySelectorAll('.conversation-item').forEach(item => item.classList.remove('active'));
}

// Utility functions
function getAuthToken() {
  return localStorage.getItem('accessToken') || '';
}

function getCurrentUserId() {
  // This would come from auth context
  return parseInt(localStorage.getItem('userId') || '0');
}

function formatRelativeTime(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now - date;

  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;
  return date.toLocaleDateString();
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function playNotificationSound() {
  // Play a subtle notification sound
  const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
  audio.volume = 0.3;
  audio.play().catch(() => {});
}

export { initChat, openConversation, closeConversation, socketClient };