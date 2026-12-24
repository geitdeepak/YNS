import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';
import ChatPanel from '../../components/ChatPanel';
import { AdminHeader } from './AdminLayout';
import { SaveBar, StatusBadge, Toggle, useFlash } from './common';
import { RankedBars } from './Visitors';
import { useDraft } from './SettingsPages';
import { useData } from '../../state/DataContext';
import { useAuth } from '../../state/AuthContext';
import { initials, timeAgo, waHref } from '../../lib/utils';

const DAY = 86400000;
const CHAT_SOURCES = ['Chatbot', 'WhatsApp'];
const DELAYS = [0, 4, 8, 15];

/* "919582789928" → "+91 95827 89928" (Indian numbers); other countries just get a leading +. */
function prettyNumber(d = '') {
  if (/^91\d{10}$/.test(d)) return `+91 ${d.slice(2, 7)} ${d.slice(7)}`;
  return d ? `+${d}` : '';
}
const waProblem = (d = '') => {
  if (!d) return 'Add the WhatsApp Business number.';
  if (/\D/.test(d)) return 'Use digits only — no spaces, + or dashes.';
  if (d.length < 10 || d.length > 15) return 'That doesn’t look like a full number with country code (e.g. 919876543210).';
  if (d.length === 10) return 'Add the country code in front (91 for India).';
  return '';
};

function Performance({ leads }) {
  const now = Date.now();
  const inRange = (l, from, to) => { const t = now - new Date(l.at).getTime(); return t >= from * DAY && t < to * DAY; };
  const chat = leads.filter((l) => CHAT_SOURCES.includes(l.src));
  const cur = chat.filter((l) => inRange(l, 0, 30));
  const prev = chat.filter((l) => inRange(l, 30, 60));
  const all30 = leads.filter((l) => inRange(l, 0, 30)).length;
  const converted = chat.filter((l) => l.st === 'Converted').length;
  const change = cur.length - prev.length;
  const tiles = [
    ['Leads from chat', cur.length, prev.length || cur.length ? `${change > 0 ? '▲ ' : change < 0 ? '▼ ' : ''}${change === 0 ? 'Same as' : `${Math.abs(change)} ${change > 0 ? 'more than' : 'fewer than'}`} the 30 days before` : 'Last 30 days', 'chat'],
    ['Chatbot call-backs', cur.filter((l) => l.src === 'Chatbot').length, 'Asked for a call in the last 30 days', 'phone'],
    ['WhatsApp chats started', cur.filter((l) => l.src === 'WhatsApp').length, 'From the assistant, last 30 days', 'whatsapp'],
    ['Share of all leads', `${all30 ? Math.round((cur.length / all30) * 100) : 0}%`, `${converted} chat lead${converted === 1 ? '' : 's'} became clients`, 'target'],
  ];
  return (
    <div className="g4 kpis" style={{ gap: 16 }}>
      {tiles.map(([label, value, hint, icon]) => (
        <Link key={label} to="/admin/leads" className="panel kpi kpi-link">
          <span className="kpi-head">{label}<span className="kpi-ic"><Icon name={icon} size={16} /></span></span>
          <b className="kpi-value">{value}</b>
          <span className="muted" style={{ fontSize: 12 }}>{hint}</span>
        </Link>
      ))}
    </div>
  );
}

