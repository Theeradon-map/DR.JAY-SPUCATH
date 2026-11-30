import { useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle, Lightbulb, WarningCircle, XCircle } from '@phosphor-icons/react';
import * as E from '../game/engine.js';
import { ACTIONS, DEPTS, GIFTS } from '../data/actions.js';
import { TH } from '../data/thai.js';
import { speak, stopSpeaking } from '../game/speech.js';
import { sfx } from '../game/sfx.js';
import Exercise, { PROMPTS } from './Exercise.jsx';
import Lobby from './Lobby.jsx';
import { Px } from './Px.jsx';
import TownMap from './TownMap.jsx';
import { Confetti } from './Person.jsx';
import { Bi, Lang, ListenButton, Th, baht, signed } from './ui.jsx';

const NAMES = { front: 'front desk', house: 'housekeeping', kitchen: 'kitchen', maint: 'maintenance', linen: 'linen', food: 'food' };
// Seconds before the fast reply bonus is gone.
const PATIENCE = { choice: 30, gap: 40, listen: 70, match: 60, order: 60 };

const REACTION = {
  happy: [['Wonderful, thank you so much!', 'เยี่ยมมาก ขอบคุณมาก'], ['Perfect. You are very kind.', 'ยอดเยี่ยม ใจดีมาก'], ["That's exactly what I needed!", 'ตรงกับที่ต้องการเลย']],
  idle: [['Hmm, I think I understand.', 'อืม คิดว่าเข้าใจนะ'], ['OK, thanks.', 'โอเค ขอบคุณ']],
  angry: [["Sorry, I don't understand you.", 'ขอโทษ ไม่เข้าใจที่พูด'], ['Excuse me? That was not helpful.', 'อะไรนะ แบบนั้นไม่ช่วยเลย']],
};

function Costs({ cost }) {
  const list = Object.entries(cost);
  if (!list.length) return <span className="tag">no cost</span>;
  return list.map(([k, n]) => <span className="tag" key={k}>{k === 'money' ? baht(n) : `${n} ${NAMES[k]}`}</span>);
}
function thaiModel(sit) {
  if (sit.type === 'choice') return TH[sit.options.find((x) => x.s === 1).t];
  if (sit.type === 'listen') return TH[sit.script];
  if (sit.type === 'match') return sit.pairs.map(([w, d]) => `${w} = ${TH[d]}`).join(', ');
  if (sit.type === 'order') return sit.items.map((x) => TH[x]).join(' → ');
  return `${TH[sit.before]} ${sit.accept[0]} ${TH[sit.after]}`;
}

function Result({ game, sit, c }) {
  const great = c.score >= 0.95;
  const [tone, title, Icon] = great ? ['good', 'Excellent reply', CheckCircle] : c.score >= 0.4 ? ['mid', 'Good, with a slip', WarningCircle] : ['bad', 'The guest is confused', XCircle];
  const mine = sit.type === 'choice' ? sit.options[c.response].t : sit.type === 'gap' ? c.response : null;
  const model = E.modelAnswer(sit, game);
  return (
    <section className={`result ${tone}`} role="status">
      <p className="heading-6 verdict"><Icon size={24} weight="fill" aria-hidden="true" /><Bi>{title}</Bi><span className="pct">{Math.round(c.score * 100)}%</span></p>
      {!great && mine && <div><p className="caption-3"><Bi>Your answer</Bi></p><p className="body-3"><Bi>{mine}</Bi></p></div>}
      {!great && c.marks && sit.fields && <ul className="marks">{sit.fields.map((f, i) => c.marks[i] < 1 && <li key={f.label}>{f.label}: you wrote “{c.response.values[i]}”, the answer is “{f.answer}”.</li>)}</ul>}
      {!great && c.marks && sit.pairs && <ul className="marks">{sit.pairs.map(([w, d], i) => c.marks[i] < 1 && <li key={w}>{w}: {d}</li>)}</ul>}
      {(!great || sit.type === 'choice' || sit.type === 'gap') && <div>
        {!great && <p className="caption-3"><Bi>Best answer</Bi></p>}
        <div className="body-2 model"><ListenButton small text={model} /><div>{sit.type === 'order' ? <ol>{sit.items.map((x) => <li key={x}>{E.fill(x, game)}</li>)}</ol> : model}<Th text={thaiModel(sit).replaceAll('{hotel}', game.hotel)} /></div></div>
      </div>}
      <p className="body-6">{c.why}<Th text={c.th} /></p>
    </section>
  );
}

