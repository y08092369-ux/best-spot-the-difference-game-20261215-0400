// Screenshot scenes behind ?shot=harbor|festival|garden|win. Each one puts
// the real game into a genuine mid-play state — differences actually found
// through the same state the rules use — so a screenshot is exactly what a
// player sees: two near-identical pictures, green rings on the finds,
// several changes still hiding, and the counter saying how many remain.

function stageMidGame(game, levelIndex, foundIds, elapsed, score, message) {
  game.startLevel(levelIndex);
  const { state } = game;
  for (const id of foundIds) {
    state.found.add(id);
    state.foundAt.set(id, -10); // rings settled, no pop animation mid-frame
  }
  state.elapsed = elapsed;
  state.score = score;
  state.message = message;
  return state;
}

export function stageShot(name, game) {
  const { state } = game;
  state.unlocked = 3;
  state.stars = [3, 2, 0];
  if (name === 'festival') {
    stageMidGame(game, 1, ['firework', 'sign', 'awning'], 96, 320,
      'Found it — the stall awning is blue!  6 remaining.');
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.hintId = 'cat';
    state.hintUntil = Number.POSITIVE_INFINITY;
  } else if (name === 'garden') {
    stageMidGame(game, 2, ['sun', 'apple', 'butterfly', 'birdhouse', 'flowers'], 141, 560,
      'Found it — the middle flowers are yellow!  4 remaining.');
    state.mistakes = 1;
  } else if (name === 'win') {
    game.startLevel(0);
    for (const d of game.level().differences) {
      state.found.add(d.id);
      state.foundAt.set(d.id, -10);
    }
    state.elapsed = 118;
    state.mistakes = 1;
    state.hintsUsed = 0;
    state.hintsLeft = 3;
    state.score = 940;
    state.timeBonus = 182;
    state.lastStars = 3;
    state.stars = [3, 2, 0];
    state.screen = 'win';
    state.message = 'Scene complete!';
  } else {
    // harbor (the cover): four ringed, five still hiding
    stageMidGame(game, 0, ['moon', 'window', 'flag', 'fish'], 74, 430,
      'Found it — the leaping fish is gone!  5 remaining.');
  }
}
