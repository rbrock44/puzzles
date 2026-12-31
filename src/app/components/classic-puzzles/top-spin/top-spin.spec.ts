import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SIDE, SOLVER_STATE } from '../../../objects/game';
import { HighScoreService } from '../../../services/high-score';
import { TopSpinComponent } from './top-spin';
import { rotate, solvedCells, spinTurntable } from './top-spin-logic';

const STORAGE_KEY = 'puzzles-top-spin';

describe('TopSpinComponent', () => {
  let fixture: ComponentFixture<TopSpinComponent>;
  let game: TopSpinComponent;

  const open = (saved?: object) => {
    if (saved) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    }
    fixture = TestBed.createComponent(TopSpinComponent);
    game = fixture.componentInstance;
    fixture.detectChanges();
  };
  const oneSpinAway = { cells: spinTurntable(solvedCells()), moves: 4, turntableSpinCount: 1, pieceHalfTurns: [], gameId: 'game-1' };

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });
  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
    localStorage.clear();
  });

  it('should deal all 20 pieces with no moves counted', () => {
    open();

    expect([...game.cells()].sort((a, b) => a - b)).toEqual(solvedCells());
    expect(game.moves()).toBe(0);
  });

  it('should pick up a saved game and save each move', () => {
    open(oneSpinAway);
    expect(game.moves()).toBe(4);

    game.rotate(SIDE.LEFT);
    fixture.detectChanges();

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(stored.moves).toBe(5);
    expect(stored.cells).toEqual(rotate(oneSpinAway.cells, SIDE.LEFT));
  });

  it('should ignore moves while the turntable is still turning', () => {
    open(oneSpinAway);
    game.spin();
    game.rotate(SIDE.LEFT);
    expect(game.moves()).toBe(5);

    vi.advanceTimersByTime(400);
    game.rotate(SIDE.LEFT);
    expect(game.moves()).toBe(6);
  });

  it('should name the finish and save the score once', async () => {
    open(oneSpinAway);
    const submit = vi.spyOn(TestBed.inject(HighScoreService), 'submitScore').mockResolvedValue([]);

    game.spin();
    expect(game.solvedMode()).toBe('Unscramble');
    await game.saveScore('ABC');
    await game.saveScore('ABC');

    expect(submit).toHaveBeenCalledTimes(1);
    expect(submit).toHaveBeenCalledWith('top-spin', 5, 'Unscramble', 'ABC', 'game-1');
  });

  it('should solve the board after confirming, and not allow a score for it', async () => {
    open(oneSpinAway);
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
    open(oneSpinAway);
    game.newGame();

    expect(game.moves()).toBe(0);
    expect(game.gameId()).not.toBe('game-1');
    expect(game.solverState()).toBe(SOLVER_STATE.IDLE);
  });
});
