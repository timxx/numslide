import { useRef } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { Board as BoardModel, Direction, Size } from '../../core/types';
import './../styles/board.css';

interface GameBoardProps {
  board: BoardModel;
  size: Size;
  disabled?: boolean;
  hint?: number | null;
  onTileClick?: (index: number) => void;
  onDirection?: (direction: Direction) => void;
}

const SWIPE_THRESHOLD = 22;

function cellExpression(size: number): string {
  return `calc((100% - 2 * var(--pad) - ${size - 1} * var(--gap)) / ${size})`;
}

export function GameBoard({
  board,
  size,
  disabled = false,
  hint = null,
  onTileClick,
  onDirection,
}: GameBoardProps) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const lastSwipeAt = useRef(0);
  const cell = cellExpression(size);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    start.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const origin = start.current;
    start.current = null;
    if (!origin || disabled || !onDirection) return;

    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    if (Math.abs(dx) < SWIPE_THRESHOLD && Math.abs(dy) < SWIPE_THRESHOLD) return;

    lastSwipeAt.current = Date.now();
    if (Math.abs(dx) > Math.abs(dy)) {
      onDirection(dx > 0 ? 'right' : 'left');
    } else {
      onDirection(dy > 0 ? 'down' : 'up');
    }
  };

  const handleTileClick = (index: number) => {
    if (Date.now() - lastSwipeAt.current < 300) return;
    onTileClick?.(index);
  };

  return (
    <div
      className={`board board-${size}${disabled ? ' is-disabled' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        start.current = null;
      }}
    >
      {board.map((value, index) => {
        if (value === 0) return null;
        const row = Math.floor(index / size);
        const col = index % size;

        return (
          <button
            key={value}
            type="button"
            className={`tile${hint === index ? ' is-hint' : ''}`}
            style={{
              width: cell,
              height: cell,
              left: `calc(var(--pad) + ${col} * (${cell} + var(--gap)))`,
              top: `calc(var(--pad) + ${row} * (${cell} + var(--gap)))`,
            }}
            aria-label={`数字 ${value}`}
            disabled={disabled}
            onClick={() => handleTileClick(index)}
          >
            {value}
          </button>
        );
      })}
    </div>
  );
}

export default GameBoard;
