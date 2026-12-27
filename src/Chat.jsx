// Book by chatting (owner, 25 Dec 2026): a short, natural conversation beside the normal form, never instead of it.
// Type, tap or talk: each reply comes with the next thing to tap where tapping is quicker. The price is the same as the
// form's; "Book and pay" opens the normal checkout with everything filled in. "Talk to a person" is always there.
// The page only shows what the server says: it never works out a price or books anything itself.
import { useEffect, useRef, useState } from 'react';
import { ADDONS, addonsFor, money } from './pricing.js';
import { api, WHATSAPP_URL } from './api.js';
import { track } from './track';
import { shrink } from './shrink.js';

const KEEP = 'cleaniqo_chat';
const TIMES = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];
const SIZES = [['house_share', 'Room in a house share'], ['studio', 'Studio'], ['one_bed', '1 bed'], ['two_bed', '2 bed'], ['three_bed', '3 bed'], ['four_bed', '4 bed'], ['five_bed', '5 bed'], ['six_bed', '6 bed']];

const london = (offset) => {
  const d = new Date(Date.now() + offset * 86400000);
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(d);   // YYYY-MM-DD
};
const clock = (n) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
const dayLabel = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });

function load() { try { return JSON.parse(sessionStorage.getItem(KEEP) || 'null'); } catch (_) { return null; } }
function keep(v) { try { if (v) sessionStorage.setItem(KEEP, JSON.stringify(v)); else sessionStorage.removeItem(KEEP); } catch (_) { /* private mode */ } }

/** The quick taps under the latest reply, chosen by what the conversation still needs. */
function Controls({ next, state, onSet, busy }) {
  const [pc, setPc] = useState('');
  const [picked, setPicked] = useState({});
  if (!next) return null;
  const chip = (label, patch, key) => <button key={key || label} type="button" className="chip" disabled={busy} onClick={() => onSet(patch, label)}>{label}</button>;
  switch (next.control) {
    case 'service': return <div className="chips">{(next.options?.choices || []).map(([k, l]) => chip(l, { service: k }, k))}</div>;
    case 'size': return <div className="chips">{SIZES.map(([k, l]) => chip(l, { size: k }, k))}</div>;
    case 'count': return <div className="chips">{[1, 2, 3, 4, 5].map((n) => chip(String(n), { baths: n }))}</div>;
    case 'items': {
      const opts = addonsFor('specialist').flatMap((t) => t.options.map((o) => ({ key: o.key, label: t.options.length === 1 ? t.label : `${t.label}: ${o.label}` })));
      const n = Object.values(picked).filter(Boolean).length;
      return (
        <div className="chips">
          {opts.map((o) => (
            <button key={o.key} type="button" className="chip" aria-pressed={picked[o.key] ? 'true' : 'false'} disabled={busy}
              onClick={() => setPicked((x) => ({ ...x, [o.key]: !x[o.key] }))}>{o.label}</button>
          ))}
          <button type="button" className="chip chip--go" disabled={busy || !n}
            onClick={() => onSet({ addons: Object.fromEntries(Object.keys(picked).filter((k) => picked[k]).map((k) => [k, 1])) }, opts.filter((o) => picked[o.key]).map((o) => o.label).join(', '))}>
            Done{n ? ` (${n})` : ''}
          </button>
        </div>
      );
    }
    case 'rooms': {
      // Chosen rooms (owner, 27 Dec 2026): regular or deep for each room, the same prices as the form's room picker.
      const opts = addonsFor('rooms').find((t) => t.chooser)?.options || [];
      const types = [...new Map(opts.map((o) => [o.type, o.name])).entries()];
      const n = Object.values(picked).reduce((a, x) => a + (Number(x) || 0), 0);
      const put = (key, v) => setPicked((x) => { const y = { ...x, [key]: Math.max(0, Math.min(10, v)) }; if (!y[key]) delete y[key]; return y; });
      const said = opts.filter((o) => picked[o.key] > 0).map((o) => `${picked[o.key] > 1 ? `${picked[o.key]} × ` : ''}${o.name.toLowerCase()} (${o.level})`).join(', ');
      return (
        <div className="chatrooms">
          {types.map(([type, name]) => (
            <div className="chatroom" key={type}>
              <b>{name}</b>
              {['regular', 'deep'].map((lv) => {
                const o = opts.find((x) => x.type === type && x.level === lv);
                const v = picked[o.key] || 0;
                return (
                  <span className="chatroom__lv" key={lv}>
                    <small>{lv === 'deep' ? 'Deep' : 'Regular'} {money(o.price)}</small>
                    <span className="stp stp--sm">
                      <button type="button" aria-label={`Fewer: ${name}, ${lv}`} disabled={busy || v <= 0} onClick={() => put(o.key, v - 1)}>−</button>
                      <span aria-live="polite">{v}</span>
                      <button type="button" aria-label={`More: ${name}, ${lv}`} disabled={busy || v >= 10} onClick={() => put(o.key, v + 1)}>+</button>
                    </span>
                  </span>
                );
              })}
            </div>
          ))}
          <button type="button" className="chip chip--go" disabled={busy || !n} onClick={() => onSet({ addons: picked }, said)}>
            {n ? `Done (${n} room${n > 1 ? 's' : ''})` : 'Choose at least one room'}
          </button>
        </div>
      );
    }
    case 'postcode':
      return (
        <form className="chips" onSubmit={(e) => { e.preventDefault(); if (pc.trim()) onSet({ postcode: pc.trim() }, pc.trim().toUpperCase()); }}>
          <input className="inp inp--pc chat__pc" value={pc} onChange={(e) => setPc(e.target.value.toUpperCase())} placeholder="e.g. SE5 8JA" autoComplete="postal-code" aria-label="Postcode" />
          <button type="submit" className="chip chip--go" disabled={busy || pc.trim().length < 5}>OK</button>
        </form>
      );
    case 'date':
      return (
        <div className="chips">
          {[1, 2, 3, 4, 5, 6, 7].map((o) => { const iso = london(o); return chip(dayLabel(iso), { day: iso }, iso); })}
          <label className="chip chip--date">Another day
            <input type="date" min={london(1)} max={london(120)} onChange={(e) => e.target.value && onSet({ day: e.target.value }, dayLabel(e.target.value))} />
          </label>
        </div>
      );
    case 'time': return <div className="chips">{TIMES.map((t) => chip(t, { time: t }))}</div>;
    default: return null;
  }
}