export function ChatbotSettings() {
  const { leads } = useData();
  const { can, scopeLeads } = useAuth();
  const myLeads = can('leads') ? scopeLeads(leads) : [];
  const { draft, setDraft, dirty, save, reset } = useDraft(['chatEnabled', 'whatsapp', 'waMessage', 'chatGreeting', 'chatGreetingHi', 'enquiryPopup', 'enquiryPopupDelay']);
  const [flash, setFlash] = useFlash();
  const [greetLang, setGreetLang] = useState('en');
  const [restart, setRestart] = useState(0);
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState('settings'); // phones only: settings | preview | activity
  const put = (patch) => setDraft({ ...draft, ...patch });
  const waErr = waProblem(draft.whatsapp);
  const link = waHref(draft.whatsapp, draft.waMessage);
  const delay = draft.enquiryPopupDelay ?? 4;

  const doSave = () => {
    if (waErr) return setFlash('Fix the WhatsApp number before saving');
    if (!draft.chatGreeting?.trim()) return setFlash('The English greeting can’t be empty');
    save({ whatsapp: draft.whatsapp.trim() });
    setFlash('Saved — live on the website');
    return undefined;
  };

  const chatLeads = leads.filter((l) => CHAT_SOURCES.includes(l.src)).sort((a, b) => b.at.localeCompare(a.at));
  // Names and messages only for people who may see those leads.
  const myChatLeads = chatLeads.filter((l) => myLeads.includes(l));
  const topics = Object.entries(chatLeads.reduce((m, l) => ({ ...m, [l.s]: (m[l.s] || 0) + 1 }), {}))
    .sort((a, b) => b[1] - a[1]).slice(0, 6).map(([s, n]) => ({ key: s, name: s, visits: n }));
  const greetKey = greetLang === 'en' ? 'chatGreeting' : 'chatGreetingHi';

  return (
    <>
      <AdminHeader title="Chatbot & WhatsApp" subtitle="How the assistant greets visitors, and where WhatsApp chats go">
        <button type="button" className="btn btn-navy btn-sm hide-sm" disabled={!dirty} onClick={doSave}>Save changes</button>
      </AdminHeader>

      <div className={`cb-page tab-${tab}`}>
      <div className="seg cb-tabs show-sm" role="tablist" aria-label="Sections">
        {[['settings', 'Settings'], ['preview', 'Preview'], ['activity', 'Activity']].map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{l}</button>
        ))}
      </div>

      <div className="status-strip cb-settings">
        <span className={`status-pill${draft.chatEnabled ? ' on' : ''}`}><i />Assistant {draft.chatEnabled ? 'on' : 'off'}</span>
        <span className={`status-pill${draft.enquiryPopup !== false ? ' on' : ''}`}><i />Pop-up {draft.enquiryPopup !== false ? `after ${delay}s` : 'off'}</span>
        <span className={`status-pill${waErr ? ' warn' : ' on'}`}><i />WhatsApp {waErr ? 'needs a valid number' : prettyNumber(draft.whatsapp)}</span>
      </div>

      <div className="cb-activity"><Performance leads={leads} /></div>

      <div className="row wrap gap-20" style={{ alignItems: 'flex-start' }}>
        <div className="stack gap-20" style={{ flex: '999 1 440px', minWidth: 0 }}>
          <section className="panel cb-settings">
            <div className="panel-head"><span className="stack gap-6"><h2>On the website</h2><span className="muted" style={{ fontSize: 13 }}>What new visitors see</span></span></div>
            <div className="setting-list">
              <Toggle checked={!!draft.chatEnabled} onChange={(v) => put({ chatEnabled: v })} label="Floating assistant button"
                hint="The chat bubble in the corner of every page. The home page assistant and the /assistant page stay available either way." />
              <Toggle checked={draft.enquiryPopup !== false} onChange={(v) => put({ enquiryPopup: v })} label="Open “Tell us what you need” automatically"
                hint="Every time someone opens or refreshes the website, after the disclaimer. Once closed or sent, it stays away while they browse other pages.">
                {draft.enquiryPopup !== false && (
                  <span className="row wrap gap-10" style={{ marginTop: 10, alignItems: 'center' }}>
                    <span className="muted" style={{ fontSize: 13 }}>Open after</span>
                    <span className="seg seg-sm" role="group" aria-label="Open after">
                      {DELAYS.map((d) => <button key={d} type="button" className={delay === d ? 'on' : ''} aria-pressed={delay === d} onClick={() => put({ enquiryPopupDelay: d })}>{d === 0 ? 'At once' : `${d}s`}</button>)}
                    </span>
                    {!DELAYS.includes(delay) && <span className="muted" style={{ fontSize: 13 }}>({delay}s)</span>}
                  </span>
                )}
              </Toggle>
            </div>
          </section>

          <section className="panel panel-pad stack gap-14 cb-settings">
            <span className="row gap-10"><span className="wa-dot"><Icon name="whatsapp" size={18} /></span><span className="stack gap-6"><h2 style={{ fontSize: 18 }}>WhatsApp</h2><span className="muted" style={{ fontSize: 13 }}>Every WhatsApp button on the site opens a chat with this number</span></span></span>
            <label className="field"><span>WhatsApp Business number <span className="muted" style={{ fontWeight: 400 }}>— country code + number, digits only</span></span>
              <input className="input" inputMode="numeric" value={draft.whatsapp} aria-invalid={!!waErr} onChange={(e) => put({ whatsapp: e.target.value.replace(/[\s+()-]/g, '') })} placeholder="919876543210" />
              {waErr ? <span className="error-text">{waErr}</span> : <span className="muted" style={{ fontSize: 13 }}>Visitors will chat with <b>{prettyNumber(draft.whatsapp)}</b></span>}
            </label>
            <label className="field"><span>First message, pre-filled for the visitor</span>
              <textarea className="input" rows={2} maxLength={300} value={draft.waMessage || ''} onChange={(e) => put({ waMessage: e.target.value })} placeholder="Hello, I would like to contact Y&S Legal." />
              <span className="muted" style={{ fontSize: 12, textAlign: 'right' }}>{(draft.waMessage || '').length}/300</span>
            </label>
            <div className="wa-preview" aria-label="How the chat opens on the visitor's phone">
              <span className="wa-bubble">{draft.waMessage || 'Hello'}<time>now ✓✓</time></span>
            </div>
            <div className="row wrap gap-8 wa-actions">
              <a href={waErr ? undefined : link} target="_blank" rel="noopener noreferrer" className="btn btn-wa btn-sm" aria-disabled={!!waErr} style={waErr ? { opacity: 0.5, pointerEvents: 'none' } : undefined}><Icon name="whatsapp" size={15} />Test<span className="hide-sm">&nbsp;on WhatsApp</span></a>
              <button type="button" className="btn btn-outline btn-sm" disabled={!!waErr} onClick={() => navigator.clipboard?.writeText(link).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); })}>
                <Icon name={copied ? 'check' : 'link'} size={15} />{copied ? 'Copied' : <>Copy<span className="hide-sm">&nbsp;chat</span>&nbsp;link</>}
              </button>
            </div>
            <p className="muted" style={{ fontSize: 13 }}>The chat link works anywhere — email signatures, visiting cards, Instagram bio.</p>
          </section>

          <section className="panel panel-pad stack gap-14 cb-settings">
            <div className="row wrap gap-10" style={{ justifyContent: 'space-between' }}>
              <span className="stack gap-6"><h2 style={{ fontSize: 18 }}>Assistant greeting</h2><span className="muted" style={{ fontSize: 13 }}>The first message in the chat, in the visitor’s language</span></span>
              <span className="seg seg-sm" role="group" aria-label="Language">
                <button type="button" className={greetLang === 'en' ? 'on' : ''} aria-pressed={greetLang === 'en'} onClick={() => setGreetLang('en')}>English</button>
                <button type="button" className={greetLang === 'hi' ? 'on' : ''} aria-pressed={greetLang === 'hi'} onClick={() => setGreetLang('hi')}>हिन्दी</button>
              </span>
            </div>
            <label className="field"><span className="sr">Greeting ({greetLang === 'en' ? 'English' : 'Hindi'})</span>
              <textarea className="input" rows={3} maxLength={240} lang={greetLang} value={draft[greetKey] || ''} onChange={(e) => put({ [greetKey]: e.target.value })} />
              <span className="row" style={{ justifyContent: 'space-between', fontSize: 12 }}>
                <span className="muted">{(draft[greetKey] || '').length > 160 ? 'Shorter greetings get more replies.' : 'Keep it short and friendly.'}</span>
                <span className="muted">{(draft[greetKey] || '').length}/240</span>
              </span>
            </label>
            {!draft.chatGreetingHi?.trim() && <p className="note">The Hindi greeting is empty — Hindi visitors would see a blank first message.</p>}
            <p className="note hide-sm">The assistant recognises trademarks, patents, copyright, company set-up, contracts, property/RERA and disputes. It never gives legal advice — it hands visitors to a lawyer, and every hand-off becomes a lead.</p>
            <button type="button" className="btn btn-outline btn-sm show-sm" style={{ alignSelf: 'flex-start' }} onClick={() => { setTab('preview'); window.scrollTo({ top: 0 }); }}><Icon name="chat" size={15} />Try it in the preview</button>
          </section>

          <div className="row wrap gap-20 cb-activity" style={{ alignItems: 'stretch' }}>
            <section className="panel" style={{ flex: '1 1 300px', minWidth: 0 }}>
              <div className="panel-head"><span className="stack gap-6"><h2>What people ask about</h2><span className="muted" style={{ fontSize: 13 }}>All chatbot & WhatsApp leads</span></span></div>
              <div style={{ padding: '0 20px 16px' }}>
                {topics.length ? <RankedBars compact label="Service" total={chatLeads.length} rows={topics} /> : <p className="muted">No chat leads yet.</p>}
              </div>
            </section>
            {can('leads') && <section className="panel" style={{ flex: '1 1 300px', minWidth: 0 }}>
              <div className="panel-head"><h2>Latest chat leads</h2><Link to="/admin/leads" className="link-arrow" style={{ fontSize: 14 }}>All leads <Icon name="arrow" size={15} /></Link></div>
              <ul className="follow-list">
                {myChatLeads.length === 0 && <li className="muted" style={{ padding: '0 20px 16px' }}>None yet.</li>}
                {myChatLeads.slice(0, 5).map((l) => (
                  <li key={l.id}>
                    <Link to={`/admin/leads?id=${l.id}`} className="row gap-10 follow-row">
                      <span className="avatar avatar-sm">{initials(l.n)}</span>
                      <span className="stack grow" style={{ gap: 2 }}><b>{l.n}</b><span className="muted" style={{ fontSize: 12 }}>{l.s} · {l.src} · {timeAgo(l.at)}</span></span>
                      <StatusBadge s={l.st} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>}
          </div>
        </div>

        <aside className="chat-preview cb-preview" aria-label="Live preview">
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
            <span className="stack" style={{ gap: 2 }}><b>Live preview</b><span className="muted" style={{ fontSize: 12 }}>{dirty ? 'Showing your unsaved changes' : 'As visitors see it now'} · test chats don’t create leads</span></span>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setRestart((k) => k + 1)}>Restart</button>
          </div>
          <div className="chat-preview-box">
            <ChatPanel key={`${restart}-${draft.chatGreeting}-${draft.chatGreetingHi}`} compact demo override={draft} />
          </div>
          <p className="note show-sm cb-note">It recognises trademarks, patents, copyright, company set-up, contracts, property/RERA and disputes. It never gives legal advice — every hand-off to a lawyer becomes a lead.</p>
        </aside>
      </div>

      </div>

      <SaveBar dirty={dirty} onSave={doSave} onDiscard={reset} />
      {flash}
    </>
  );
}
