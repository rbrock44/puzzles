import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DIRECTION, SIDE, SOLVER_STATE } from '../../../objects/game';
import { HighScoreService } from '../../../services/high-score';
import { RackEmUpComponent } from './rack-em-up';
import { solvedCells } from './rack-em-up-logic';

const STORAGE_KEY = 'puzzles-rack-em-up';

describe('RackEmUpComponent', () => {
  let fixture: ComponentFixture<RackEmUpComponent>;
  let game: RackEmUpComponent;

  const open = (saved?: object) => {
    if (saved) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    }
    fixture = TestBed.createComponent(RackEmUpComponent);
    game = fixture.componentInstance;
    fixture.detectChanges();
  };
  const oneShiftAway = { cells: solvedCells(), plngl: 0, plngr: 1, moves: 7, gameId: 'game-1' };

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });
  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
    localStorage.clear();
  });

  it('should deal four balls of each colour with no moves counted', () => {
    open();

    expect([0, 1, 2, 3].map(color => game.cells().filter(cell => cell === color).length)).toEqual([4, 4, 4, 4]);
    expect(game.moves()).toBe(0);
  });

  it('should pick up a saved game and save each move', () => {
    open(oneShiftAway);
    expect(game.moves()).toBe(7);

    game.tilt(SIDE.LEFT);
    fixture.detectChanges();

    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).moves).toBe(8);
  });

  it('should not count a shift the column cannot make', () => {
    open(oneShiftAway);
    game.shiftColumn(SIDE.RIGHT, DIRECTION.DOWN);

    expect(game.plngr()).toBe(1);
    expect(game.moves()).toBe(7);
  });

  it('should count both steps when a wall click moves a column two rows', () => {
    open(oneShiftAway);
    game.shiftToward(SIDE.RIGHT, 0);

    expect(game.plngr()).toBe(-1);
    expect(game.moves()).toBe(9);
  });

  it('should flip for free, and flip back to the same tray', () => {
    open(oneShiftAway);
    game.flip();
    expect([game.plngl(), game.plngr()].map(Math.abs)).toEqual([1, 0]);

    game.flip();
    expect(game.cells()).toEqual(oneShiftAway.cells);
    expect(game.plngr()).toBe(1);
    expect(game.moves()).toBe(7);
  });

  it('should save the score of a solved tray once', async () => {
    open(oneShiftAway);
    const submit = vi.spyOn(TestBed.inject(HighScoreService), 'submitScore').mockResolvedValue([]);

    await game.saveScore('ABC');
    expect(submit).not.toHaveBeenCalled();

    game.shiftColumn(SIDE.RIGHT, DIRECTION.UP);
    await game.saveScore('ABC');
    await game.saveScore('ABC');
    expect(submit).toHaveBeenCalledTimes(1);
    expect(submit).toHaveBeenCalledWith('rack-em-up', 8, 'Solved', 'ABC', 'game-1');
  });

  it('should solve the tray after confirming, and not allow a score for it', async () => {
    open(oneShiftAway);
    const submit = vi.spyOn(TestBed.inject(HighScoreService), 'submitScore').mockResolvedValue([]);

    game.autoSolve();
    expect(game.showSolveConfirm()).toBe(true);
    game.confirmAutoSolve();
    vi.runAllTimers();

    expect(game.isSolved()).toBe(true);
    expect(game.solverState()).toBe(SOLVER_STATE.DONE);
    await game.saveScore('ABC');
    expect(submit).not.toHaveBeenCalled();
  });

  it('should start over with a new game', () => {
    open(oneShiftAway);
    game.newGame();

    expect(game.moves()).toBe(0);
    expect(game.gameId()).not.toBe('game-1');
  });
});
