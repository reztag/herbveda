import assert from 'node:assert/strict';
import {
  GUEST_MODE_STORAGE_KEY,
  createEmptyChatHistory,
  createMessage,
  getHistoryStorageKey,
  shouldPersistChatHistory,
} from '../src/lib/app-state.js';

assert.equal(GUEST_MODE_STORAGE_KEY, 'herbveda.guest-mode');
assert.equal(getHistoryStorageKey('user-123'), 'herbveda.chat-history.user-123');
assert.equal(shouldPersistChatHistory({ user: null, isGuest: true }), false);
assert.equal(shouldPersistChatHistory({ user: { uid: 'abc' }, isGuest: false }), true);
assert.deepEqual(createEmptyChatHistory(), []);

const message = createMessage({ text: 'Hello', sender: 'user' });
assert.equal(message.text, 'Hello');
assert.equal(message.sender, 'user');
assert.ok(typeof message.id === 'string');

console.log('app-state tests passed');
