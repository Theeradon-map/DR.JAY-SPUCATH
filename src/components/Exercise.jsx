import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp } from '@phosphor-icons/react';
import * as E from '../game/engine.js';
import { canSpeak } from '../game/speech.js';
import { Bi, ListenButton, Th } from './ui.jsx';

export const PROMPTS = { choice: 'Choose your reply', gap: 'Type the missing word', listen: 'Listen and fill in the form', match: 'Match the words', order: 'Put in order' };

const Check = ({ disabled = false }) => <button className="btn primary" disabled={disabled}><Bi>Check answer</Bi></button>;

// Thai is hidden on replies until the player answers, so it does not give them away.
function Choice({ sit, seed, submit, hint }) {
  const order = useMemo(() => E.shuffle(sit.options.map((_, i) => i), `${seed}${sit.id}`), [sit, seed]);
  const weakest = sit.options.reduce((m, x, i) => (x.s < sit.options[m].s ? i : m), 0);
  return (
    <div className="choices">
      {order.map((i) => (hint && i === weakest
        ? <p key={i} className="choice gone">One weak reply removed</p>
        : <button key={i} type="button" className="choice" onClick={() => submit(i)}><Bi hide>{sit.options[i].t}</Bi></button>))}
    </div>
  );
}

function Gap({ sit, submit, hint }) {
  const [v, setV] = useState('');
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (v.trim()) submit(v); }}>
      <p className="title-2 sentence">{sit.before} <input aria-label="Missing word" value={v} onChange={(e) => setV(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck="false" maxLength={24} />{/^[,.:;]/.test(sit.after) ? '' : ' '}{sit.after}</p>
      {hint && <p className="caption-1">{sit.hint}</p>}
      <Check disabled={!v.trim()} />
    </form>
  );
}

function Listening({ sit, submit, hint }) {
  const [values, setValues] = useState(sit.fields.map(() => ''));
  const [transcript, setTranscript] = useState(false);
  const show = transcript || !canSpeak;
  const set = (i, v) => setValues(values.map((x, j) => (j === i ? v : x)));
  return (
    <form onSubmit={(e) => { e.preventDefault(); submit({ values, transcript: transcript && canSpeak }); }}>
      <div className="inline">
        <ListenButton text={sit.script} />
        {!show && <button type="button" className="btn text" onClick={() => setTranscript(true)}><Bi>Read transcript</Bi></button>}
      </div>
      {!show && <p className="caption-2 muted">Reading the transcript limits this task to 70%.<Th text="ถ้าเปิดอ่านบทพูดจะได้คะแนนสูงสุด 70%" /></p>}
      {show && <p className="notice body-3">{sit.script}</p>}
      <div className="fields">{sit.fields.map((f, i) => (
        <fieldset key={f.label}>
          <legend className="title-4"><Bi>{f.label}</Bi></legend>
          {f.options
            ? <div className="chips">{f.options.map((op) => <label key={op} className={values[i] === op ? 'on' : ''}><input type="radio" name={`${sit.id}${i}`} checked={values[i] === op} onChange={() => set(i, op)} />{op}</label>)}</div>
            : <input aria-label={f.label} value={values[i]} onChange={(e) => set(i, e.target.value)} autoComplete="off" spellCheck="false" maxLength={24} />}
          {hint && i === 0 && <small className="muted">Starts with “{f.answer[0].toUpperCase()}”</small>}
        </fieldset>
      ))}</div>
      <Check disabled={values.some((v) => !v.trim())} />
    </form>
  );
}

function Match({ sit, seed, submit, hint }) {
  const defs = useMemo(() => E.shuffle(sit.pairs.map((p) => p[1]), `${seed}${sit.id}`), [sit, seed]);
  const [m, setM] = useState({});
  return (
    <form onSubmit={(e) => { e.preventDefault(); submit(m); }}>
      {sit.pairs.map(([w, d], i) => (
        <label key={w} className="pair"><b>{w}</b>
          <select value={m[w] ?? ''} onChange={(e) => setM({ ...m, [w]: e.target.value })}>
            <option value="" disabled>Choose a use</option>
            {defs.map((x) => <option key={x}>{x}</option>)}
          </select>
          {hint && i === 0 && <small className="muted">{d}</small>}
        </label>
      ))}
      <Check disabled={Object.keys(m).length < sit.pairs.length} />
    </form>
  );
}

function Order({ sit, seed, submit, hint }) {
  const [list, setList] = useState(() => {
    const l = E.shuffle(sit.items, `${seed}${sit.id}`);
    return l.every((x, i) => x === sit.items[i]) ? l.reverse() : l;
  });
  const move = (i, d) => {
    const l = [...list];
    [l[i], l[i + d]] = [l[i + d], l[i]];
    setList(l);
  };
  return (
    <form onSubmit={(e) => { e.preventDefault(); submit(list); }}>
      <p className="body-5"><Bi>{sit.prompt}</Bi></p>
      <ol className="order">
        {list.map((x, i) => (
          <li key={x}><span className="num">{i + 1}</span><Bi hide>{x}</Bi>
            <span className="moves">
              <button type="button" className="btn-icon" aria-label={`Move up: ${x}`} disabled={!i} onClick={() => move(i, -1)}><ArrowUp size={16} aria-hidden="true" /></button>
              <button type="button" className="btn-icon" aria-label={`Move down: ${x}`} disabled={i === list.length - 1} onClick={() => move(i, 1)}><ArrowDown size={16} aria-hidden="true" /></button>
            </span>
          </li>
        ))}
      </ol>
      {hint && <p className="caption-2 muted">First: <Bi hide>{sit.items[0]}</Bi></p>}
      <Check />
    </form>
  );
}

const KINDS = { choice: Choice, gap: Gap, listen: Listening, match: Match, order: Order };
export default function Exercise(props) {
  const Kind = KINDS[props.sit.type];
  return <Kind {...props} />;
}
