import { useState } from 'react';
import { AdminHeader } from './AdminLayout';
import { useFlash } from './common';
import ChatPanel from '../../components/ChatPanel';
import { useData } from '../../state/DataContext';
import { waHref } from '../../lib/utils';

function useDraft(keys) {
  const { settings, updateSettings } = useData();
  const pick = () => Object.fromEntries(keys.map((k) => [k, settings[k]]));
  const [draft, setDraft] = useState(pick);
  const dirty = keys.some((k) => JSON.stringify(draft[k]) !== JSON.stringify(settings[k]));
  return { draft, setDraft, dirty, save: (over = {}) => updateSettings({ ...draft, ...over }), reset: () => setDraft(pick()) };
}

export function ChatbotSettings() {
  const { draft, setDraft, dirty, save } = useDraft(['chatEnabled', 'whatsapp', 'chatGreeting', 'chatGreetingHi']);
  const [flash, setFlash] = useFlash();
  const [previewKey, setPreviewKey] = useState(0);
  const set = (k) => (e) => setDraft({ ...draft, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  return (
    <>
      <AdminHeader title="Chatbot & WhatsApp" subtitle="How the assistant greets visitors and where WhatsApp chats go">
        <button type="button" className="btn btn-navy btn-sm" disabled={!dirty} onClick={() => { save(); setPreviewKey((k) => k + 1); setFlash('Saved'); }}>Save changes</button>
      </AdminHeader>
      <div className="row wrap gap-20" style={{ alignItems: 'flex-start' }}>
        <section className="panel panel-pad stack gap-16" style={{ flex: '999 1 420px', minWidth: 0 }}>
          <label className="check" style={{ fontSize: 15, color: 'var(--ink)' }}>
            <input type="checkbox" checked={draft.chatEnabled} onChange={set('chatEnabled')} />
            <span><b>Show the floating assistant on the website</b><br /><span className="muted" style={{ fontSize: 13 }}>The home page assistant and /assistant page stay available.</span></span>
          </label>
          <label className="field"><span>WhatsApp Business number (with country code, digits only)</span>
            <input className="input" inputMode="numeric" value={draft.whatsapp} onChange={set('whatsapp')} placeholder="919876543210" />
          </label>
          <a href={waHref(draft.whatsapp, 'Test message from the Y&S Legal admin')} target="_blank" rel="noopener noreferrer" style={{ fontSize: 14 }}>Test this WhatsApp link →</a>
          <label className="field"><span>Greeting (English)</span><textarea className="input" rows={2} value={draft.chatGreeting} onChange={set('chatGreeting')} /></label>
          <label className="field"><span>Greeting (हिन्दी)</span><textarea className="input" rows={2} lang="hi" value={draft.chatGreetingHi} onChange={set('chatGreetingHi')} /></label>
          <p className="note">The assistant recognises trademarks, patents, copyright, company set-up, contracts, property/RERA and disputes. It never gives legal advice — it hands visitors to a lawyer, and every hand-off becomes a lead.</p>
        </section>
        <div style={{ flex: '1 1 340px', minWidth: 0, height: 560 }}>
          <ChatPanel key={previewKey} compact />
        </div>
      </div>
      {flash}
    </>
  );
}

export function Settings() {
  const { resetDemo } = useData();
  const { draft, setDraft, dirty, save } = useDraft(['phone', 'email', 'address', 'hours', 'leadAlertTo', 'alertEmail', 'alertWhatsapp', 'lawyers']);
  const [flash, setFlash] = useFlash();
  const set = (k) => (e) => setDraft({ ...draft, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  return (
    <>
      <AdminHeader title="Settings" subtitle="Firm details shown on the website, lead alerts and team">
        <button type="button" className="btn btn-navy btn-sm" disabled={!dirty} onClick={() => { const lawyers = draft.lawyers.map((x) => x.trim()).filter(Boolean); save({ lawyers }); setDraft({ ...draft, lawyers }); setFlash('Settings saved'); }}>Save changes</button>
      </AdminHeader>
      <div className="row wrap gap-20" style={{ alignItems: 'flex-start' }}>
        <section className="panel panel-pad stack gap-12" style={{ flex: '1 1 420px', minWidth: 0 }}>
          <h2 style={{ fontSize: 17 }}>Firm details</h2>
          <div className="grid-form-2">
            <label className="field"><span>Phone</span><input className="input input-sm" value={draft.phone} onChange={set('phone')} /></label>
            <label className="field"><span>Email</span><input className="input input-sm" type="email" value={draft.email} onChange={set('email')} /></label>
          </div>
          <label className="field"><span>Office address</span><input className="input input-sm" value={draft.address} onChange={set('address')} /></label>
          <label className="field"><span>Opening hours</span><input className="input input-sm" value={draft.hours} onChange={set('hours')} /></label>
        </section>
        <section className="panel panel-pad stack gap-12" style={{ flex: '1 1 320px', minWidth: 0 }}>
          <h2 style={{ fontSize: 17 }}>Lead alerts</h2>
          <label className="field"><span>Send alerts to</span><input className="input input-sm" value={draft.leadAlertTo} onChange={set('leadAlertTo')} placeholder="name or email" /></label>
          <label className="check" style={{ fontSize: 14, color: 'var(--ink)' }}><input type="checkbox" checked={draft.alertEmail} onChange={set('alertEmail')} /> Email alert for every new lead</label>
          <label className="check" style={{ fontSize: 14, color: 'var(--ink)' }}><input type="checkbox" checked={draft.alertWhatsapp} onChange={set('alertWhatsapp')} /> WhatsApp alert for every new lead</label>
          <p className="note">Alerts are sent by the backend once it is connected. Until then, new leads appear here in the dashboard.</p>
          <h2 style={{ fontSize: 17, marginTop: 8 }}>Lawyers</h2>
          <label className="field"><span>One name per line (used for “Assign to” and “Author”)</span>
            <textarea className="input input-sm" rows={4} value={draft.lawyers.join('\n')} onChange={(e) => setDraft({ ...draft, lawyers: e.target.value.split('\n').map((x) => x.trimStart()).filter((x, i, a) => x || i === a.length - 1) })} />
          </label>
        </section>
      </div>
      <section className="panel panel-pad stack gap-10">
        <h2 style={{ fontSize: 17 }}>Demo data</h2>
        <p className="muted" style={{ fontSize: 14 }}>This build stores data in this browser only. Resetting restores the sample leads, publications and subscribers.</p>
        <button type="button" className="btn btn-danger btn-sm" style={{ alignSelf: 'flex-start' }}
          onClick={() => { if (window.confirm('Reset all demo data? Your changes in this browser will be lost.')) { resetDemo(); window.location.reload(); } }}>Reset demo data</button>
      </section>
      {flash}
    </>
  );
}
