import { DIRECTION, SIDE } from '../../../objects/game';
import { COLS, Cell, ROWS, applyTilt, canShiftState, idx, isSolvedState, solvedCells } from './rack-em-up-logic';
import { solveRackEmUp } from './rack-em-up-solver';

interface Tray {
  cells: Cell[];
  plngl: number;
  plngr: number;
}

const solvedTray = (): Tray => ({ cells: solvedCells(), plngl: 0, plngr: 0 });

/** Plays moves by name: L and R tilt; Ul, Dl, Ur and Dr shift an edge column. */
const play = (tray: Tray, moves: string): Tray =>
  moves.split(' ').reduce(({ cells, plngl, plngr }, move) => {
    if (move === 'L' || move === 'R') {
      return { cells: applyTilt(cells, plngl, plngr, move === 'L' ? SIDE.LEFT : SIDE.RIGHT), plngl, plngr };
    }
    const delta = move[0] === 'U' ? -1 : 1;
    return move[1] === 'l' ? { cells, plngl: plngl + delta, plngr } : { cells, plngl, plngr: plngr + delta };
  }, tray);

const rows = (cells: Cell[]): string[] =>
  Array.from({ length: ROWS }, (_, row) => cells.slice(idx(row, 0), idx(row + 1, 0)).map(cell => cell ?? '.').join(''));

const ballCounts = (cells: Cell[]): number[] => Array.from({ length: ROWS }, (_, color) => cells.filter(cell => cell === color).length);

describe('Rack Em Up rules', () => {
  it('should start solved with one colour per row and the gaps on the right', () => {
    expect(rows(solvedCells())).toEqual(['0000.', '1111.', '2222.', '3333.']);
    expect(isSolvedState(solvedCells(), 0, 0)).toBe(true);
  });

  it('should slide each row toward the tilted side', () => {
    const right = applyTilt(solvedCells(), 0, 0, SIDE.RIGHT);

    expect(rows(right)).toEqual(['.0000', '.1111', '.2222', '.3333']);
    expect(rows(applyTilt(right, 0, 0, SIDE.LEFT))).toEqual(rows(solvedCells()));
  });

  it('should do nothing when tilting toward the side the balls already sit on', () => {
    expect(applyTilt(solvedCells(), 0, 0, SIDE.LEFT)).toEqual(solvedCells());
  });

  it('should carry balls into the neighbouring row when an edge column is shifted', () => {
    const { cells } = play(solvedTray(), 'R Ur L Dr');

    expect(rows(cells)).not.toEqual(rows(solvedCells()));
    expect(isSolvedState(cells, 0, 0)).toBe(false);
  });

  it('should never add or lose a ball', () => {
    const { cells } = play(solvedTray(), 'R Ur L Dl R Dr Dr L Ul Ul R L');

    expect(cells).toHaveLength(ROWS * COLS);
    expect(ballCounts(cells)).toEqual([4, 4, 4, 4]);
  });

  it('should leave the tray it was given unchanged', () => {
    const cells = solvedCells();
    applyTilt(cells, 0, 0, SIDE.RIGHT);

    expect(cells).toEqual(solvedCells());
  });

  it('should limit an edge column to one step either side of centre', () => {
    expect([-1, 0, 1].map(plng => canShiftState(plng, DIRECTION.UP))).toEqual([false, true, true]);
    expect([-1, 0, 1].map(plng => canShiftState(plng, DIRECTION.DOWN))).toEqual([true, true, false]);
  });

  it('should only count as solved with both edge columns centred', () => {
    expect(isSolvedState(solvedCells(), 1, 0)).toBe(false);
    expect(isSolvedState(solvedCells(), 0, -1)).toBe(false);
  });

  it('should not count a mixed row as solved', () => {
    const cells = solvedCells();
    cells[idx(0, 0)] = 1;
    cells[idx(1, 0)] = 0;

    expect(isSolvedState(cells, 0, 0)).toBe(false);
  });
});

describe('Rack Em Up solver', () => {
  it('should have nothing to do on a solved tray', () => {
    expect(solveRackEmUp(solvedCells(), 0, 0)).toEqual([]);
  });

  ['Ur', 'R Ur L Dr', 'R Ur L Dl R Dr L'].forEach(scramble => {
    it(`should return legal moves that solve a tray scrambled by ${scramble}`, () => {
      const start = play(solvedTray(), scramble);
      const moves = solveRackEmUp(start.cells, start.plngl, start.plngr);

      expect(moves).not.toBeNull();
      const end = moves!.reduce((tray, move) => {
        if (move.kind === 'tilt') {
          return play(tray, move.direction === SIDE.LEFT ? 'L' : 'R');
        }
        expect(canShiftState(move.side === SIDE.LEFT ? tray.plngl : tray.plngr, move.direction)).toBe(true);
        return play(tray, (move.direction === DIRECTION.UP ? 'U' : 'D') + (move.side === SIDE.LEFT ? 'l' : 'r'));
      }, start);
      expect(isSolvedState(end.cells, end.plngl, end.plngr)).toBe(true);
    });
  });
});
