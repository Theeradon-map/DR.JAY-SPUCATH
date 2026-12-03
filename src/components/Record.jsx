import { useState } from 'react';
import { LESSONS } from '../data/lessons.js';
import { clock } from '../game/engine.js';
import { Px } from './Px.jsx';
import { Bi, Modal, Stars, Th } from './ui.jsx';

const KIND = { short: ['Short game', 'เกมสั้น'], full: ['Full game', 'เกมเต็ม'], daily: ['Daily challenge', 'ความท้าทายประจำวัน'], practice: ['Practice', 'ฝึกทีละบท'] };
const day = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const hours = (sec) => (sec < 3600 ? `${Math.max(1, Math.round(sec / 60))} min` : `${Math.floor(sec / 3600)} h ${Math.round((sec % 3600) / 60)} min`);

// Personal record: totals, best scores, best lesson results and recent games.
export default function Record({ stats, onReset, onPlay }) {
  const [ask, setAsk] = useState(false);
  const tiles = [
    ['Games played', stats.games, 'เล่นไปแล้ว (เกม)'],
    ['Best short game', stats.bests.short ?? '—', 'คะแนนสูงสุดเกมสั้น'],
    ['Best full game', stats.bests.full ?? '—', 'คะแนนสูงสุดเกมเต็ม'],
    ['Longest streak', stats.bestStreak, 'สตรีคยาวที่สุด'],
    ['Best rush combo', stats.bestCombo, 'คอมโบ Rush hour สูงสุด'],
    ['Time played', stats.seconds ? hours(stats.seconds) : '—', 'เวลาเล่นรวม'],
  ];
  return (
    <section className="band oat" id="record"><div className="wrap wide split record">
      <div>
        <h2 className="chapter">Your record. <span className="turn">Beat it next time.</span></h2>
        <p>Every finished game is saved here, on this device only.<Th text="ทุกเกมที่เล่นจบจะบันทึกไว้ที่นี่ เฉพาะในเครื่องนี้" /></p>
        {stats.games > 0 && <div className="actions"><button type="button" className="btn text" onClick={() => setAsk(true)}><Bi>Clear my record</Bi></button></div>}
      </div>

      {stats.games === 0
        ? <div className="paper-panel empty">
          <Px name="star" size={48} />
          <p className="heading-6">No games yet</p>
          <p>Finish any game and your scores appear here.<Th text="เล่นจบสักเกมแล้วคะแนนจะขึ้นที่นี่" /></p>
          <button type="button" className="btn primary" onClick={onPlay}><Bi>Play the short game</Bi><Px name="arrow" size={14} /></button>
        </div>
        : <div className="record-body">
          <ul className="tiles">{tiles.map(([k, v, th]) => <li key={k}><b>{v}</b><span>{k}<Th text={th} /></span></li>)}</ul>

          <div className="paper-panel">
            <h3 className="heading-6"><Bi>Best result in each lesson</Bi></h3>
            <ul className="lesson-bars">{LESSONS.map((l) => {
              const v = stats.lessons[l.id];
              return <li key={l.id}><span>{l.title}<Th text={l.th} /></span>{v === undefined ? <span className="muted">not played</span> : <meter min="0" max="100" value={v}>{v}%</meter>}<b>{v === undefined ? '' : `${v}%`}</b></li>;
            })}</ul>
          </div>

          <div className="paper-panel">
            <h3 className="heading-6"><Bi>Recent games</Bi></h3>
            <table className="recent">
              <thead><tr><th scope="col">Date</th><th scope="col">Game</th><th scope="col">Score</th><th scope="col" className="hide-sm">Stars</th><th scope="col" className="hide-sm">Time</th></tr></thead>
              <tbody>{stats.recent.slice(0, 8).map((e) => (
                <tr key={e.at}>
                  <td>{day(e.at)}</td>
                  <td>{KIND[e.kind][0]}{e.kind === 'practice' && e.lesson !== null ? `: ${LESSONS[e.lesson].title}` : ''}<Th text={KIND[e.kind][1]} /></td>
                  <td><b>{e.score}</b></td>
                  <td className="hide-sm"><Stars n={e.stars} /></td>
                  <td className="hide-sm">{clock(e.seconds)}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>}

      {ask && <Modal title="Clear my record?" onClose={() => setAsk(false)}>
        <p>This deletes your scores, streaks and recent games from this browser. It cannot be undone. Your saved game stays.<Th text="ลบคะแนน สตรีค และประวัติเกมในเบราว์เซอร์นี้ กู้คืนไม่ได้ เกมที่บันทึกไว้ยังอยู่" /></p>
        <button type="button" className="btn primary" onClick={() => { onReset(); setAsk(false); }}><Bi>Clear my record</Bi></button>
      </Modal>}
    </div></section>
  );
}
