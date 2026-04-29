export const GUEST_MODE_STORAGE_KEY = 'herbveda.guest-mode';

export function shouldPersistChatHistory({ user, isGuest }) {
  return Boolean(user?.uid) && !isGuest;
}

export function getHistoryStorageKey(userId) {
  return `herbveda.chat-history.${userId}`;
}

export function createEmptyChatHistory() {
  return [];
}

export function createMessage({ text, sender }) {
  return {
    id: `${sender}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    text,
    sender,
    createdAt: new Date().toISOString(),
  };
}

export function createChatSession(messages, sessionId) {
  return {
    id: sessionId || `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: messages.find((message) => message.sender === 'user')?.text?.slice(0, 48) || 'Herbal chat',
    updatedAt: new Date().toISOString(),
    messages,
  };
}
