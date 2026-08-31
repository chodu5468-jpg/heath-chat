import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../api';
import { getSocket } from '../socket';
import Sidebar from '../components/Sidebar';
import ConversationView from '../components/ConversationView';
import ThemeControls from '../components/ThemeControls';
import '../styles/chat.css';

export default function Chat() {
  const { token, user, logout } = useAuth();
  const { customBg } = useTheme();

  const [contacts, setContacts] = useState([]);
  const [activeContact, setActiveContact] = useState(null);
  const [messagesByUser, setMessagesByUser] = useState({});
  const [onlineIds, setOnlineIds] = useState(new Set());
  const [typingFrom, setTypingFrom] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [mobileView, setMobileView] = useState('list');

  const typingClearRef = useRef(null);
  const lastTypingEmitRef = useRef(0);
  const activeContactRef = useRef(null);
  activeContactRef.current = activeContact;

  const socket = useMemo(() => (token ? getSocket(token) : null), [token]);

  const refreshContacts = useCallback(() => {
    if (!token) return;
    api.getContacts(token).then(({ contacts: list }) => setContacts(list)).catch(() => {});
  }, [token]);

  useEffect(() => {
    refreshContacts();
  }, [refreshContacts]);

  useEffect(() => {
    if (!socket) return;

    function otherPartyId(message) {
      return message.sender_id === user.id ? message.receiver_id : message.sender_id;
    }

    function handleNewMessage(message) {
      const otherId = otherPartyId(message);

      setMessagesByUser((prev) => {
        const existing = prev[otherId] || [];
        if (existing.some((m) => m.id === message.id)) return prev;
        return { ...prev, [otherId]: [...existing, message] };
      });

      setContacts((prev) => {
        const next = prev.map((c) =>
          c.id === otherId
            ? {
                ...c,
                last_message: message.content,
                last_message_at: message.created_at,
                last_message_sender_id: message.sender_id,
                unread_count:
                  message.receiver_id === user.id && activeContactRef.current?.id !== otherId
                    ? (c.unread_count || 0) + 1
                    : c.unread_count
              }
            : c
        );
        return [...next].sort((a, b) => {
          const at = a.last_message_at ? new Date(a.last_message_at).getTime() : 0;
          const bt = b.last_message_at ? new Date(b.last_message_at).getTime() : 0;
          return bt - at;
        });
      });

      // If this message is from the thread we're currently looking at,
      // tell the server it's been seen so the sender's checkmarks update.
      if (message.sender_id === activeContactRef.current?.id) {
        api.getThread(token, activeContactRef.current.id).catch(() => {});
      }
    }

    function handlePresence({ userId, online }) {
      setOnlineIds((prev) => {
        const next = new Set(prev);
        if (online) next.add(userId);
        else next.delete(userId);
        return next;
      });
    }

    function handleOnlineList({ userIds }) {
      setOnlineIds(new Set(userIds));
    }

    function handleTyping({ userId }) {
      if (activeContactRef.current?.id !== userId) return;
      setTypingFrom(userId);
      clearTimeout(typingClearRef.current);
      typingClearRef.current = setTimeout(() => setTypingFrom(null), 2500);
    }

    function handleMessagesRead({ by }) {
      setMessagesByUser((prev) => {
        const thread = prev[by];
        if (!thread) return prev;
        return {
          ...prev,
          [by]: thread.map((m) => (m.sender_id === user.id && !m.read_at ? { ...m, read_at: new Date().toISOString() } : m))
        };
      });
    }

    socket.on('new_message', handleNewMessage);
    socket.on('presence', handlePresence);
    socket.on('online_list', handleOnlineList);
    socket.on('typing', handleTyping);
    socket.on('messages_read', handleMessagesRead);

    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('presence', handlePresence);
      socket.off('online_list', handleOnlineList);
      socket.off('typing', handleTyping);
      socket.off('messages_read', handleMessagesRead);
    };
  }, [socket, token, user.id]);

  async function selectContact(contact) {
    setActiveContact(contact);
    setMobileView('thread');
    setContacts((prev) => prev.map((c) => (c.id === contact.id ? { ...c, unread_count: 0 } : c)));

    try {
      const { messages } = await api.getThread(token, contact.id);
      setMessagesByUser((prev) => ({ ...prev, [contact.id]: messages }));
    } catch {
      // leave whatever's cached (possibly nothing); the composer still works
    }
  }

  function handleSend(text) {
    if (!activeContact) return;
    socket.emit('send_message', { receiverId: activeContact.id, content: text }, (ack) => {
      if (ack && ack.error) {
        // eslint-disable-next-line no-alert
        alert(ack.error);
      }
    });
  }

  function handleTypingEmit() {
    if (!activeContact) return;
    const now = Date.now();
    if (now - lastTypingEmitRef.current < 1200) return;
    lastTypingEmitRef.current = now;
    socket.emit('typing', { receiverId: activeContact.id });
  }

  const activeMessages = activeContact ? messagesByUser[activeContact.id] || [] : [];

  return (
    <div
      className="chat-shell"
      style={
        customBg
          ? {
              background: customBg.startsWith('http')
                ? `url(${customBg}) center / cover no-repeat`
                : customBg
            }
          : undefined
      }
    >
      <Sidebar
        className={mobileView === 'thread' ? 'sidebar--hidden-mobile' : ''}
        contacts={contacts}
        activeId={activeContact?.id}
        onSelect={selectContact}
        onlineIds={onlineIds}
        currentUser={user}
        onOpenSettings={() => setShowSettings(true)}
        onLogout={logout}
      />

      <main className={`chat-main ${mobileView === 'list' ? 'chat-main--hidden-mobile' : ''}`}>
        <ConversationView
          contact={activeContact}
          messages={activeMessages}
          currentUser={user}
          isOnline={activeContact ? onlineIds.has(activeContact.id) : false}
          isTyping={typingFrom === activeContact?.id}
          onSend={handleSend}
          onTyping={handleTypingEmit}
          onBack={() => setMobileView('list')}
        />
      </main>

      {showSettings && <ThemeControls onClose={() => setShowSettings(false)} />}
    </div>
  );
}
