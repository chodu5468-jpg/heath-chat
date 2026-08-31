import { avatarColor, initials } from '../utils';

export default function Avatar({ username, size = 42, online }) {
  return (
    <span className="avatar" style={{ width: size, height: size }}>
      <span
        className="avatar__circle"
        style={{ background: avatarColor(username), fontSize: size * 0.36 }}
      >
        {initials(username)}
      </span>
      {online !== undefined && (
        <span className={`avatar__dot ${online ? 'avatar__dot--on' : ''}`} />
      )}
    </span>
  );
}
