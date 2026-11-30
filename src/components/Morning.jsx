import { MagicWand, Minus, Plus } from '@phosphor-icons/react';
import * as E from '../game/engine.js';
import { DEPTS, PRICES } from '../data/actions.js';
import { Px } from './Px.jsx';
import { sfx } from '../game/sfx.js';
import { Bi, ListenButton, Th, baht } from './ui.jsx';

function Stepper({ label, value, onMinus, onPlus, plusOff }) {
  return (
    <span className="stepper">
      <button type="button" className="btn-icon" aria-label={`Fewer: ${label}`} disabled={!value} onClick={onMinus}><Minus size={16} aria-hidden="true" /></button>
      <output aria-label={label}>{value}</output>
      <button type="button" className="btn-icon" aria-label={`More: ${label}`} disabled={plusOff} onClick={onPlus}><Plus size={16} aria-hidden="true" /></button>
    </span>
  );
}

const PLAN_ICON = { low: 'bed', mid: 'sun', high: 'crown' };

export default function Morning({ game, update }) {
  const lessons = E.lessonsOf(game);
  const lesson = lessons[0];
  const vocab = lessons.flatMap((l) => l.vocab.slice(0, lessons.length > 1 ? 3 : 6));
  const event = E.eventOf(game);
  const need = E.forecast(game);
  const rooms = E.demand(game);
  const free = game.staff - E.assigned(game);
  const want = E.wanted(game);
  const sell = Math.min(rooms, game.linen);
  const label = game.mode === 'story' ? `Day ${game.day + 1} of ${game.totalDays}` : game.mode === 'daily' ? `Daily challenge ${game.date}` : 'Practice';
  return (
    <div className="panel two">
      <header>
        <h1 className="chapter">{label}. <span className="turn">{lesson ? lessons.map((l) => l.title).join(', ') : 'A mixed day at the hotel'}.</span><Th text={lesson ? lessons.map((l) => l.th).join(' และ ') : 'หนึ่งวันที่รวมหลายทักษะ'} /></h1>
        {lessons.length === 1 && <p className="body-3 goal"><Bi>{lesson.goal}</Bi></p>}
      </header>

      {event.id !== 'calm' && <div className="notice"><strong className="title-3"><Bi>{event.title}</Bi></strong><Bi>{event.text}</Bi></div>}

      <section className="wide">
        <h2 className="heading-6"><Bi>How will you run today?</Bi></h2>
        <div className="plans">
          {PRICES.map((p) => {
            return (
              <button type="button" key={p.id} className="plan" onClick={() => { sfx('tap'); update(E.quickOpen(game, p.id)); }}>
                <Px name={PLAN_ICON[p.id]} size={48} />
                <b className="heading-6"><Bi>{p.plan}</Bi></b>
                <span>{baht(E.roomRate(game, p.id))} x about {E.demand(game, p.id)} rooms</span>
                <span className="body-6"><Bi>{p.note}</Bi></span>
              </button>
            );
          })}
        </div>
      </section>

      {lesson && <section className="wide">
        <h2 className="heading-6"><Bi>Words for today</Bi></h2>
        <ul className="vocab">
          {vocab.map(([w, th]) => <li key={w}><ListenButton small text={w} /><span><b>{w}</b><Th text={th} /></span></li>)}
        </ul>
        <p className="phrase title-3"><ListenButton small text={lesson.phrase} /><Bi>{lesson.phrase}</Bi></p>
      </section>}

      <details className="wide">
      <summary><Bi>Manage it yourself</Bi></summary>
      <div className="manage">
      <div className="col">
      <section>
        <h2 className="heading-6"><Bi>Room price</Bi></h2>
        <div className="seg" role="radiogroup" aria-label="Room price">
          {PRICES.map((p) => (
            <label key={p.id} className={game.price === p.id ? 'on' : ''}>
              <input type="radio" name="price" checked={game.price === p.id} onChange={() => update(E.setPrice(game, p.id))} />
              <b><Bi>{p.label}</Bi></b><span>{baht(E.roomRate(game, p.id))}</span><small>about {E.demand(game, p.id)} rooms<Th text={`ประมาณ ${E.demand(game, p.id)} ห้อง`} /></small>
            </label>
          ))}
        </div>
      </section>

      </div>
      <div className="col">
      <section>
        <h2 className="heading-6"><Bi>Supplies</Bi></h2>
        {['linen', 'food'].map((k) => (
          <div className="row" key={k}>
            <span><b><Bi>{k === 'linen' ? 'Linen' : 'Food'}</Bi></b>
              <small className={game[k] < want[k] ? 'warn' : 'muted'}>You have {game[k]}. Today may need {want[k]}.<Th text={`มี ${game[k]} วันนี้อาจต้องใช้ ${want[k]}`} /></small></span>
            <span className="buy">
              {[1, 5].map((n) => {
                const cost = E.unitCost(game, k) * n;
                return <button key={n} type="button" className="btn secondary small" aria-label={`Buy ${n} ${k} for ${cost}`} disabled={game.budget - cost < E.CREDIT_LIMIT} onClick={() => update(E.buy(game, k, n))}>Buy {n} · {baht(cost)}</button>;
              })}
            </span>
          </div>
        ))}
      </section>

      <section>
        <h2 className="heading-6"><Bi>Staff plan</Bi></h2>
        <p className="caption-2 muted">Each person gives one action point. {free > 0 ? `${free} not assigned yet.` : 'Everyone has a place.'}<Th text={`พนักงาน 1 คน = 1 แต้ม ${free > 0 ? `ยังไม่ได้จัด ${free} คน` : 'จัดครบแล้ว'}`} /></p>
        {DEPTS.map((d) => (
          <div className="row" key={d.id}>
            <span><b><Bi>{d.label}</Bi></b><small className="muted">Today may need {need[d.id]}<Th text={`วันนี้อาจต้องใช้ ${need[d.id]}`} /></small></span>
            <Stepper label={d.label} value={game.alloc[d.id]} plusOff={!free} onMinus={() => update(E.assign(game, d.id, -1))} onPlus={() => update(E.assign(game, d.id, 1))} />
          </div>
        ))}
        <button type="button" className="btn secondary" disabled={game.staff >= E.MAX_STAFF || game.budget < E.HIRE_COST} onClick={() => update(E.hire(game))}><Plus size={20} aria-hidden="true" /><Bi>Hire one person</Bi>{baht(E.HIRE_COST)}</button>
        <p className="caption-5 muted">Wage {baht(E.WAGE)} per person each day.<Th text={`ค่าจ้าง ${E.WAGE} บาทต่อคนต่อวัน`} /></p>
      </section>

      </div>
      </div>
      <footer className="cta">
        <p className={`caption-1 ${sell < rooms ? 'warn' : 'muted'}`}>{sell < rooms ? `Linen for only ${sell} of ${rooms} rooms.` : `Ready for ${rooms} rooms.`}<Th text={sell < rooms ? `ผ้าพอแค่ ${sell} จาก ${rooms} ห้อง` : `พร้อมรับ ${rooms} ห้อง`} /></p>
        <button type="button" className="btn secondary" onClick={() => update(E.autoPlan(game))}><MagicWand size={20} aria-hidden="true" /><Bi>Prepare for me</Bi></button>
        <button type="button" className="btn primary" onClick={() => update(E.openDoors(game))}><Bi>Open the doors</Bi><Px name="arrow" size={14} /></button>
      </footer>
      </details>
    </div>
  );
}
