import * as E from '../game/engine.js';
import { SITUATIONS } from '../data/lessons.js';
import { UPGRADES } from '../data/actions.js';
import { Px } from './Px.jsx';
import { sfx } from '../game/sfx.js';
import { Confetti } from './Person.jsx';
import { Bi, Stars, Th, baht } from './ui.jsx';

const REVIEW = {
  good: [['Polite, clear and quick. I felt very welcome.', 'สุภาพ ชัดเจน รวดเร็ว รู้สึกได้รับการต้อนรับ'], ['The staff knew exactly what to say and do.', 'พนักงานรู้ว่าต้องพูดและทำอย่างไร']],
  slow: [['Lovely words, but nothing really happened.', 'พูดดี แต่ไม่มีใครลงมือทำจริง']],
  mid: [['Helpful, although the English could be clearer.', 'ช่วยเหลือดี แต่ภาษาอังกฤษควรชัดเจนกว่านี้']],
  bad: [['I did not feel understood.', 'รู้สึกว่าพนักงานไม่เข้าใจ'], ['A disappointing conversation.', 'การสนทนาน่าผิดหวัง']],
};
function review(r, i) {
  const k = r.score < 0.4 ? 'bad' : r.actFx < 0 ? 'slow' : r.score < 0.95 ? 'mid' : 'good';
  const stars = { good: 5, slow: 3, mid: 4, bad: r.actFx > 0 ? 2 : 1 }[k];
  return [REVIEW[k][i % REVIEW[k].length], stars];
}

export default function Night({ game, update }) {
  const n = game.nights.at(-1);
  const today = game.results.filter((r) => r.day === game.day);
  const star = E.starCheck(game);
  const story = game.mode === 'story';
  const last = game.day + 1 >= game.totalDays;
  const lines = [['Room sales', n.rooms], ['Restaurant', n.dining], ['Tips', n.tips], ['Wages', -n.wages], ['Utilities', -n.utilities], ['Supplies and hiring', -n.supplies], ['Guest actions', -n.actions], ['Language mistakes', -n.mistakes]].filter(([, v]) => v);
  const [from, to] = [Math.round(n.repBefore), Math.round(n.repAfter)];
  return (
    <div className="panel two">
      {game.starred && <Confetti />}
      <header>
        <h1 className="chapter">{story ? `Day ${game.day + 1} of ${game.totalDays} is done.` : 'The day is done.'} <span className="turn">{n.net >= 0 ? `You made ${baht(n.net)}.` : `You lost ${baht(-n.net)}.`}</span></h1>
        <p className="body-3 goal">{n.sold} of {n.capacity} rooms sold at {baht(n.rate)}. Satisfaction went from {from} to {to}.<Th text={`ขายได้ ${n.sold} จาก ${n.capacity} ห้อง ห้องละ ${baht(n.rate)} ความพึงพอใจจาก ${from} เป็น ${to}`} /></p>
        {n.rush && !n.rush.skipped && <p className="caption-1">Rush hour: {n.rush.served} guests, {baht(n.rush.earned)}. Best streak: {game.bestStreak}.<Th text={`ชั่วโมงเร่งด่วน ${n.rush.served} คน ได้ ${baht(n.rush.earned)} สตรีคสูงสุด ${game.bestStreak}`} /></p>}
        {n.missed > 0 && <p className="caption-1 warn">You lost {n.missed} booking{n.missed > 1 ? 's' : ''} because clean linen ran out.<Th text={`เสียการจอง ${n.missed} รายการเพราะผ้าหมด`} /></p>}
        {n.unfed > 0 && <p className="caption-1 warn">{n.unfed} room{n.unfed > 1 ? 's' : ''} had no breakfast.<Th text={`${n.unfed} ห้องไม่ได้อาหารเช้า`} /></p>}
        {n.overdraft && <p className="caption-1 warn">The budget is below zero, so satisfaction fell by 3.<Th text="งบติดลบ ความพึงพอใจลดลง 3" /></p>}
      </header>
      <div className="col">
      <table className="paper-panel"><tbody>
        {lines.map(([k, v]) => <tr key={k}><th scope="row"><Bi>{k}</Bi></th><td>{baht(v)}</td></tr>)}
        <tr className="sum"><th scope="row"><Bi>Net today</Bi></th><td>{baht(n.net)}</td></tr>
      </tbody></table>

      <section>
        <h2 className="heading-6"><Bi>Guest reviews</Bi></h2>
        <ul className="reviews">{today.map((r, i) => {
          const [[en, th], s] = review(r, i);
          return <li key={r.id}><span><b>{SITUATIONS[r.id].guest}</b><Stars n={s} /></span><p className="body-6">{en}<Th text={th} /></p></li>;
        })}</ul>
      </section>

      </div>
      <div className="col">
      {story && (star
        ? <section className="starbox paper-panel">
          <h2 className="heading-6"><Bi>Next star</Bi><Stars n={star.star} /></h2>
          <ul>{star.items.map((i) => <li key={i.label}>{i.ok ? <i className="tick" role="img" aria-label="done"><Px name="check" size={14} /></i> : <i className="tick off" role="img" aria-label="not yet" />}<Bi>{i.label}</Bi><span>{i.have} of {i.need}</span></li>)}</ul>
          <button type="button" className="btn primary" disabled={!star.ok || game.starred} onClick={() => { sfx('star'); update(E.claimStar(game)); }}><Px name="star" size={20} />{game.starred ? 'One star per night' : `Claim star ${star.star}`}</button>
        </section>
        : <p className="notice title-3">Five stars. Your hotel has the top rating.<Th text="ครบห้าดาวแล้ว" /></p>)}

      {story && !last && <section className="paper-panel">
        <h2 className="heading-6"><Bi>Upgrades</Bi></h2>
        {UPGRADES.map((u) => {
          const own = game.upgrades[u.id] ?? 0;
          return (
            <div className="row" key={u.id}><span><b><Bi>{u.label}</Bi></b><small className="muted"><Bi>{u.detail}</Bi></small></span>
              {own >= u.max ? <span className="tag up">owned</span>
                : <button type="button" className="btn secondary small" disabled={game.budget < u.cost} aria-label={`Buy ${u.label} for ${u.cost}`} onClick={() => { sfx('coins'); update(E.upgrade(game, u.id)); }}>{baht(u.cost)}</button>}
            </div>
          );
        })}
      </section>}
      </div>
      <footer className="cta">
        <p className="caption-1 muted"><Bi>Budget</Bi>{baht(game.budget)}</p>
        <button type="button" className="btn primary" onClick={() => update(E.nextDay(game))}><Bi>{last ? 'See final result' : 'Next day'}</Bi><Px name="arrow" size={14} /></button>
      </footer>
    </div>
  );
}