/** Postcode, day and time together, on the price card (27 Dec 2026: fewer steps). Sends what's filled in at once. */
function WhenWhere({ state, missing, onSet, getTimes, busy }) {
  const [pc, setPc] = useState(state.postcode || '');
  const [day, setDay] = useState(state.day || '');
  const [time, setTime] = useState(state.time || '');
  const pcOk = /^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i.test(pc.trim());
  // Real start times (192): once there's a postcode and a day, which times a cleaner can actually do.
  const [avail, setAvail] = useState(null);   // { time: status } or null while unknown
  useEffect(() => {
    if (!getTimes || !pcOk || !day) { setAvail(null); return undefined; }
    let off = false;
    getTimes(day, pc.trim()).then((r) => { if (!off) setAvail(r && r.checked ? Object.fromEntries(r.times.map((x) => [x.time, x.status])) : null); }).catch(() => { if (!off) setAvail(null); });
    return () => { off = true; };
  }, [day, pcOk && pc.trim().toUpperCase()]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (avail && time && avail[time] === 'unavailable') setTime(''); }, [avail]);   // eslint-disable-line react-hooks/exhaustive-deps
  const full = avail && TIMES.every((t) => avail[t] === 'unavailable');
  const ready = pcOk && day && time;
  const send = () => {
    const patch = {};
    if (pc.trim() && pc.trim().toUpperCase() !== state.postcode) patch.postcode = pc.trim();
    if (day && day !== state.day) patch.day = day;
    if (time && time !== state.time) patch.time = time;
    if (Object.keys(patch).length) onSet(patch, [pc.trim().toUpperCase(), day && dayLabel(day), time].filter(Boolean).join(', '));
  };
  return (
    <div className="ww" role="group" aria-label="When and where">
      <p className="qcard__h">When and where</p>
      <label className="lbl" htmlFor="ww-pc">Postcode</label>
      <input id="ww-pc" className="inp inp--pc" value={pc} onChange={(e) => setPc(e.target.value.toUpperCase())} placeholder="e.g. SE5 8JA" autoComplete="postal-code" />
      <span className="lbl">Day</span>
      <div className="chips">
        {[1, 2, 3, 4, 5, 6, 7].map((o) => { const iso = london(o); return <button key={iso} type="button" className="chip" aria-pressed={day === iso ? 'true' : 'false'} onClick={() => setDay(iso)}>{dayLabel(iso)}</button>; })}
        <label className="chip chip--date">{day && ![1, 2, 3, 4, 5, 6, 7].some((o) => london(o) === day) ? dayLabel(day) : 'Another day'}
          <input type="date" min={london(1)} max={london(120)} onChange={(e) => e.target.value && setDay(e.target.value)} />
        </label>
      </div>
      <span className="lbl">Start time</span>
      <div className="chips">{TIMES.map((t) => {
        const st = avail && avail[t];
        return (
          <button key={t} type="button" className={`chip${st === 'requires_confirmation' ? ' chip--maybe' : ''}`} aria-pressed={time === t ? 'true' : 'false'}
            disabled={st === 'unavailable'} onClick={() => setTime(t)}>
            {t}{st === 'unavailable' ? <small> full</small> : st === 'requires_confirmation' ? <small> to confirm</small> : null}
          </button>
        );
      })}</div>
      {full && <p className="qcard__why">That day is fully booked. Try another day, or tap “Talk to a person” and we’ll see what we can do.</p>}
      {avail && !full && Object.values(avail).some((x) => x === 'requires_confirmation') && <p className="qcard__why">“To confirm”: we’ll confirm the time with you after booking.</p>}
      <button type="button" className="btn" disabled={busy || !ready} onClick={send}>
        {ready ? 'Continue' : missing.includes('postcode') && !pcOk ? 'Add your postcode' : !day ? 'Pick a day' : 'Pick a time'}
      </button>
    </div>
  );
}

