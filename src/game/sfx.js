import tap from '../sounds/tap-light.wav';
import arrive from '../sounds/pop-bubble.wav';
import good from '../sounds/success-warm-chime.wav';
import bad from '../sounds/error-soft-thud.wav';
import coin from '../sounds/coin-collect.wav';
import coins from '../sounds/coin-double.wav';
import streak from '../sounds/xp-up.wav';
import gift from '../sounds/confirm-unlock.wav';
import star from '../sounds/achievement.wav';
import done from '../sounds/level-up.wav';

const FILES = { tap, arrive, good, bad, coin, coins, streak, gift, star, done };
const VOLUME = { tap: 0.25, arrive: 0.3, good: 0.4, bad: 0.4, coin: 0.35, coins: 0.4, streak: 0.4, gift: 0.45, star: 0.5, done: 0.5 };
let on = true;
export const setSound = (v) => { on = v; };
export function sfx(name) {
  if (!on) return;
  const a = new Audio(FILES[name]);
  a.volume = VOLUME[name];
  // Browsers block sound until the player has clicked something.
  a.play().catch(() => {});
}
