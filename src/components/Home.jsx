import { useState } from 'react';
import { LESSONS } from '../data/lessons.js';
import { today } from '../game/storage.js';
import { HotelArt } from './HotelScene.jsx';
import { Person } from './Person.jsx';
import Record from './Record.jsx';
import { At, Box, Cloud, Dither, Px, Steps } from './Px.jsx';
import { Bi, Modal, Th } from './ui.jsx';

const FACTS = [
  ['4 or 7 days', 'About 12 or 40 minutes', 'ราว 12 หรือ 40 นาที'],
  ['35 situations', 'Seven hotel lessons', '35 สถานการณ์ 7 บทเรียน'],
  ['4 skills', 'Words, grammar, manners, listening', 'คำศัพท์ ไวยากรณ์ ความสุภาพ การฟัง'],
  ['English and Thai', 'Turn Thai on or off any time', 'เปิดปิดคำแปลไทยได้ตลอด'],
];
const BEATS = [
  ['Plan', 'Every morning, pick one plan. Open the details if you want to manage everything.', 'ตอนเช้าเลือกแผนหนึ่งแบบ หรือเปิดรายละเอียดเพื่อจัดการเอง'],
  ['Speak', 'Reply well and quickly for tips. Three excellent replies in a row win a gift.', 'ตอบดีและเร็วได้ทิป ตอบยอดเยี่ยมติดกัน 3 ครั้งได้ของขวัญ'],
  ['Act', 'Then use staff, supplies or money to keep your promise.', 'จากนั้นใช้พนักงาน ของใช้ หรือเงินเพื่อทำตามที่พูด'],
  ['Rush', 'Close each day with 35 quick seconds. Read, work it out, tap.', 'ปิดท้ายวันด้วย 35 วินาที อ่าน คิด แล้วแตะ'],
];
const FAQ = [
  ['How does the game end?', 'It ends after the last day. You see your stars, your score out of 1,000 and which lessons to practice.', 'จบเมื่อครบวันสุดท้าย แล้วสรุปดาว คะแนนเต็ม 1,000 และบทที่ควรฝึก'],
  ['How is the score counted?', 'Language is 600 points, guest satisfaction is 250 and profit is 150.', 'ภาษา 600 ความพึงพอใจ 250 กำไร 150'],
  ['When does Thai appear?', 'Guest lines show Thai right away. Reply choices show Thai after you answer, so the meaning does not give the answer away.', 'คำพูดแขกมีไทยทันที ส่วนตัวเลือกจะแสดงหลังตอบเพื่อไม่ให้เฉลยก่อน'],
  ['Is my game saved?', 'Yes, in this browser on this device. The game does not send your answers anywhere.', 'บันทึกในเบราว์เซอร์ของเครื่องนี้ เกมไม่ส่งคำตอบไปที่อื่น'],
  ['What if I do not like time pressure?', 'Turn on relaxed mode. The patience bar goes away and rush hour guests wait twice as long.', 'เปิดโหมดสบาย แถบความอดทนจะหายไปและแขกในชั่วโมงเร่งด่วนรอได้นานสองเท่า'],
];

function Panorama({ hotel }) {
  return (
    <svg className="pano" viewBox="0 0 1440 940" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" aria-hidden="true">
      <Cloud x={96} y={96} s={1.6} /><Cloud x={1080} y={180} s={1.3} /><Cloud x={-60} y={330} /><Cloud x={1290} y={72} />
      <Box x={1212} y={84} w={84} h={84} c="#ffe08a" /><Box x={1200} y={102} w={108} h={48} c="#ffe08a" /><Box x={1230} y={72} w={48} h={108} c="#ffe08a" />
      {[[210, 270], [330, 210], [420, 90], [1010, 96], [1140, 342], [66, 240], [1380, 300], [900, 150]].map(([x, y]) => <Box key={x} x={x} y={y} w={6} h={6} c="#fff" />)}
      <Steps from={0} to={1440} base={690} height={174} wave={9} c="#a3c4d3" shift={4} />
      <Steps from={0} to={1440} base={690} height={108} wave={6} c="#7da9b8" shift={17} />
      <Box x={0} y={684} w={1440} h={84} c="#4fa3bd" />
      {Array.from({ length: 24 }, (_, i) => <Box key={i} x={(i * 138) % 1440} y={696 + ((i * 18) % 60)} w={48} h={6} c="#fff" o={0.35} />)}
      <Box x={0} y={756} w={1440} h={12} c="#fff6df" /><Box x={0} y={768} w={1440} h={172} c="#f3dfae" />
      {Array.from({ length: 40 }, (_, i) => <Box key={i} x={(i * 222) % 1440} y={786 + ((i * 42) % 144)} w={12} h={6} c="#e2c687" />)}
      <g transform="translate(0 402)"><HotelArt up={{ restaurant: 1 }} rooms={6} sold={4} night={false} hotel={hotel} /></g>
      <At name="palm" x={-30} y={696} s={9} /><At name="palm" x={1296} y={690} s={9} /><At name="palm" x={1170} y={660} s={7.5} />
      <At name="parasol" x={1038} y={720} s={7.5} /><Box x={1050} y={822} w={96} h={12} c="#fff" /><Box x={1056} y={834} w={6} h={12} c="#8a5a2b" /><Box x={1134} y={834} w={6} h={12} c="#8a5a2b" />
    </svg>
  );
}