/** "Is yours like one of these?" Real photos for what they described (Unsplash, credited as its rules ask), and the item it matches. */
function LookCard({ look, state, onSet, onFile, busy, onDone, onChosen }) {
  const file = useRef(null);
  const have = look.item && (state?.addons || {})[look.item.key] > 0;
  return (
    <div className="look" role="group" aria-label="Examples">
      {look.source === 'unsplash' ? (
        // Credit on the photos (owner, 27 Dec: "how a lot of apps do it"): each photographer's name in the corner of their
        // photo, linked to their Unsplash profile, and "Unsplash" on the last one. Always visible, as Unsplash requires.
        <div className="look__row">
          {look.photos.map((p, i) => (
            <figure key={i} className="look__img">
              <img src={p.src} alt={p.alt} loading="lazy" />
              <figcaption className="look__by"><a href={p.link} target="_blank" rel="noopener noreferrer">{p.by}</a></figcaption>
              {i === look.photos.length - 1 && <a className="look__src" href={look.source_link} target="_blank" rel="noopener noreferrer" aria-label="Photos on Unsplash">Unsplash</a>}
            </figure>
          ))}
        </div>
      ) : (
        <>
          <div className="look__row">
            {look.photos.map((p, i) => (
              <a key={i} className="look__img" href={p.link} target="_blank" rel="noopener noreferrer"><img src={p.src} alt={p.alt} loading="lazy" /></a>
            ))}
          </div>
          <p className="look__credit">{look.credit}: {look.photos.map((p, i) => <span key={i}>{i ? ', ' : ''}<a href={p.link} target="_blank" rel="noopener noreferrer">{p.by}</a></span>)}</p>
        </>
      )}
      {look.item && <p className="look__item">{look.item.label}: <b>{money(look.item.price)}</b></p>}
      {look.note && <p className="look__item">{look.note}.</p>}
      <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ''; onDone(); }} />
      <div className="chips">
        {look.item && <button type="button" className="chip chip--go" disabled={busy}
          onClick={() => { if (!have) onSet({ addons: { [look.item.key]: 1 } }, 'Yes, like this'); if (look.photos[0]?.chosen) onChosen?.(look.photos[0].chosen); onDone(); }}>Yes, like this</button>}
        <button type="button" className="chip" disabled={busy} onClick={() => file.current?.click()}>{look.item ? 'Not quite: send a photo' : 'Send a photo'}</button>
      </div>
    </div>
  );
}

