import { useMemo, useState } from 'react';
import Avatar from './Avatar';
import { HearthMark } from './Logo';
import { SearchIcon, PaletteIcon, LogoutIcon } from './icons';
import { formatClock } from '../utils';

export default function Sidebar({
  contacts,
  activeId,
  onSelect,
  onlineIds,
  currentUser,
  onOpenSettings,
  onLogout,
  className = ''
}) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (!query.trim()) return contacts;
    const q = query.trim().toLowerCase();
    return contacts.filter((c) => c.username.toLowerCase().includes(q));
  }, [contacts, query]);

  return (
    <aside className={`sidebar ${className}`}>
      <div className="sidebar__header">
        <div className="sidebar__brand">
          <HearthMark size={20} />
          <span>Hearth</span>
        </div>
      </div>

      <div className="sidebar__search">
        <SearchIcon />
        <input
          type="text"
          placeholder="Find a friend"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <ul className="contact-list">
        {filtered.length === 0 && <li className="contact-list__empty">No one matches "{query}".</li>}
        {filtered.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              className={`contact-row ${activeId === c.id ? 'contact-row--active' : ''}`}
              onClick={() => onSelect(c)}
            >
              <Avatar username={c.username} online={onlineIds.has(c.id)} />
              <span className="contact-row__body">
                <span className="contact-row__top">
                  <span className="contact-row__name">{c.username}</span>
                  {c.last_message_at && (
                    <span className="contact-row__time">{formatClock(c.last_message_at)}</span>
                  )}
                </span>
                <span className="contact-row__preview">
                  {c.last_message
                    ? `${c.last_message_sender_id === currentUser.id ? 'You: ' : ''}${c.last_message}`
                    : 'Say hello'}
                </span>
              </span>
              {c.unread_count > 0 && <span className="contact-row__badge">{c.unread_count}</span>}
            </button>
          </li>
        ))}
      </ul>

      <div className="sidebar__footer">
        <div className="sidebar__me">
          <Avatar username={currentUser.username} size={34} />
          <span>{currentUser.username}</span>
        </div>
        <div className="sidebar__actions">
          <button type="button" className="icon-btn" onClick={onOpenSettings} aria-label="Appearance settings">
            <PaletteIcon />
          </button>
          <button type="button" className="icon-btn" onClick={onLogout} aria-label="Log out">
            <LogoutIcon />
          </button>
        </div>
      </div>
    </aside>
  );
}
