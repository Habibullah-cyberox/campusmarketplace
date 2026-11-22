/**
 * Socket.io Client for Campus Marketplace
 * Handles: Real-time chat, notifications, typing indicators, online status
 */

class SocketClient {
  constructor() {
    this.socket = null;
    this.token = null;
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
    this.eventHandlers = new Map();
    this.pendingMessages = [];
  }

  // Initialize connection
  connect(token) {
    this.token = token;

    if (typeof io === 'undefined') {
      console.warn('Socket.io not loaded. Real-time features disabled.');
      return Promise.resolve(false);
    }

    return new Promise((resolve) => {
      try {
        this.socket = io('http://localhost:3000', {
          auth: { token },
          transports: ['websocket', 'polling'],
          reconnection: true,
          reconnectionAttempts: this.maxReconnectAttempts,
          reconnectionDelay: this.reconnectDelay,
          timeout: 10000
        });

        this.socket.on('connect', () => {
          console.log('🔌 Socket connected:', this.socket.id);
          this.isConnected = true;
          this.reconnectAttempts = 0;
          this.emit('connected', { socketId: this.socket.id });
          this.flushPendingMessages();
          resolve(true);
        });

        this.socket.on('disconnect', (reason) => {
          console.log('🔌 Socket disconnected:', reason);
          this.isConnected = false;
          this.emit('disconnected', { reason });
        });

        this.socket.on('connect_error', (error) => {
          console.error('Socket connection error:', error.message);
          this.reconnectAttempts++;
          this.emit('connection_error', { error: error.message });
          if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            resolve(false);
          }
        });

        // Real-time events
        this.socket.on('new_message', (data) => this.emit('new_message', data));
        this.socket.on('new_offer', (data) => this.emit('new_offer', data));
        this.socket.on('user_typing', (data) => this.emit('user_typing', data));
        this.socket.on('messages_read', (data) => this.emit('messages_read', data));
        this.socket.on('notification', (data) => this.emit('notification', data));
        this.socket.on('user_status', (data) => this.emit('user_status', data));

      } catch (error) {
        console.error('Failed to initialize socket:', error);
        resolve(false);
      }
    });
  }

  // Disconnect
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  // Event emitter methods
  on(event, handler) {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event).add(handler);
  }

  off(event, handler) {
    if (this.eventHandlers.has(event)) {
      this.eventHandlers.get(event).delete(handler);
    }
  }

  emit(event, data) {
    if (this.eventHandlers.has(event)) {
      this.eventHandlers.get(event).forEach(handler => {
        try {
          handler(data);
        } catch (error) {
          console.error(`Error in ${event} handler:`, error);
        }
      });
    }
  }

  // Send message (after saving via REST API)
  sendMessage(conversationId, message) {
    if (!this.isConnected) {
      this.queueMessage('send_message', { conversationId, message });
      return false;
    }
    this.socket.emit('send_message', { conversationId, message });
    return true;
  }

  // Send offer
  sendOffer(conversationId, offer) {
    if (!this.isConnected) {
      this.queueMessage('send_offer', { conversationId, offer });
      return false;
    }
    this.socket.emit('send_offer', { conversationId, offer });
    return true;
  }

  // Join conversation room
  joinConversation(conversationId) {
    if (!this.isConnected) {
      this.queueMessage('join_conversation', conversationId);
      return false;
    }
    this.socket.emit('join_conversation', conversationId);
    return true;
  }

  // Leave conversation room
  leaveConversation(conversationId) {
    if (!this.isConnected) return false;
    this.socket.emit('leave_conversation', conversationId);
    return true;
  }

  // Typing indicator
  setTyping(conversationId, isTyping) {
    if (!this.isConnected) return false;
    this.socket.emit('typing', { conversationId, isTyping });
    return true;
  }

  // Mark messages as read
  markRead(conversationId) {
    if (!this.isConnected) return false;
    this.socket.emit('mark_read', { conversationId });
    return true;
  }

  // Queue messages when offline
  queueMessage(event, data) {
    this.pendingMessages.push({ event, data, timestamp: Date.now() });
    // Keep only last 50 messages
    if (this.pendingMessages.length > 50) {
      this.pendingMessages.shift();
    }
  }

  // Flush pending messages when reconnected
  flushPendingMessages() {
    this.pendingMessages.forEach(({ event, data }) => {
      this.socket.emit(event, data);
    });
    this.pendingMessages = [];
  }

  // Get connection status
  getStatus() {
    return {
      connected: this.isConnected,
      socketId: this.socket?.id,
      reconnectAttempts: this.reconnectAttempts
    };
  }
}

// Singleton instance
const socketClient = new SocketClient();

export default socketClient;
export { SocketClient };