const SIZE_ORDER = ['house_share', 'studio', 'one_bed', 'two_bed', 'three_bed', 'four_bed', 'five_bed', 'six_bed'];
const tileOf = (key) => ADDONS.find((t) => t.options.some((o) => o.key === key));
const countable = (key) => /^(pick|room|bedroom)_/.test(key) || tileOf(key)?.pick === 'count';

/** − / + on the card: the price updates as they tap (owner, 27 Dec 2026: an interactive chat). */
function Step({ label, value, onDown, onUp, busy, min = 0, max = 10 }) {
  return (
    <span className="stp stp--sm" role="group" aria-label={label}>
      <button type="button" aria-label={`Fewer: ${label}`} disabled={busy || value <= min} onClick={onDown}>−</button>
      <span aria-live="polite">{value}</span>
      <button type="button" aria-label={`More: ${label}`} disabled={busy || value >= max} onClick={onUp}>+</button>
    </span>
  );
}

function QuoteCard({ quote, draft, onSet, onBook, onForm, getTimes, busy }) {
  const need = (draft?.missing || []).filter((f) => ['postcode', 'day', 'time'].includes(f));
  const st = draft?.state || {};
  const whole = ['regular', 'deep', 'end_of_tenancy'].includes(st.service);
  const si = SIZE_ORDER.indexOf(st.size);
  const setQty = (key, n, name) => onSet({ addons: { [key]: Math.max(0, n) } }, n > 0 ? `${name}: ${n}` : `No ${name.toLowerCase()}`);
  return (
    <div className="qcard">
      <p className="qcard__h">How your price is worked out</p>
      {whole && si >= 0 && (
        <div className="qcard__edit">
          <span>Bedrooms <Step label="bedrooms" value={Math.max(si - 1, 0)} min={0} max={6} busy={busy}
            onDown={() => onSet({ size: SIZE_ORDER[si - 1] }, SIZE_ORDER[si - 1] === 'studio' ? 'Studio' : `${si - 2} bedroom${si - 2 === 1 ? '' : 's'}`)}
            onUp={() => onSet({ size: SIZE_ORDER[si + 1] }, `${si} bedroom${si === 1 ? '' : 's'}`)} /></span>
          <span>Bathrooms <Step label="bathrooms" value={st.baths || 1} min={1} max={5} busy={busy}
            onDown={() => onSet({ baths: (st.baths || 1) - 1 }, `${(st.baths || 1) - 1} bathroom${(st.baths || 1) - 1 === 1 ? '' : 's'}`)}
            onUp={() => onSet({ baths: (st.baths || 1) + 1 }, `${(st.baths || 1) + 1} bathrooms`)} /></span>
        </div>
      )}
      {quote.lines.map((l, i) => {
        const item = l.key && !['base', 'bathrooms'].includes(l.key) && tileOf(l.key);
        return (
          <div key={i} className="qcard__row">
            <div className="qcard__l"><span>{l.label}</span><span>{l.amount < 0 ? `−${money(-l.amount)}` : money(l.amount)}</span></div>
            {l.why && <p className="qcard__why">{l.why}</p>}
            {item && (countable(l.key)
              ? <Step label={l.label} value={l.qty || 1} busy={busy} onDown={() => setQty(l.key, (l.qty || 1) - 1, l.label.replace(/ × \d+$/, ''))} onUp={() => setQty(l.key, (l.qty || 1) + 1, l.label.replace(/ × \d+$/, ''))} />
              : <button type="button" className="link link--sm" disabled={busy} onClick={() => setQty(l.key, 0, l.label)}>Remove</button>)}
          </div>
        );
      })}
      {quote.suggest && quote.suggest.length > 0 && (
        <div className="qcard__add">
          <span className="lbl">Popular extras</span>
          <div className="chips">
            {quote.suggest.map((x) => (
              <button key={x.key} type="button" className="chip" disabled={busy} onClick={() => onSet({ addons: { [x.key]: 1 } }, `Add ${x.label.toLowerCase()}`)}>
                + {x.label} <small>{money(x.price)}{x.per ? ` ${x.per}` : ''}</small>
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="qcard__t"><span>Total</span><span>{money(quote.total)}</span></div>
      <p className="qcard__n">{quote.time_note} You pay on the next page, the same secure checkout as always.</p>
      {need.length > 0 && draft
        ? <WhenWhere state={draft.state} missing={need} onSet={onSet} getTimes={getTimes} busy={busy} />
        : <button type="button" className="btn" disabled={busy} onClick={onBook}>Book and pay</button>}
      <button type="button" className="link" onClick={onForm}>Change something on the form</button>
    </div>
  );
}

function Handover({ onSend, onClose, busy }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  return (
    <div className="hcard" role="dialog" aria-label="Talk to a person">
      <p><strong>Talk to a person</strong><br />Leave your name and number and the team will call you, or message us now.</p>
      <a className="btn btn--wa" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" onClick={() => track('step', { step: 'chat_whatsapp' })}>Message us on WhatsApp</a>
      <label className="lbl" htmlFor="ho-n">Your name</label>
      <input id="ho-n" className="inp" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      <label className="lbl" htmlFor="ho-p">Phone</label>
      <input id="ho-p" className="inp" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="07123 456789" />
      <button type="button" className="btn" disabled={busy || name.trim().length < 2 || phone.replace(/\D/g, '').length < 10} onClick={() => onSend(name, phone)}>Call me back</button>
      <button type="button" className="link" onClick={onClose}>Back to the chat</button>
    </div>
  );
}

/** The message box, laid out like the AI chat apps people already know: it grows as you type; + adds a photo or video;
 *  the microphone records a voice note; the round arrow sends (Enter sends, Shift+Enter is a new line). */
export function Composer({ text, setText, onSend, onFile, onVoice, rec, recSecs = 0, busy, ready = true, inputRef, autoFocus, placeholder = 'Message Cleaniqo…' }) {
  const fileIn = useRef(null);
  const own = useRef(null);
  const box = inputRef || own;
  const grow = (el) => { if (!el) return; el.style.height = 'auto'; el.style.height = `${Math.min(el.scrollHeight, 168)}px`; };
  useEffect(() => { if (!text) grow(box.current); }, [text]);   // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <form className="composer" onSubmit={(e) => { e.preventDefault(); onSend(); }}>
      <input ref={fileIn} type="file" accept="image/*,video/*" hidden onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ''; }} />
      {rec
        ? <div className="composer__rec" role="status"><span className="composer__dot" aria-hidden="true" />Recording {clock(recSecs)}<small>Tap the square to send</small></div>
        : (
          <textarea ref={box} className="composer__in" rows={1} value={text} placeholder={placeholder} aria-label="Message" maxLength={2000}
            enterKeyHint="send" autoFocus={autoFocus}
            onChange={(e) => { setText(e.target.value); grow(e.target); }}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); onSend(); } }} />
        )}
      <div className="composer__row">
        <button type="button" className="composer__btn" aria-label="Add a photo or video" title="Add a photo or video" onClick={() => fileIn.current?.click()} disabled={busy || !ready || !!rec}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
        </button>
        <span className="composer__gap" />
        {!text.trim() && (
          <button type="button" className={`composer__btn${rec ? ' composer__btn--rec' : ''}`} aria-label={rec ? 'Stop and send the voice note' : 'Record a voice note'}
            title={rec ? 'Stop and send' : 'Voice note'} onClick={onVoice} disabled={busy || !ready}>
            {rec
              ? <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" className="fill" /></svg>
              : <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>}
          </button>
        )}
        <button type="submit" className="composer__send" aria-label="Send" title="Send" disabled={busy || !ready || !text.trim() || !!rec}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
        </button>
      </div>
    </form>
  );
}