function GiftPick({ game, update }) {
  const open = game.picked !== null;
  return (
    <section className="gifts">
      <h1 className="chapter">Three in a row. <span className="turn">Pick a gift.</span></h1>
      <p className="body-3">Your streak is {game.streak}.<Th text={`ตอบยอดเยี่ยมติดกัน ${game.streak} ครั้ง เลือกของขวัญ`} /></p>
      <div className="gift-row">
        {game.gifts.map((id, i) => {
          const g = GIFTS.find((x) => x.id === id);
          return (
            <button key={id} type="button" className={`gift ${open ? 'open' : ''} ${game.picked === i ? 'mine' : ''}`} disabled={open} aria-label={open ? g.label : `Gift ${i + 1}`} onClick={() => { sfx('gift'); update(E.pickGift(game, i)); }}>
              {open ? <Bi>{g.label}</Bi> : <Px name="gift" size={84} />}
            </button>
          );
        })}
      </div>
      {open && <button type="button" className="btn primary" onClick={() => update(E.takeGift(game))}><Bi>{game.qi + 1 < game.queue.length ? 'Next guest' : 'Rush hour'}</Bi></button>}
    </section>
  );
}

// Share of patience left, from 1 to 0. Stops while the tab is hidden.
function usePatience(id, seconds, running) {
  const [left, setLeft] = useState(1);
  useEffect(() => setLeft(1), [id]);
  useEffect(() => {
    if (!running) return undefined;
    const t = setInterval(() => { if (!document.hidden) setLeft((v) => Math.max(0, v - 0.25 / seconds)); }, 250);
    return () => clearInterval(t);
  }, [id, seconds, running]);
  return left;
}

