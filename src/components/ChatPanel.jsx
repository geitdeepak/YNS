import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';
import { useData } from '../state/DataContext';
import { useUI } from '../state/UIContext';
import { BOT_TEXT, detectInfo, detectIntent, wantsLawyer } from '../lib/chatbot';
import { isEmail, isPhone, waHref } from '../lib/utils';

/*
 * The assistant. Used inline on the home page, as a floating popover, and full screen at /assistant.
 * Stages: start → (ask follow-up) → offer → form → done
 */
export default function ChatPanel({ seed = null, onClose, compact = false, override = null, demo = false }) {
  const data = useData();
  // Admin preview: show unsaved settings and never create real leads.
  const settings = override ? { ...data.settings, ...override } : data.settings;
  const addLead = demo ? () => {} : data.addLead;
  const { t, native, noTr } = useUI();
  const B = BOT_TEXT[native];
  const greeting = native === 'hi' ? settings.chatGreetingHi : settings.chatGreeting;

  const [msgs, setMsgs] = useState([{ from: 'bot', html: greeting }]);
  const [stage, setStage] = useState('start');
  const [intent, setIntent] = useState(null);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', email: '', consent: false });
  const [formErr, setFormErr] = useState('');
  const bodyRef = useRef(null);
  const seeded = useRef(false);

  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, typing, stage]);

  const lawyerWord = intent?.lawyer?.[native] || (native === 'hi' ? 'वकील' : 'lawyer');
  const userText = () => msgs.filter((m) => m.from === 'me').map((m) => m.text).join(' / ');

  // `link` (optional) is shown as an in-app link under the last line.
  const botSay = (lines, nextStage, link) => {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, ...lines.map((html, i) => ({ from: 'bot', html, link: i === lines.length - 1 ? link : undefined }))]);
      if (nextStage) setStage(nextStage);
    }, 550);
  };

  const handle = (text) => {
    const clean = text.trim();
    if (!clean || typing) return;
    setMsgs((m) => [...m, { from: 'me', text: clean }]);
    setInput('');

    if (stage === 'ask') return botSay([B.handoff], 'form');
    if (stage === 'offer' && /^(yes|हाँ)/i.test(clean)) return botSay([B.handoff], 'form');

    const found = detectIntent(clean);
    if (found) {
      setIntent(found);
      const link = found.page && { to: `/practice-areas/${found.page}`, label: B.readMore };
      if (found.followUp) return botSay([found.reply[native]], 'ask', link);
      return botSay([`${found.reply[native]} ${B.offer(found.lawyer[native])}`], 'offer', link);
    }
    if (wantsLawyer(clean)) return botSay([B.handoff], 'form');
    const info = detectInfo(clean);
    if (info) return botSay([info[native](settings)], info.offer ? 'offer' : 'start');
    return botSay([B.fallback], 'offer');
  };

  // A question typed into the hero search opens the chat with it.
  useEffect(() => {
    if (seed && !seeded.current) { seeded.current = true; handle(seed); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed]);

  const openWhatsApp = () => {
    const summary = `Hello ${settings.firmName}, ${userText() || 'I would like to talk to a lawyer.'}`;
    window.open(waHref(settings.whatsapp, summary), '_blank', 'noopener');
    addLead({ n: form.name || 'WhatsApp visitor', p: form.phone, s: intent?.service || 'Something else', src: 'WhatsApp', m: userText() || 'Started a WhatsApp chat from the assistant.' });
    setMsgs((m) => [...m, { from: 'bot', html: B.waOpened }]);
  };

  const submitLead = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setFormErr('Please enter your name.');
    if (!isPhone(form.phone)) return setFormErr('Please enter a valid mobile number.');
    if (form.email.trim() && !isEmail(form.email)) return setFormErr('Please check your email address, or leave it empty.');
    if (!form.consent) return setFormErr('Please agree to the Privacy Notice so we can call you.');
    setFormErr('');
    addLead({ n: form.name.trim(), p: form.phone.trim(), e: form.email.trim().toLowerCase(), s: intent?.service || 'Something else', src: 'Chatbot', m: userText() || 'Requested a call back from the assistant.' });
    setStage('done');
    botSay([B.done(form.name.trim().split(' ')[0])]);
  };

  const quick = stage === 'start' ? t.chips
    : stage === 'ask' ? intent?.followUp?.[native] || []
      : stage === 'offer' ? [t.yesCall, t.continueWa] : [];

  return (
    <section aria-label={t.chatTitle} translate={noTr.translate} className={`chat ${noTr.className || ''}`}>
      <div className="chat-head">
        <span className="chat-avatar">Y&amp;S</span>
        <div className="grow stack">
          <span className="display" style={{ fontWeight: 700, fontSize: 16 }}>{t.chatTitle}</span>
          <span style={{ fontSize: 12 }} className="muted">{compact ? t.chatStatus : 'Online · English & हिन्दी'}</span>
        </div>
        <a href={waHref(settings.whatsapp, settings.waMessage)} target="_blank" rel="noopener noreferrer" aria-label="Continue on WhatsApp" className="icon-btn" style={{ background: 'var(--wa)', color: 'var(--wa-ink)', border: 0, width: 40, height: 40, flexBasis: 40 }}>
          <Icon name="whatsapp" size={20} />
        </a>
        {onClose && <button type="button" className="icon-btn" style={{ width: 40, height: 40, flexBasis: 40 }} onClick={onClose} aria-label="Close chat"><Icon name="close" size={16} /></button>}
      </div>

      <div className="chat-body" ref={bodyRef} aria-live="polite">
        {msgs.map((m, i) => (m.from === 'bot'
          // Bot text comes from our own templates (never from user input), so it is safe to render as HTML.
          ? (
            <div key={i} className="bubble bot">
              <span dangerouslySetInnerHTML={{ __html: m.html }} />
              {m.link && <Link to={m.link.to} onClick={onClose} style={{ display: 'block', marginTop: 6, fontWeight: 600 }}>{m.link.label} →</Link>}
            </div>
          )
          : <div key={i} className="bubble me">{m.text}</div>))}
        {typing && <div className="bubble bot"><span className="typing" aria-label="Typing"><i /><i /><i /></span></div>}

        {!typing && quick.length > 0 && (
          <div className="row wrap gap-6">
            {quick.map((q) => (
              <button key={q} type="button" className="chip chip-sm" onClick={() => (q === t.continueWa ? openWhatsApp() : handle(q))}>{q}</button>
            ))}
          </div>
        )}

        {!typing && stage === 'form' && (
          <form className="lead-card" onSubmit={submitLead} noValidate>
            <b className="display">{B.form(lawyerWord)}</b>
            <div className="row gap-8 wrap">
              <input className="input input-sm grow" style={{ flexBasis: 140 }} aria-label="Your name" placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input className="input input-sm grow" style={{ flexBasis: 140 }} aria-label="Mobile number" placeholder="Mobile number" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <input className="input input-sm grow" style={{ flexBasis: '100%' }} type="email" inputMode="email" autoCapitalize="off" spellCheck={false} autoComplete="email" aria-label="Email (optional)" placeholder="Email (optional)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <label className="check" style={{ fontSize: 12 }}>
              <input type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} />
              <span>I agree to be contacted about this query as described in the <Link to="/legal/privacy">Privacy Notice</Link>.</span>
            </label>
            {formErr && <p className="error-text" role="alert">{formErr}</p>}
            <div className="row gap-8 wrap">
              <button type="submit" className="btn btn-primary btn-sm grow">Request a call back</button>
              <button type="button" className="btn btn-wa btn-sm grow" onClick={openWhatsApp}>WhatsApp</button>
            </div>
          </form>
        )}
      </div>

      <form className="chat-form" onSubmit={(e) => { e.preventDefault(); handle(input); }}>
        <label className="sr" htmlFor={`chat-in-${compact ? 'c' : 'f'}`}>{t.chatPlaceholder}</label>
        <input id={`chat-in-${compact ? 'c' : 'f'}`} placeholder={t.chatPlaceholder} value={input} onChange={(e) => setInput(e.target.value)} autoComplete="off" />
        <button type="submit" className="send-btn" aria-label="Send"><Icon name="arrow" stroke={2} /></button>
      </form>
      <p className="chat-disclaimer">{t.chatDisclaimer}</p>
    </section>
  );
}
