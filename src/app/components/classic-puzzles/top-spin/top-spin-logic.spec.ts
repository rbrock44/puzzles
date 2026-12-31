import { SIDE } from '../../../objects/game';
import {
  Cell,
  TRACK_LENGTH,
  closestT,
  isSolvedState,
  rotate,
  slotPosition,
  solvedCells,
  solvedDirection,
  spinTurntable,
  trackPerimeter,
  trackStep,
} from './top-spin-logic';
import { solveTopSpin } from './top-spin-solver';

/** Plays a string of moves: L and R rotate, S spins the turntable. */
const play = (cells: Cell[], moves: string): Cell[] =>
  [...moves].reduce((board, move) => move === 'S' ? spinTurntable(board) : rotate(board, move === 'L' ? SIDE.LEFT : SIDE.RIGHT), cells);

describe('Top Spin rules', () => {
  it('should start solved with 1 to 20 in order', () => {
    expect(solvedCells()).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(solvedDirection(solvedCells())).toBe('ascending');
  });

  it('should carry the end piece around the ring when rotating', () => {
    expect(rotate(solvedCells(), SIDE.LEFT)).toEqual([...solvedCells().slice(1), 1]);
    expect(rotate(solvedCells(), SIDE.RIGHT)).toEqual([20, ...solvedCells().slice(0, -1)]);
  });

  it('should reverse only the four pieces in the turntable', () => {
    expect(spinTurntable(solvedCells())).toEqual([4, 3, 2, 1, ...solvedCells().slice(4)]);
  });

  it('should undo a rotation with the opposite one, and a spin with another spin', () => {
    const board = play(solvedCells(), 'SLLSR');

    expect(play(board, 'LR')).toEqual(board);
    expect(play(board, 'SS')).toEqual(board);
  });

  it('should leave the board it was given unchanged', () => {
    const board = solvedCells();
    play(board, 'LRS');
    rotate(board, SIDE.LEFT);
    spinTurntable(board);

    expect(board).toEqual(solvedCells());
  });

  it('should count as solved from any starting slot, in either direction', () => {
    expect(solvedDirection(play(solvedCells(), 'LLLLLLL'))).toBe('ascending');
    expect(solvedDirection(play([...solvedCells()].reverse(), 'RRR'))).toBe('descending');
  });

  it('should not count as solved with pieces out of order', () => {
    expect(isSolvedState(spinTurntable(solvedCells()))).toBe(false);
    expect(isSolvedState([2, 1, ...solvedCells().slice(2)])).toBe(false);
  });
});

describe('Top Spin track', () => {
  it('should map every slot to a point and back to the same place', () => {
    const start = closestT(slotPosition(0));

    for (let slot = 0; slot < TRACK_LENGTH; slot++) {
      const travelled = (closestT(slotPosition(slot)) - start + trackPerimeter()) % trackPerimeter();
      expect(travelled).toBeCloseTo(slot * trackStep(), 6);
    }
  });

  it('should wrap around after a full lap', () => {
    const { x, y } = slotPosition(TRACK_LENGTH + 3);

    expect(x).toBeCloseTo(slotPosition(3).x, 6);
    expect(y).toBeCloseTo(slotPosition(3).y, 6);
  });
});

describe('Top Spin solver', () => {
  it('should have nothing to do on a solved board', () => {
    expect(solveTopSpin(solvedCells())).toEqual([]);
  });

  ['S', 'SLLS', 'SLSRRSLLLS'].forEach(scramble => {
    it(`should return moves that solve a board scrambled by ${scramble}`, () => {
      const board = play(solvedCells(), scramble);
      const moves = solveTopSpin(board);

      expect(moves).not.toBeNull();
      const solved = moves!.reduce((cells, move) => move.kind === 'spin' ? spinTurntable(cells) : rotate(cells, move.direction), board);
      expect(isSolvedState(solved)).toBe(true);
    });
  });
});
