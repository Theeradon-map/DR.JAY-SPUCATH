import { useContext, useEffect, useRef, useState } from 'react';
import * as E from '../game/engine.js';
import { ITEMS, REQUESTS } from '../data/rush.js';
import { Px } from './Px.jsx';
import { sfx } from '../game/sfx.js';
import { Person } from './Person.jsx';
import { Bi, Lang, Th, baht } from './ui.jsx';

const LENGTH = 35;
const TICK = 100;
const FACES = ['Ana Ruiz', 'Ben Ito', 'Cara Obi', 'Dan Voss', 'Elif Kaya', 'Femi Ade', 'Gita Rao', 'Hugo Lind', 'Iris Wolf', 'Jun Seo'];

function fresh(crowd) {
  return { left: LENGTH, slots: [null, null, null], wait: [0, 600, 1500], served: 0, missed: [], money: 0, combo: 0, best: 0, n: 0, crowd, flash: null };
}
// Moves the rush forward by one tick. Two waiting guests never need the same item.
function step(st, relaxed, deck) {
  const n = { ...st, slots: [...st.slots], wait: [...st.wait], missed: st.missed, left: Math.max(0, st.left - TICK / 1000) };
  n.slots.forEach((g, i) => {
    if (g) {
      const patience = g.patience - TICK / 1000;
      if (patience <= 0) {
        n.missed = [...n.missed, g.req];
        n.combo = 0;
        n.slots[i] = null;
        n.wait[i] = 500;
      } else n.slots[i] = { ...g, patience };
    } else {
      n.wait[i] -= TICK;
      if (n.wait[i] <= 0 && n.left > 2) {
        const busy = n.slots.filter(Boolean).map((x) => x.req[0]);
        let k = 0;
        while (busy.includes(deck[(n.n + k) % deck.length][0]) && k < deck.length) k++;
        const req = deck[(n.n + k) % deck.length];
        const full = Math.max(6, 10 - n.served * 0.25) * (relaxed ? 2 : 1);
        n.slots[i] = { id: n.n, req, patience: full, full, face: FACES[(n.n * 3 + i) % FACES.length] };
        n.n += k + 1;
      }
    }
  });
  return n;
}