export default function Chat({ onClose, onForm, start }) {
  const [conv, setConv] = useState(load);              // { id, token }
  const [draft, setDraft] = useState(null);
  const [msgs, setMsgs] = useState([]);                // { who: 'me' | 'us', text }
  const [quote, setQuote] = useState(null);
  const [look, setLook] = useState(null);             // real-life examples for something they described
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [human, setHuman] = useState(false);
  const [offer, setOffer] = useState(null);           // 'photos_done' after a photo
  const [rec, setRec] = useState(null);                // the voice recorder while recording
  const end = useRef(null);
  const box = useRef(null);
  const [recSecs, setRecSecs] = useState(0);
  useEffect(() => {
    if (!rec) { setRecSecs(0); return undefined; }
    const t = setInterval(() => setRecSecs((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, [rec]);
  const convRef = useRef(conv);
  useEffect(() => { convRef.current = conv; }, [conv]);

  const us = (t) => t && setMsgs((m) => [...m, { who: 'us', text: t }]);
  const me = (t) => t && setMsgs((m) => [...m, { who: 'me', text: t }]);
  const run = async (fn) => {
    setBusy(true); setError('');
    try { await fn(); } catch (e) {
      if (/conversation has ended/i.test(e.message || '')) { keep(null); setConv(null); }
      setError(e.message || 'Something went wrong. You can use the form, or talk to us.');
    }
    setBusy(false);
  };

  // Start, or carry on after a reload.
  useEffect(() => {
    track('step', { step: 'chat_open' });
    run(async () => {
      if (conv && !start) {
        try { const r = await api.chat('get', conv); setDraft(r.draft); setQuote(r.draft.last_quote || null); us('Welcome back. Carry on where you left off.'); return; } catch (_) { keep(null); }
      }
      const r = await api.chat('start', {});
      const c = { id: r.draft.id, token: r.token };
      keep(c); setConv(c); convRef.current = c; setDraft(r.draft);
      if (!start) us(r.reply);
    }).then(() => {
      // Carry on with what they began on the start page: their words, a photo, or a voice note.
      if (!start || !convRef.current) return;
      if (start.text) say(start.text);
      else if (start.file) sendFile(start.file);
      else if (start.voice) voice();
    });
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }); }, [msgs, quote, human]);



  // A turn's answer carries the price as soon as the clean is known (27 Dec 2026): no second request for it.
  const showQuote = (r) => {
    setQuote(r.quote || null);
    if (r.quote && (!quote || quote.total !== r.quote.total)) track('price_shown', { service: r.draft?.state?.service, amount: r.quote.total.toFixed(2), detail: { path: 'chat' } });
  };

  const say = (given) => {
    const conv = convRef.current;
    const t = (given ?? text).trim(); if (!t || !conv) return;
    if (given == null) setText('');
    me(t);
    run(async () => {
      const r = await api.chat('say', { ...conv, text: t });
      setDraft(r.draft); us(r.reply); setLook(r.look || null);
      if (r.offer === 'handover') { setQuote(null); setHuman(true); return; }
      showQuote(r);
    });
  };
  const tap = (patch, label) => {
    me(label);
    run(async () => {
      const r = await api.chat('set', { ...conv, patch });
      setDraft(r.draft); us(r.reply); setLook(null);
      showQuote(r);
    });
  };
  const book = () => run(async () => {
    const r = await api.chat('book', conv);
    track('step', { step: 'chat_book', service: draft?.state?.service, amount: quote ? quote.total.toFixed(2) : undefined });
    keep(null);
    const url = new URL(r.link); url.protocol = window.location.protocol; url.host = window.location.host;   // stay on this site (and the test site on test)
    (window.top || window).location.href = url.toString();
  });
  const handover = (name, phone) => run(async () => {
    const r = await api.chat('handover', { ...conv, name, phone, reason: 'asked for a person' });
    setDraft(r.draft); setHuman(false); us(r.reply);
    track('step', { step: 'chat_handover', service: draft?.state?.service || undefined });
  });

  // A photo or short video from the camera or gallery.
  const sendFile = (file) => {
    const conv = convRef.current;
    if (!file || !conv) return;
    const kind = file.type.startsWith('video/') ? 'video' : 'photo';
    me(kind === 'video' ? '🎥 Video' : '📷 Photo');
    run(async () => {
      const send = kind === 'photo' ? (await shrink(file)) || file : file;   // a smaller JPEG, which the photo check can read
      const r = await api.chatUpload(conv, kind, send);
      us(r.reply); setOffer(r.offer || null); track('step', { step: `chat_${kind}` });
    });
  };
  // "That's all my photos": the photos are looked at and passed to a person, who confirms the price.
  const photosDone = () => {
    me('That’s all my photos'); setOffer(null);
    run(async () => {
      const r = await api.chat('photos-check', conv);
      us(r.reply); track('step', { step: r.checked ? 'chat_photo_check' : 'chat_photo_team' });
      if (r.offer === 'handover') setHuman(true);
    });
  };
  // A voice note: tap to record, tap again to send.
  const voice = async () => {
    if (rec) { rec.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const type = ['audio/webm', 'audio/mp4', 'audio/ogg'].find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
      if (!type) { stream.getTracks().forEach((t) => t.stop()); setError('Voice notes don’t work in this browser. You can type instead.'); return; }
      const r = new MediaRecorder(stream, { mimeType: type });
      const parts = [];
      r.ondataavailable = (e) => e.data.size && parts.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop()); setRec(null);
        const file = new File(parts, `voice.${type.split('/')[1]}`, { type });
        me('🎤 Voice note');
        run(async () => { const res = await api.chatUpload(convRef.current, 'voice', file); us(res.reply); track('step', { step: 'chat_voice' }); });
      };
      r.start(); setRec(r);
      setTimeout(() => r.state === 'recording' && r.stop(), 120000);   // two minutes at most
    } catch (_) { setError('We couldn’t use the microphone. You can type instead.'); }
  };

  const toForm = () => { track('step', { step: 'chat_to_form' }); keep(null); onForm(draft?.state || {}); };
  const last = msgs.length - 1;
  const done = draft?.handed_over;

  return (
    <div className="chat">
      <div className="chat__top">
        <button type="button" className="backb" onClick={onClose}>‹ Back</button>
        <strong>Chat to book</strong>
        <button type="button" className="chat__human" onClick={() => setHuman(true)} disabled={done}>Talk to a person</button>
      </div>
      <div className="chat__log" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className={m.who === 'us' ? 'turn turn--us' : 'turn turn--me'}>
            {m.who === 'us' ? <p className="turn__text">{m.text}</p> : m.text}
            {i === last && m.who === 'us' && offer === 'photos_done' && !human && !done && (
              <div className="chips"><button type="button" className="chip chip--go" disabled={busy} onClick={photosDone}>That’s all my photos</button></div>
            )}
            {i === last && m.who === 'us' && offer !== 'photos_done' && !quote && !human && !done && draft && (
              <Controls next={draft.next} state={draft.state} onSet={tap} busy={busy} />
            )}
          </div>
        ))}
        {look && !done && <LookCard look={look} state={draft?.state} onSet={tap} onFile={sendFile} onDone={() => setLook(null)} busy={busy}
          onChosen={(url) => api.chat('look-chosen', { ...convRef.current, url }).catch(() => {})} />}
        {quote && !done && <QuoteCard quote={quote} draft={draft} onSet={tap} onBook={book} onForm={toForm} busy={busy}
          getTimes={(day, postcode) => api.chat('times', { ...convRef.current, day, postcode })} />}
        {human && !done && <Handover onSend={handover} onClose={() => setHuman(false)} busy={busy} />}
        {busy && <div className="turn turn--us turn--typing" aria-label="Cleaniqo is typing"><span /><span /><span /></div>}
        {error && <div className="msg msg--amber" role="status">{error}</div>}
        <div ref={end} />
      </div>
      {!done && (
        <Composer text={text} setText={setText} onSend={() => say()} onFile={sendFile} onVoice={voice} rec={rec} recSecs={recSecs} busy={busy} ready={!!conv} inputRef={box} />
      )}
      <p className="chat__foot">Prices come from our price list, and a person checks anything from photos. <button type="button" className="chat__alt" onClick={toForm}>Book with the form instead</button></p>
    </div>
  );
}
