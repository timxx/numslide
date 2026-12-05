import type { Board, Size } from '../../core/types';
import './../styles/mini-board.css';

interface MiniBoardProps {
  board: Board;
  size: Size;
}

export function MiniBoard({ board, size }: MiniBoardProps) {
  return (
    <div className={`mini-board mini-${size}`} aria-hidden="true">
      {board.map((value, index) => (
        <span key={index} className={value === 0 ? 'mini-cell blank' : 'mini-cell'}>
          {value === 0 ? '' : value}
        </span>
      ))}
    </div>
  );
}

export default MiniBoard;