export default function Rush({ game, update }) {
  const { relaxed, thai } = useContext(Lang);
  const crowd = E.priceOf(game).crowd;
  const [stage, setStage] = useState('intro');
  const [st, setSt] = useState(() => fresh(crowd));
  const deck = useRef(E.shuffle(REQUESTS, `${game.seed}rush${game.day}`));
  useEffect(() => {
    if (stage !== 'play') return undefined;
    const id = setInterval(() => { if (!document.hidden) setSt((x) => step(x, relaxed, deck.current)); }, TICK);
    return () => clearInterval(id);
  }, [stage, relaxed]);
  useEffect(() => {
    if (stage === 'play' && st.left <= 0) {
      setStage('done');
      sfx('done');
    }
  }, [stage, st.left]);

  const tap = (item) => {
    const hit = st.slots.findIndex((g) => g && g.req[0] === item);
    if (hit < 0) {
      sfx('bad');
      setSt({ ...st, combo: 0, flash: { item, ok: false, t: Date.now() } });
      return;
    }
    const combo = st.combo + 1;
    sfx(combo % 5 === 0 ? 'coins' : 'coin');
    const gain = Math.round((20 + 4 * Math.min(combo, 10)) * (st.crowd > 1 ? 1.15 : 1));
    const slots = [...st.slots];
    const wait = [...st.wait];
    slots[hit] = null;
    wait[hit] = 500 / st.crowd;
    setSt({ ...st, slots, wait, combo, best: Math.max(st.best, combo), served: st.served + 1, money: st.money + gain, flash: { item, ok: true, gain, t: Date.now() } });
  };
  useEffect(() => {
    if (stage !== 'play') return undefined;
    const key = (e) => {
      const i = Number(e.key) - 1;
      if (ITEMS[i] && !e.repeat) tap(ITEMS[i].id);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  const missed = [...new Map(st.missed.map((m) => [m[1], m])).values()];
  if (stage === 'intro') return (
    <div className="panel playcard rush-intro">
      <header>
        <h1 className="chapter">Rush hour. <span className="turn">Think fast.</span><Th text="ชั่วโมงเร่งด่วน" /></h1>
        <p className="title-2">Guests crowd the desk for {LENGTH} seconds. Read each request and tap what they need. Every correct tap builds your combo.<Th text={`แขกรุมหน้าเคาน์เตอร์ ${LENGTH} วินาที อ่านว่าแขกต้องการอะไรแล้วแตะของให้ถูก ถูกติดกันยิ่งได้เงินมาก`} /></p>
      </header>
      <ul className="item-key">{ITEMS.map(({ id, en, th }, i) => { return <li key={id}><Px name={id} size={36} /><span><b>{en}</b><Th text={th} /></span><kbd>{i + 1}</kbd></li>; })}</ul>
      <footer className="cta">
        <button type="button" className="btn text" onClick={() => update(E.finishRush(game, { skipped: true }))}><Bi>Skip today</Bi></button>
        <button type="button" className="btn amber-btn" onClick={() => { sfx('streak'); setStage('play'); }}><Bi>Start the rush</Bi></button>
      </footer>
    </div>
  );
  if (stage === 'done') return (
    <div className="panel playcard">
      <header>
        <h1 className="chapter">Time is up. <span className="turn">{st.served} guests served.</span></h1>
        <p className="title-2">You earned {baht(Math.min(E.RUSH_CAP, st.money))}. Best combo: {st.best}.<Th text={`ได้ ${baht(Math.min(E.RUSH_CAP, st.money))} คอมโบสูงสุด ${st.best}`} /></p>
      </header>
      {missed.length > 0 && <section><h2 className="heading-6"><Bi>Words you missed</Bi></h2>
        <ul className="missed">{missed.map(([id, en, th]) => { const it = ITEMS.find((x) => x.id === id); return <li key={en}><span>{en}<Th text={th} /></span><b>{it.en}<Th text={it.th} /></b></li>; })}</ul></section>}
      <footer className="cta"><button type="button" className="btn primary" onClick={() => update(E.finishRush(game, { served: st.served, money: st.money, missed: st.missed.length, best: st.best }))}><Bi>Finish the day</Bi></button></footer>
    </div>
  );
  return (
    <div className="panel playcard rush">
      <h1 className="sr">Rush hour</h1>
      <div className="rush-top">
        <p className="heading-5">{Math.ceil(st.left)}s</p>
        <div className="patience inline-bar" role="img" aria-label="Time left"><span style={{ transform: `scaleX(${st.left / LENGTH})` }} className={st.left < 8 ? 'low' : ''} /></div>
        <p className="heading-6" key={st.combo}>{st.combo > 1 ? <span className="combo">Combo x{st.combo}</span> : baht(st.money)}</p>
      </div>
      <ul className="queue">
        {st.slots.map((g, i) => (
          <li key={g ? `g${g.id}` : `e${i}`} className={g ? 'in' : 'empty'}>
            {g && <>
              <p className="say title-3">{g.req[1]}</p>
              <Person name={g.face} mood={g.patience / g.full < 0.35 ? 'impatient' : 'idle'} />
              <div className="patience"><span style={{ transform: `scaleX(${g.patience / g.full})` }} className={g.patience / g.full < 0.35 ? 'low' : ''} /></div>
            </>}
          </li>
        ))}
      </ul>
      <div className="items">
        {ITEMS.map(({ id, en, th }, i) => {
          const f = st.flash?.item === id ? st.flash : null;
          return (
            <button type="button" key={id} className={f ? (f.ok ? 'yes' : 'no') : ''} onClick={() => tap(id)} data-item={id}>
              <Px name={id} size={48} /><span>{en}{thai && <small className="th">{th}</small>}</span><kbd aria-hidden="true">{i + 1}</kbd>
              {f?.ok && <em key={f.t}>+{f.gain}</em>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
