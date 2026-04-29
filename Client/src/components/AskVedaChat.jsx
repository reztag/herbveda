import React, { useEffect, useRef, useState } from 'react';
import { History, Leaf, Plus, SendHorizontal, Sparkles, X } from 'lucide-react';
import { useAuthState } from '../context/AuthContext';
import { fetchJson } from '../lib/api';
import {
  createChatSession,
  createEmptyChatHistory,
  createMessage,
  getHistoryStorageKey,
  shouldPersistChatHistory,
} from '../lib/app-state';

const INTRO_MESSAGE = createMessage({
  text: 'Namaste. AskVeda is here for herb questions, plant rituals, and quick wellness guidance.',
  sender: 'bot',
});

const AskVedaChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, isGuest } = useAuthState();
  const [messages, setMessages] = useState([INTRO_MESSAGE]);
  const [chatHistory, setChatHistory] = useState(createEmptyChatHistory);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const canPersistHistory = shouldPersistChatHistory({ user, isGuest });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!canPersistHistory) {
      setChatHistory(createEmptyChatHistory());
      setActiveSessionId(null);
      setMessages([INTRO_MESSAGE]);
      return;
    }

    try {
      const storedHistory = JSON.parse(localStorage.getItem(getHistoryStorageKey(user.uid)) || '[]');
      if (Array.isArray(storedHistory) && storedHistory.length) {
        setChatHistory(storedHistory);
        setActiveSessionId(storedHistory[0].id);
        setMessages(storedHistory[0].messages || [INTRO_MESSAGE]);
      } else {
        setChatHistory(createEmptyChatHistory());
        setActiveSessionId(null);
        setMessages([INTRO_MESSAGE]);
      }
    } catch (error) {
      console.error('Failed to load chat history:', error);
      setChatHistory(createEmptyChatHistory());
      setActiveSessionId(null);
      setMessages([INTRO_MESSAGE]);
    }
  }, [canPersistHistory, user?.uid]);

  useEffect(() => {
    if (!canPersistHistory || messages.length <= 1) {
      return;
    }

    const session = createChatSession(messages, activeSessionId);
    setChatHistory((previousHistory) => {
      const nextHistory = [session, ...previousHistory.filter((item) => item.id !== session.id)].slice(0, 8);
      localStorage.setItem(getHistoryStorageKey(user.uid), JSON.stringify(nextHistory));
      return nextHistory;
    });

    if (!activeSessionId) {
      setActiveSessionId(session.id);
    }
  }, [activeSessionId, canPersistHistory, messages, user?.uid]);

  const resetConversation = () => {
    setActiveSessionId(null);
    setMessages([INTRO_MESSAGE]);
    setShowHistory(false);
  };

  const openSession = (session) => {
    setMessages(session.messages || [INTRO_MESSAGE]);
    setActiveSessionId(session.id);
    setShowHistory(false);
  };

  const handleSend = async (event) => {
    event.preventDefault();
    if (!input.trim()) return;

    const userMessage = createMessage({ text: input, sender: 'user' });
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const data = await fetchJson('/api/askveda', {
        method: 'POST',
        body: JSON.stringify({ question: userMessage.text }),
      });

      setMessages((prev) => [...prev, createMessage({ text: data.answer, sender: 'bot' })]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        createMessage({
          text: error.message || 'The herbal guide is resting for a moment. Please try again soon.',
          sender: 'bot',
        }),
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen ? (
        <div className="botanical-shell mb-4 flex h-[540px] w-[min(92vw,24rem)] flex-col overflow-hidden rounded-[2rem] border-[rgba(47,122,69,0.18)] bg-[rgba(255,250,243,0.97)]">
          <div className="bg-[linear-gradient(135deg,var(--leaf-deep),var(--leaf))] p-4 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/14">
                  <Leaf size={22} />
                </div>
                <div>
                  <h3 className="botanical-title text-2xl leading-none">AskVeda</h3>
                  <p className="mt-1 text-xs uppercase tracking-[0.18em] text-white/72">Pocket garden guide</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {canPersistHistory ? (
                  <button
                    onClick={() => setShowHistory((value) => !value)}
                    className="rounded-full bg-white/10 p-2 transition hover:bg-white/20"
                    title="Chat history"
                  >
                    <History size={18} />
                  </button>
                ) : null}
                <button
                  onClick={resetConversation}
                  className="rounded-full bg-white/10 p-2 transition hover:bg-white/20"
                  title="New chat"
                >
                  <Plus size={18} />
                </button>
                <button onClick={() => setIsOpen(false)} className="rounded-full bg-white/10 p-2 transition hover:bg-white/20">
                  <X size={18} />
                </button>
              </div>
            </div>
          </div>

          {showHistory && canPersistHistory ? (
            <div className="border-b border-[var(--line)] bg-[rgba(245,251,238,0.92)] p-3">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-[var(--leaf-deep)]/75">Saved chats</p>
                <button onClick={resetConversation} className="text-xs font-bold text-[var(--leaf)] transition hover:text-[var(--leaf-deep)]">
                  New chat
                </button>
              </div>
              <div className="max-h-36 space-y-2 overflow-y-auto pr-1">
                {chatHistory.length ? (
                  chatHistory.map((session) => (
                    <button
                      key={session.id}
                      onClick={() => openSession(session)}
                      className={`w-full rounded-[1.1rem] border px-3 py-2 text-left transition ${
                        session.id === activeSessionId
                          ? 'border-[rgba(47,122,69,0.24)] bg-white text-[var(--leaf-deep)]'
                          : 'border-transparent bg-white/65 text-[var(--muted)] hover:border-[rgba(47,122,69,0.14)] hover:bg-white'
                      }`}
                    >
                      <p className="line-clamp-1 text-sm font-semibold">{session.title}</p>
                      <p className="mt-1 text-[11px] uppercase tracking-[0.12em] opacity-70">
                        {new Date(session.updatedAt).toLocaleString()}
                      </p>
                    </button>
                  ))
                ) : (
                  <p className="text-sm text-[var(--muted)]">Your signed-in chats will appear here.</p>
                )}
              </div>
            </div>
          ) : null}

          <div className="flex-1 overflow-y-auto bg-[linear-gradient(180deg,rgba(231,241,217,0.34),rgba(255,248,238,0.9))] p-4">
            {messages.map((msg, index) => (
              <div key={msg.id || `${msg.sender}-${index}`} className={`mb-4 flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[82%] rounded-[1.4rem] px-4 py-3 text-sm shadow-sm ${
                    msg.sender === 'user'
                      ? 'rounded-br-md bg-[linear-gradient(135deg,var(--leaf),var(--leaf-deep))] text-white'
                      : 'rounded-bl-md border border-[rgba(47,122,69,0.1)] bg-white/96 text-[var(--ink)]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isLoading ? (
              <div className="mb-4 flex justify-start">
                <div className="flex items-center gap-2 rounded-[1.3rem] border border-[rgba(47,122,69,0.1)] bg-white px-4 py-3 text-sm italic text-[var(--muted)]">
                  <Sparkles size={14} className="text-[var(--gold)]" />
                  Meditating on your answer...
                </div>
              </div>
            ) : null}

            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSend} className="flex gap-2 border-t border-[var(--line)] bg-white/84 p-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about a herb, ailment, or ritual..."
              className="botanical-input flex-1 !rounded-full !py-2.5 text-sm"
            />
            <button type="submit" disabled={isLoading} className="botanical-button h-11 w-11 shrink-0 !rounded-full !px-0 !py-0 disabled:opacity-50">
              <SendHorizontal size={16} />
            </button>
          </form>
        </div>
      ) : null}

      {!isOpen ? (
        <button onClick={() => setIsOpen(true)} className="botanical-button rounded-full px-5 py-4">
          <Leaf size={22} />
          <span className="hidden font-bold md:inline">AskVeda</span>
        </button>
      ) : null}
    </div>
  );
};

export default AskVedaChat;
