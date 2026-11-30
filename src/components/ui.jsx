import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { SpeakerHigh } from '@phosphor-icons/react';
import { TH, UI } from '../data/thai.js';
import { Px } from './Px.jsx';
import { canSpeak, speak } from '../game/speech.js';

export const Lang = createContext({ thai: true, hotel: '' });

// English text with its Thai translation underneath.
export function Bi({ children, hide = false, className = '' }) {
  const { thai, hotel } = useContext(Lang);
  const tr = UI[children] ?? TH[children];
  return (
    <span className={`bi ${className}`}>
      <span>{children.replaceAll('{hotel}', hotel)}</span>
      {thai && tr && !hide && <span className="th" lang="th">{tr.replaceAll('{hotel}', hotel)}</span>}
    </span>
  );
}
export function Th({ text }) {
  const { thai } = useContext(Lang);
  return thai && text ? <span className="th" lang="th">{text}</span> : null;
}
export function Stars({ n }) {
  return (
    <span className="stars" role="img" aria-label={`${n} of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => <Px key={i} name={i <= n ? 'star' : 'starOff'} size={20} />)}
    </span>
  );
}
export function ListenButton({ text, small = false }) {
  const { hotel } = useContext(Lang);
  const [state, setState] = useState('idle');
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);
  if (!canSpeak) return null;
  const set = (v) => alive.current && setState(v);
  const words = text.replaceAll('{hotel}', hotel);
  return (
    <button type="button" className={small ? 'btn-icon' : 'btn secondary'} aria-label={small ? `Listen: ${words}` : undefined}
      onClick={() => { setState('on'); speak(words, { onEnd: () => set('idle'), onError: () => set('error') }); }}>
      <SpeakerHigh size={20} weight={state === 'on' ? 'fill' : 'regular'} aria-hidden="true" />
      {!small && <Bi>{state === 'on' ? 'Playing' : state === 'error' ? 'Sound is not available' : 'Listen'}</Bi>}
    </button>
  );
}

export function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose} aria-label={title}>
      <h2 className="heading-5"><Bi>{title}</Bi></h2>
      {children}
      <form method="dialog"><button className="btn primary"><Bi>Close</Bi></button></form>
    </dialog>
  );
}
export const baht = (n) => `${n < 0 ? '−' : ''}฿${Math.abs(Math.round(n)).toLocaleString('en-US')}`;
export const signed = (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}`;
