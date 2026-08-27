import { io } from 'socket.io-client';
import useAuthStore from '../store/authStore';

console.log(import.meta.env.VITE_SOCKET_URL)

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:8000';

class SocketService {
  socket = null;

  connect() {
    const token = useAuthStore.getState().accessToken;
    console.log('[SocketService] Connect attempt. Token type:', typeof token, 'value:', token ? (token.length > 20 ? token.slice(0, 15) + '...' : token) : token);

    if (
      !token ||
      typeof token !== 'string' ||
      token === 'undefined' ||
      token === 'null' ||
      token.trim() === ''
    ) {
      console.warn('[SocketService] Access token is missing, blank, or invalid. Aborting connection.');
      this.disconnect();
      return null;
    }

    if (!this.socket) {
      this.socket = io(SOCKET_URL, {
        autoConnect: false,
        transports: ['websocket'],
        auth: {
          token: token
        }
      });
    } else {
      this.socket.auth = { token };
    }

    if (!this.socket.connected) {
      this.socket.connect();
    }

    return this.socket;
  }

  disconnect() {
    if (this.socket && this.socket.connected) {
      this.socket.disconnect();
    }
  }

  joinSession(sessionId) {
    if (this.socket) {
      this.socket.emit('join_session', { sessionId });
    }
  }

  leaveSession(sessionId) {
    if (this.socket) {
      this.socket.emit('leave_session', { sessionId });
    }
  }

  sendMessage(payload) {
    if (this.socket) {
      this.socket.emit('send_message', payload);
    }
  }

  sendFileMessage(payload) {
    if (this.socket) {
      this.socket.emit('send_file_message', payload);
    }
  }

  onMessage(callback) {
    if (this.socket) {
      this.socket.on('receive_message', callback);
      this.socket.on('recieve_message', callback);
    }
  }

  offMessage() {
    if (this.socket) {
      this.socket.off('receive_message');
      this.socket.off('recieve_message');
    }
  }

  onJobEnqueued(callback) {
    if (this.socket) {
      this.socket.on('job_enqueued', callback);
    }
  }

  offJobEnqueued() {
    if (this.socket) {
      this.socket.off('job_enqueued');
    }
  }

  onError(callback) {
    if (this.socket) {
      this.socket.on('error', callback);
    }
  }

  offError() {
    if (this.socket) {
      this.socket.off('error');
    }
  }
}

export const socketService = new SocketService();
export default socketService;
