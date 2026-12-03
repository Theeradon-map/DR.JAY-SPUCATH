import { useState } from 'react';
import { Copy, House } from '@phosphor-icons/react';
import * as E from '../game/engine.js';
import { LESSONS, SITUATIONS } from '../data/lessons.js';
import { RIVALS } from '../data/actions.js';
import { Confetti, Person } from './Person.jsx';
import { Dither } from './Px.jsx';
import { Bi, Stars, Th, baht } from './ui.jsx';

const SKILL = { vocabulary: 'Vocabulary', grammar: 'Grammar', politeness: 'Politeness', listening: 'Listening' };

const NEWS = { short: 'New best short game', full: 'New best full game', streak: 'Longest streak ever', combo: 'Best rush combo ever' };
const NEWS_TH = { short: 'สถิติใหม่เกมสั้น', full: 'สถิติใหม่เกมเต็ม', streak: 'สตรีคยาวที่สุด', combo: 'คอมโบสูงสุด' };

export default function End({ game, best, stats, news, onMenu }) {
  const f = E.finalScore(game);
  const skills = E.skillScores(game);
  const [copied, setCopied] = useState('');
  const modeName = { story: game.plan === 'short' ? 'Short game' : 'Seven day game', daily: `Daily challenge ${game.date}`, practice: 'Practice' }[game.mode];
  const summary = [
    `Hotel English Manager: ${modeName}`, `Player: ${game.player || 'Guest'} (${game.hotel})`, `Score: ${f.total}/1000, ${E.grade100(f.total)}`,
    `Time played: ${E.clock(game.elapsed)}`,
    `Language ${f.language}/600, Satisfaction ${f.satisfaction}/250, Profit ${f.profit}/150`,
    ...Object.entries(skills).filter(([, v]) => v !== null).map(([k, v]) => `${SKILL[k]}: ${Math.round(v * 100)}%`),
  ].join('\n');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied('Result copied.');
    } catch {
      setCopied('Copy is blocked here. Take a screenshot instead.');
    }
  };
  const weak = LESSONS.map((l) => {
    const r = game.results.filter((x) => SITUATIONS[x.id].lesson === l.id);
    return { l, score: r.length ? r.reduce((a, x) => a + x.score, 0) / r.length : 1 };
  }).filter((x) => x.score < 0.8).sort((a, b) => a.score - b.score).slice(0, 2);
  const table = [...RIVALS, { name: game.hotel, score: f.total, me: true }].sort((a, b) => b.score - a.score || (a.me ? -1 : 1));
  return (
    <div className="panel">
      {f.total >= 600 && <Confetti />}
      <div className="bleed">
        <section className="farewell result-field">
          <Person name="You at the desk" uniform mood={f.total >= 400 ? 'happy' : 'worried'} className="sprite" />
          <p className="balloon">{f.total >= 750 ? 'What a stay!' : f.total >= 400 ? 'Well done, manager.' : 'One more try?'}</p>
          <h1 className="closing">{E.grade100(f.total)}. {f.total} points.</h1>
          <p>{modeName}. {game.player || 'Guest'}, {game.hotel}.</p>
          <Stars n={game.stars} />
          {news.length > 0 && <ul className="news">{news.map((k) => {
            const l = LESSONS.find((x) => x.id === k);
            return <li key={k} className="tag gold">{l ? `Best ${l.title}: ${stats.lessons[k]}%` : NEWS[k]}<Th text={l ? `สถิติใหม่ ${l.th}` : NEWS_TH[k]} /></li>;
          })}</ul>}
          <p className="capsule">Played {E.clock(game.elapsed)} minutes. Best streak {game.bestStreak}.<Th text={`ใช้เวลาเล่น ${E.clock(game.elapsed)} นาที สตรีคสูงสุด ${game.bestStreak}`} /></p>
        </section>
        <Dither flip color="#c6f36b" />
      </div>
      <ul className="bars paper-panel">
        {[['Language', f.language, 600], ['Satisfaction', f.satisfaction, 250], ['Profit', f.profit, 150]].map(([k, v, m]) => <li key={k}><span><Bi>{k}</Bi></span><meter min="0" max={m} value={v}>{v}</meter><b>{v} / {m}</b></li>)}
      </ul>
      <section className="paper-panel">
        <h2 className="heading-6"><Bi>Skill scores</Bi></h2>
        <ul className="bars">{Object.entries(skills).map(([k, v]) => <li key={k}><span><Bi>{SKILL[k]}</Bi></span>{v === null ? <span className="muted">not tested</span> : <meter min="0" max="1" value={v}>{v}</meter>}<b>{v === null ? '' : `${Math.round(v * 100)}%`}</b></li>)}</ul>
        {weak.length > 0 && <p className="notice body-3">Practice next: {weak.map((w) => w.l.title).join(', ')}.<Th text={`ควรฝึกเพิ่ม: ${weak.map((w) => w.l.th).join(', ')}`} /></p>}
      </section>
      {game.mode === 'story' && <section className="paper-panel">
        <h2 className="heading-6"><Bi>Simulated ranking</Bi></h2>
        <p className="caption-2 muted">The other hotels are computer rivals, not real players.<Th text="โรงแรมอื่นเป็นคู่แข่งจำลอง ไม่ใช่ผู้เล่นจริง" /></p>
        <ol className="rank">{table.map((r, i) => <li key={`${r.name}${i}`} className={r.me ? 'me' : ''}><span>{i + 1}</span><span>{r.name}</span><b>{r.score}</b></li>)}</ol>
      </section>}
      <p className="caption-1 muted">
        {game.mode === 'story' && `Your best: ${game.plan === 'short' ? best.short : best.story}. Total profit: ${baht(game.profit)}. Games played: ${stats.games}.`}
        {game.mode === 'daily' && `First result for this date: ${best.daily[game.date]}.`}
      </p>
      <p role="status" className="caption-1">{copied}</p>
      <footer className="cta">
        <button type="button" className="btn secondary" onClick={copy}><Copy size={20} aria-hidden="true" /><Bi>Copy result</Bi></button>
        <button type="button" className="btn primary" onClick={onMenu}><House size={20} aria-hidden="true" /><Bi>Back to menu</Bi></button>
      </footer>
    </div>
  );
}
