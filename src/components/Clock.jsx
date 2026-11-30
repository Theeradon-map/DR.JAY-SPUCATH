import { useEffect, useState } from 'react';
import { Clock as Icon } from '@phosphor-icons/react';
import * as E from '../game/engine.js';
import { Th } from './ui.jsx';

export const minutes = (sec) => Math.max(1, Math.round(sec / 60));

export default function Clock({ game, seconds }) {
  const [, tick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const done = game.phase === 'end';
  const now = done ? game.elapsed : seconds.current;
  const left = minutes(E.secondsLeft(game, now));
  return (
    <p className="clock" role="timer" aria-label="Time played">
      <Icon size={20} weight="fill" aria-hidden="true" />
      <b>{E.clock(now)}</b>
      {!done && <span className="caption-5 muted"><span className="en">about {left} min left</span><Th text={`เล่นไปแล้ว ${Math.floor(now / 60)} นาที เหลือราว ${left} นาที`} /></span>}
    </p>
  );
}