export default function Home({ prefs, setPrefs, saved, best, stats, onClearStats, hotel, onContinue, onStart }) {
  const [confirm, setConfirm] = useState(null);
  const date = today();
  const start = (opts) => (saved ? setConfirm(opts) : onStart(opts));
  const short = (cls) => <button type="button" className={`btn ${cls}`} onClick={() => start({ mode: 'story', plan: 'short' })}><Bi>Play the short game</Bi><Px name="arrow" size={14} /></button>;
  const full = <button type="button" className="btn secondary" onClick={() => start({ mode: 'story', plan: 'full' })}><Px name="bell" size={20} /><Bi>Play the full game</Bi></button>;
  return (
    <>
      <section className="opening">
        <Panorama hotel={hotel} />
        <div className="opening-copy">
          <h1 className="hero">Run a hotel. <br />Speak <span className="tile">English</span>.</h1>
          <p className="lede">Guests arrive with real requests. Answer them kindly, keep your promises and earn five stars.<Th text="แขกมาพร้อมคำขอจริง ตอบอย่างสุภาพ ทำตามที่พูด แล้วคว้าห้าดาว" /></p>
          <div className="actions">
            {saved ? <><button type="button" className="btn primary" onClick={onContinue}><Bi>Continue game</Bi><Px name="arrow" size={14} /></button>{short('secondary')}</> : <>{short('primary')}{full}</>}
          </div>
          <p className="capsule">Free in your browser. No sign up.<Th text="เล่นฟรีในเบราว์เซอร์ ไม่ต้องสมัคร" /></p>
        </div>
        <div className="cast" aria-hidden="true">
          <div><p className="balloon">Welcome! Your desk is ready.</p><Person name="You at the desk" uniform mood="happy" /></div>
          <div><p className="balloon late">Hello! I have a reservation.</p><Person name="Maria Costa" mood="happy" /></div>
        </div>
      </section>

      <section className="strip"><div className="wrap wide"><ul>{FACTS.map(([t, en, th]) => <li key={t}><b>{t}</b><span>{en}<Th text={th} /></span></li>)}</ul></div></section>

      <section className="band" id="setup"><div className="wrap wide split">
        <div><h2 className="chapter">Set up your stay. <span className="turn">Name it first.</span></h2>
          <p>Use a nickname. Then choose how long you want to play.<Th text="ใช้ชื่อเล่น แล้วเลือกว่าจะเล่นนานแค่ไหน" /></p>
          <div className="actions">{short('primary')}{full}<button type="button" className="btn secondary" onClick={() => start({ mode: 'daily', date })}><Px name="sun" size={20} /><Bi>Daily challenge</Bi></button></div>
          <p className="best">{best.short !== null && `Best short game: ${best.short}. `}{best.story !== null && `Best full game: ${best.story}. `}{best.daily[date] !== undefined && `Today's challenge: ${best.daily[date]}.`}</p>
        </div>
        <div className="paper-panel names">
          <label><Bi>Your name</Bi><input value={prefs.player} maxLength={20} placeholder="Nickname" autoComplete="off" onChange={(e) => setPrefs({ ...prefs, player: e.target.value })} /></label>
          <label><Bi>Hotel name</Bi><input value={prefs.hotel} maxLength={22} placeholder="Lantern Bay Hotel" autoComplete="off" onChange={(e) => setPrefs({ ...prefs, hotel: e.target.value })} /></label>
          <label className="check"><input type="checkbox" checked={prefs.relaxed} onChange={(e) => setPrefs({ ...prefs, relaxed: e.target.checked })} /><Bi>Relaxed mode, no time pressure</Bi></label>
        </div>
      </div></section>

      <Dither color="#0e4d2a" />
      <section className="band pine" id="day"><div className="wrap wide split">
        <div><h2 className="chapter">One day, four beats. <span className="turn">Then the stars.</span></h2>
          <p>Each day takes a few minutes. Earn money, read your reviews and build the hotel higher.<Th text="แต่ละวันใช้ไม่กี่นาที หาเงิน อ่านรีวิว แล้วต่อเติมโรงแรมให้สูงขึ้น" /></p>
          <div className="actions">{short('lime')}</div></div>
        <ul className="facts">{BEATS.map(([t, en, th]) => <li key={t}><i className="steps" /><b>{t}</b><span>{en}<Th text={th} /></span></li>)}</ul>
      </div></section>
      <Dither flip color="#0e4d2a" />

      <Record stats={stats} onReset={onClearStats} onPlay={() => start({ mode: 'story', plan: 'short' })} />

      <section className="band" id="lessons"><div className="wrap wide split">
        <div><h2 className="chapter">Pick one lesson. <span className="turn">Take your time.</span></h2>
          <p>Practice a single hotel day whenever you like.<Th text="ฝึกทีละบทเมื่อไหร่ก็ได้" /></p></div>
        <ul className="paper-panel checklist">{LESSONS.map((l, i) => <li key={l.id}><button type="button" onClick={() => start({ mode: 'practice', lesson: i })}><i className="tick"><Px name="check" size={14} /></i><span><b>{l.title}{stats.lessons[l.id] !== undefined && <span className="tag up">Best {stats.lessons[l.id]}%</span>}</b><span>{l.goal}<Th text={l.th} /></span></span></button></li>)}</ul>
      </div></section>

      <section className="band oat" id="questions"><div className="wrap wide split faq">
        <div><h2 className="chapter">Good questions. <span className="turn">Short answers.</span></h2></div>
        <div className="rows">{FAQ.map(([q, a, th], i) => <details key={q}><summary><small>{String(i + 1).padStart(2, '0')}</small><span>{q}</span><i aria-hidden="true" /></summary><p>{a}<Th text={th} /></p></details>)}</div>
      </div></section>

      <section className="farewell"><div className="wrap wide">
        <Person name="You at the desk" uniform mood="happy" className="sprite" />
        <h2 className="closing">Come and check in.</h2>
        <p>The lights are on and the first guest is at the door.<Th text="ไฟเปิดแล้ว แขกคนแรกอยู่ที่ประตู" /></p>
        <div className="actions">{short('ink')}<a className="btn secondary" href="#lessons">Pick a lesson</a></div>
        <p className="capsule">About 12 minutes. Stop any time.</p>
      </div></section>
      <Dither flip color="#c6f36b" />
      <footer className="foot"><div className="wrap wide">
        <p className="brand"><Px name="bell" size={32} />Hotel English Manager</p>
        <p className="sig">The hotel, guests and businesses are fictional. Progress is saved only in this browser.<Th text="โรงแรม แขก และธุรกิจในเกมเป็นเรื่องสมมติ เกมบันทึกไว้ในเบราว์เซอร์นี้เท่านั้น" /></p>
        <nav aria-label="Footer"><a href="#setup">Set up</a><a href="#day">How a day works</a><a href="#record">Your record</a><a href="#lessons">Lessons</a><a href="#questions">Questions</a></nav>
        <div className="parade" aria-hidden="true">{['Kenji Watanabe', 'Sophie Laurent', 'Diego Romero', 'Amira Saleh', 'Tom Bradley', 'Priya Nair', 'Yuna Park'].map((n) => <Person key={n} name={n} mood="happy" />)}</div>
      </div></footer>

      {confirm && <Modal title="Start a new game?" onClose={() => setConfirm(null)}>
        <p>This replaces your saved game.<Th text="เกมที่บันทึกไว้จะถูกแทนที่" /></p>
        <button type="button" className="btn primary" onClick={() => onStart(confirm)}><Bi>Start new game</Bi></button>
      </Modal>}
    </>
  );
}
