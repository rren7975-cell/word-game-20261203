// The screenshot scenes behind ?shot=howto|play|merge|end. Each one plays the real
// rules forward from a fresh round for a fixed amount of time, steered by a simple
// autopilot that always fuses the first valid pair it can see, so the frame is what
// a short game really looks like and the same seed always gives the same frame.
import { STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, clickTile, startRound, step } from './state.js';
import { validFusions } from './words.js';

/** Play the autopilot for `seconds` of game time, fusing about once per `paceSeconds`. */
function autopilotPlay(state, seconds, paceSeconds = 3) {
  const steps = Math.round(seconds / STEP);
  const paceSteps = Math.max(1, Math.round(paceSeconds / STEP));
  for (let i = 0; i < steps; i += 1) {
    if (state.screen !== SCREEN_PLAY || state.over) break;
    if (i % paceSteps === 0) {
      const fusions = validFusions(state.tray);
      if (fusions.length > 0) {
        clickTile(state, fusions[0][0]);
        clickTile(state, fusions[0][1]);
      }
    }
    step(state, STEP);
  }
}

/**
 * Set `state` to the named scene (howto, play, merge or end; any other name is
 * howto) and return the screen to draw. The play scene stops mid-round with words
 * already fused; the merge scene stops on the frame right after a fusion, while
 * the green banner is still up; the end scene plays a whole round out.
 */
export function stageShot(name, state) {
  if (name === 'play') {
    startRound(state);
    autopilotPlay(state, 34);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'merge') {
    startRound(state);
    // Play until the fourth fusion lands, then stop on its feedback frame.
    let fused = 0;
    let sinceFusion = 0;
    for (let i = 0; i < 60 / STEP; i += 1) {
      if (state.screen !== SCREEN_PLAY || state.over) break;
      const before = state.found.length;
      if (sinceFusion >= Math.round(3 / STEP)) {
        const fusions = validFusions(state.tray);
        if (fusions.length > 0) {
          clickTile(state, fusions[0][0]);
          clickTile(state, fusions[0][1]);
          if (state.found.length > before) {
            fused += 1;
            sinceFusion = 0;
            if (fused >= 4) break;
          }
        }
      }
      sinceFusion += 1;
      step(state, STEP);
    }
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    startRound(state);
    autopilotPlay(state, 95);
    return { screen: SCREEN_OVER };
  }
  return { screen: SCREEN_TITLE };
}
