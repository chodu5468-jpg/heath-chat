import { CheckIcon, DoubleCheckIcon } from './icons';
import { formatClock } from '../utils';

export default function MessageBubble({ message, isMine }) {
  return (
    <div className={`bubble-row ${isMine ? 'bubble-row--mine' : ''}`}>
      <div className={`bubble ${isMine ? 'bubble--mine' : 'bubble--theirs'}`}>
        <p>{message.content}</p>
        <span className="bubble__meta">
          {formatClock(message.created_at)}
          {isMine && (message.read_at ? <DoubleCheckIcon /> : <CheckIcon />)}
        </span>
      </div>
    </div>
  );
}
