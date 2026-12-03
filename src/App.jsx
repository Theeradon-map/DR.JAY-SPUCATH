import { useEffect, useMemo, useRef, useState } from 'react';
import { House, SpeakerHigh, SpeakerSlash } from '@phosphor-icons/react';
import * as E from './game/engine.js';
import { clearStats, loadBest, loadGame, loadPrefs, loadStats, recordGame, recordResult, saveGame, savePrefs } from './game/storage.js';
import { setSound } from './game/sfx.js';
import { stopSpeaking } from './game/speech.js';
import { Bi, Lang, Stars, baht } from './components/ui.jsx';
import HotelScene from './components/HotelScene.jsx';
import Clock from './components/Clock.jsx';
import { Px } from './components/Px.jsx';
import Home from './components/Home.jsx';
import Morning from './components/Morning.jsx';
import Service from './components/Service.jsx';
import Rush from './components/Rush.jsx';
import Night from './components/Night.jsx';
import End from './components/End.jsx';

const SCREENS = { morning: Morning, service: Service, rush: Rush, night: Night };

export default function App() {
  const [prefs, setPrefs] = useState(loadPrefs);
  const [saved, setSaved] = useState(loadGame);
  const [game, setGame] = useState(null);
  const [best, setBest] = useState(loadBest);
  const [stats, setStats] = useState(loadStats);
  const [news, setNews] = useState([]);
  useEffect(() => {
    savePrefs(prefs);
    setSound(prefs.sound);
    if (!prefs.sound) stopSpeaking();
  }, [prefs]);
  const hotel = game?.hotel ?? (prefs.hotel.trim() || 'Lantern Bay Hotel');
  const lang = useMemo(() => ({ thai: prefs.thai, sound: prefs.sound, relaxed: prefs.relaxed, hotel }), [prefs.thai, prefs.sound, prefs.relaxed, hotel]);

  // Counts only while a game is open and the tab is visible.
  const seconds = useRef(0);
  const live = useRef(null);
  live.current = game;
  const running = Boolean(game) && game.phase !== 'end';
  useEffect(() => {
    if (!running) return undefined;
    const keep = () => live.current && live.current.phase !== 'end' && saveGame({ ...live.current, elapsed: seconds.current });
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      // A long gap means the computer slept or the tab was paused.
      if (!document.hidden && now - last < 5000) seconds.current += (now - last) / 1000;
      last = now;
    }, 1000);
    const hide = () => document.hidden && keep();
    window.addEventListener('pagehide', keep);
    document.addEventListener('visibilitychange', hide);
    return () => {
      clearInterval(id);
      window.removeEventListener('pagehide', keep);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [running]);

  const update = (changed) => {
    if (changed === game) return;
    const next = { ...changed, elapsed: seconds.current };
    if (next.phase !== game?.phase) window.scrollTo({ top: 0, behavior: 'instant' });
    if (next.phase === 'end') {
      setBest(recordResult(next.mode, next.date, E.finalScore(next).total, next.plan));
      const rec = recordGame(next);
      setStats(rec.stats);
      setNews(rec.news);
      saveGame(null);
      setSaved(null);
    } else {
      saveGame(next);
      setSaved(next);
    }
    setGame(next);
  };
  const start = (opts) => {
    seconds.current = 0;
    update(E.newGame({ ...opts, hotel, player: prefs.player.trim(), seed: opts.mode === 'daily' ? opts.date : Date.now() }));
  };
  const resume = () => {
    seconds.current = saved.elapsed ?? 0;
    setGame(saved);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const menu = () => {
    if (running) {
      const kept = { ...game, elapsed: seconds.current };
      saveGame(kept);
      setSaved(kept);
    }
    setGame(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const Screen = game && SCREENS[game.phase];

  return (
    <Lang.Provider value={lang}>
      <div className={`app ${game ? game.phase : 'home'}`}>
        <header className="bar"><div className={`wrap ${game ? '' : 'wide'}`}>
          <nav aria-label="Main">
            {game ? <button type="button" className="btn-icon" aria-label="Back to menu. Your game is saved." onClick={menu}><House size={20} weight="fill" aria-hidden="true" /></button>
              : <><a className="brand" href="#top"><Px name="bell" size={32} /><span>Hotel English Manager</span></a><span className="links"><a href="#day">How a day works</a><a href="#record">Your record</a><a href="#lessons">Lessons</a><a href="#questions">Questions</a></span></>}
            {game && <Stars n={game.stars} />}
            {game && <Clock game={game} seconds={seconds} />}
            <span className="nav-end">
              <button type="button" className="btn-icon" aria-label="Sound" aria-pressed={prefs.sound} onClick={() => setPrefs({ ...prefs, sound: !prefs.sound })}>{prefs.sound ? <SpeakerHigh size={20} weight="fill" aria-hidden="true" /> : <SpeakerSlash size={20} weight="fill" aria-hidden="true" />}</button>
              <button type="button" className="btn-icon th-toggle" aria-label={prefs.thai ? 'Hide Thai translation' : 'Show Thai translation'} aria-pressed={prefs.thai} onClick={() => setPrefs({ ...prefs, thai: !prefs.thai })}>{prefs.thai ? 'ไทย' : 'EN'}</button>
              {!game && <a className="amber" href="#setup">Play now<small>About 12 minutes</small></a>}
            </span>
          </nav>
          {game && <dl className="stats">
            {[['Budget', baht(game.budget)], ['Satisfaction', Math.round(game.rep)], ['Rooms', game.rooms], ['Linen', game.linen], ['Food', game.food], ['Staff', game.staff]].map(([k, v]) => <div key={k}><dt><Bi>{k}</Bi></dt><dd className={k === 'Budget' && game.budget < 0 ? 'warn' : ''}>{v}</dd></div>)}
          </dl>}
        </div></header>
        {!game && <main id="top"><Home prefs={prefs} setPrefs={setPrefs} saved={saved} best={best} stats={stats} onClearStats={() => { clearStats(); setStats(loadStats()); setBest(loadBest()); }} hotel={hotel} onContinue={resume} onStart={start} /></main>}
        {game && <div className="wrap">
          {(game.phase === 'morning' || game.phase === 'night') && <div className="stage"><HotelScene game={game} hotel={hotel} /></div>}
          <main>
            {Screen && <Screen game={game} update={update} />}
            {game.phase === 'end' && <End game={game} best={best} stats={stats} news={news} onMenu={menu} />}
          </main>
        </div>}
      </div>
    </Lang.Provider>
  );
}