export default function Service({ game, update }) {
  const { relaxed, sound } = useContext(Lang);
  const sit = E.situationOf(game);
  const c = game.current;
  const golden = E.goldenIndex(game) === game.qi;
  const answering = game.step === 'answer';
  const left = usePatience(`${game.day}${game.qi}`, PATIENCE[sit.type] + (sit.map ? 15 : 0), answering && !relaxed);
  const top = useRef(null);
  const line = sit.line ? E.fill(sit.line, game) : null;
  useEffect(() => {
    top.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (answering) sfx('arrive');
    if (answering && sound && line && !sit.line.startsWith('You knock') && !sit.line.startsWith('The telephone') && sit.type !== 'match') speak(line);
    return stopSpeaking;
  }, [game.qi, game.step]);

  const submit = (r) => {
    const next = E.answer(game, r, relaxed ? 0.5 : left);
    const n = next.current;
    stopSpeaking();
    sfx(n.score >= 0.95 ? (next.streak > 1 ? 'streak' : 'good') : n.score >= 0.4 ? 'tap' : 'bad');
    if (n.tip) setTimeout(() => sfx(n.golden ? 'coins' : 'coin'), 350);
    update(next);
  };
  const mood = c ? (c.score >= 0.95 ? 'happy' : c.score >= 0.4 ? 'idle' : 'angry') : left < 0.33 || sit.act === 'complaint' || sit.act === 'repair' ? 'impatient' : 'idle';
  const popups = !c ? [] : [
    ...(c.tip ? [[`+${baht(c.tip)} tip`, 'up']] : []), ...(c.fast > 20 ? [['Fast reply', 'gold']] : []), ...(c.mistake ? [[`−${baht(c.mistake)}`, 'down']] : []),
    [`satisfaction ${signed(c.fx)}`, c.fx > 0 ? 'up' : 'down'],
  ];
  const said = c && REACTION[mood][game.qi % REACTION[mood].length];
  return (
    <div className="panel service-panel">
      {c?.golden && c.score >= 0.95 && <Confetti />}
      <div ref={top} tabIndex={-1} className="focus-top">
        <Lobby sit={sit} mood={mood} golden={golden} patience={answering && !relaxed ? left : null}>
          <p className="who caption-1"><span><b>{sit.guest}</b>, {sit.from}</span> {golden && <span className="tag gold"><Bi>Golden guest</Bi></span>}</p>
          {c && <div className="bubble react" key="react"><div><p className="title-2">{said[0]}<Th text={said[1]} /></p><p className="chiprow">{popups.map(([t, k]) => <span key={t} className={`tag ${k}`}>{t}</span>)}</p></div></div>}
          {!c && <div className="bubble">{line ? <><ListenButton small text={line} /><p className="title-2"><Bi>{sit.line}</Bi></p></> : <><ListenButton small text={sit.script} /><p className="title-2">…</p></>}</div>}
        </Lobby>
      </div>
      <div className="streakbar">
        <ol className="dots" aria-label={`Guest ${game.qi + 1} of ${game.queue.length}`}>{game.queue.map((id, i) => <li key={id} className={i < game.qi ? 'past' : i === game.qi ? 'now' : ''} />)}</ol>
        {game.streak > 0 && <p className={`streak caption-1 ${game.streak >= 3 ? 'hot' : ''}`} key={game.streak}><Px name="fire" size={24} />Streak {game.streak}<span className="muted">tip x{Math.min(game.streak, 5)}</span></p>}
        {game.streak === 0 && game.lostStreak > 1 && !answering && <p className="caption-1 warn">Streak of {game.lostStreak} lost</p>}
      </div>

      {sit.map && answering && <TownMap />}
      {answering && <section className="pop">
        <div className="head">
          <h1 className="heading-6"><Bi>{PROMPTS[sit.type]}</Bi></h1>
          {game.hints > 0 && game.hinted !== sit.id && <button type="button" className="btn text" onClick={() => update(E.useHint(game))}><Lightbulb size={20} aria-hidden="true" />Use a hint ({game.hints})</button>}
        </div>
        <Exercise key={sit.id} sit={sit} seed={game.seed} hint={game.hinted === sit.id} submit={submit} />
      </section>}

      {game.step === 'action' && c && <>
        <Result game={game} sit={sit} c={c} />
        <section className="pop">
          <h2 className="heading-6"><Bi>What will you do next?</Bi></h2>
          <p className="points caption-1">{DEPTS.filter((d) => ACTIONS[sit.act].some((a) => a.cost[d.id])).map((d) => <span key={d.id} className={game.ap[d.id] ? '' : 'zero'}><Bi>{d.label}</Bi><b>{game.ap[d.id]}</b></span>)}</p>
          <div className="choices">
            {ACTIONS[sit.act].map((a) => {
              const ok = E.canAfford(game, a.cost);
              return (
                <button key={a.id} type="button" className="choice action" disabled={!ok} onClick={() => { sfx('tap'); update(E.act(game, a.id)); }}>
                  <Bi>{a.label}</Bi>
                  <span className="tags">{!ok && <span className="tag down">not enough</span>}<Costs cost={a.cost} /><span className={`tag ${a.fx > 0 ? 'up' : 'down'}`}>satisfaction {signed(E.actionFx(game, a))}</span></span>
                </button>
              );
            })}
          </div>
        </section>
      </>}
      {game.step === 'gift' && <GiftPick game={game} update={update} />}
    </div>
  );
}
