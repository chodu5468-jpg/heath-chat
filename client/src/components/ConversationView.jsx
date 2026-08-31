import { useEffect, useMemo, useRef, useState } from 'react';
import Avatar from './Avatar';
import MessageBubble from './MessageBubble';
import { BackIcon, SendIcon } from './icons';
import { formatDayLabel } from '../utils';

export default function ConversationView({ contact, messages, currentUser, isOnline, isTyping, onSend, onBack, onTyping }) {
  const [draft, setDraft] = useState('');
  const listRef = useRef(null);
  const typingTimeout = useRef(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, isTyping]);

  const groups = useMemo(() => {
    const byDay = [];
    let currentDay = null;
    for (const m of messages) {
      const label = formatDayLabel(m.created_at);
      if (label !== currentDay) {
        byDay.push({ label, items: [] });
        currentDay = label;
      }
      byDay[byDay.length - 1].items.push(m);
    }
    return byDay;
  }, [messages]);

  function handleChange(e) {
    setDraft(e.target.value);
    onTyping();
  }

  function handleSubmit(e) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onSend(text);
    setDraft('');
  }

  if (!contact) {
    return (
      <div className="conversation conversation--empty">
        <p>Pick someone from the list to start chatting.</p>
      </div>
    );
  }

  return (
    <div className="conversation">
      <header className="conversation__header">
        <button type="button" className="icon-btn conversation__back" onClick={onBack} aria-label="Back to contacts">
          <BackIcon />
        </button>
        <Avatar username={contact.username} size={38} online={isOnline} />
        <div>
          <p className="conversation__name">{contact.username}</p>
          <p className="conversation__status">
            {isTyping ? 'typing…' : isOnline ? 'online' : 'offline'}
          </p>
        </div>
      </header>

      <div className="conversation__list" ref={listRef}>
        {groups.length === 0 && (
          <p className="conversation__hint">This is the start of your conversation with {contact.username}.</p>
        )}
        {groups.map((group) => (
          <div key={group.label}>
            <div className="day-divider">
              <span>{group.label}</span>
            </div>
            {group.items.map((m) => (
              <MessageBubble key={m.id} message={m} isMine={m.sender_id === currentUser.id} />
            ))}
          </div>
        ))}
      </div>

      <form className="composer" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder={`Message ${contact.username}`}
          value={draft}
          onChange={handleChange}
          autoComplete="off"
        />
        <button type="submit" className="icon-btn icon-btn--accent" aria-label="Send message" disabled={!draft.trim()}>
          <SendIcon />
        </button>
      </form>
    </div>
  );
}
