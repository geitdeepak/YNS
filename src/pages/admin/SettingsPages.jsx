import { useState } from 'react';
import { AdminHeader } from './AdminLayout';
import { useFlash } from './common';
import ChatPanel from '../../components/ChatPanel';
import { useData } from '../../state/DataContext';
import Icon from '../../components/Icon';
import { initials, waHref } from '../../lib/utils';

function useDraft(keys) {
  const { settings, updateSettings } = useData();
  const pick = () => Object.fromEntries(keys.map((k) => [k, settings[k]]));
  const [draft, setDraft] = useState(pick);
  const dirty = keys.some((k) => JSON.stringify(draft[k]) !== JSON.stringify(settings[k]));
  return { draft, setDraft, dirty, save: (over = {}) => updateSettings({ ...draft, ...over }), reset: () => setDraft(pick()) };
}

export function ChatbotSettings() {
  const { draft, setDraft, dirty, save } = useDraft(['chatEnabled', 'whatsapp', 'waMessage', 'chatGreeting', 'chatGreetingHi', 'enquiryPopup', 'enquiryPopupDelay']);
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
          <label className="check" style={{ fontSize: 15, color: 'var(--ink)' }}>
            <input type="checkbox" checked={draft.enquiryPopup !== false} onChange={set('enquiryPopup')} />
            <span><b>Open “Tell us what you need” automatically for new visitors</b><br /><span className="muted" style={{ fontSize: 13 }}>Appears a few seconds after the disclaimer, once per visit. If a visitor closes it, it returns on their next visit; after they submit it, it stops appearing.</span></span>
          </label>
          <label className="field" style={{ maxWidth: 260 }}><span>Open after (seconds)</span>
            <input className="input input-sm" type="number" min={0} max={60} value={draft.enquiryPopupDelay ?? 4} disabled={draft.enquiryPopup === false}
              onChange={(e) => setDraft({ ...draft, enquiryPopupDelay: Math.min(60, Math.max(0, Number(e.target.value) || 0)) })} />
          </label>
          <label className="field"><span>WhatsApp Business number (with country code, digits only)</span>
            <input className="input" inputMode="numeric" value={draft.whatsapp} onChange={set('whatsapp')} placeholder="919876543210" />
          </label>
          <label className="field"><span>Pre-filled WhatsApp message (what visitors see when the chat opens)</span>
            <input className="input" value={draft.waMessage || ''} onChange={set('waMessage')} placeholder="Hello, I would like to contact Y&S Legal." />
          </label>
          <a href={waHref(draft.whatsapp, draft.waMessage)} target="_blank" rel="noopener noreferrer" style={{ fontSize: 14 }}>Test this WhatsApp link →</a>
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
  const { draft, setDraft, dirty, save } = useDraft(['phone', 'email', 'address', 'hours', 'leadAlertTo', 'alertEmail', 'alertWhatsapp', 'lawyers', 'team', 'disclaimerEnabled']);
  const [flash, setFlash] = useFlash();
  const set = (k) => (e) => setDraft({ ...draft, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const team = draft.team || [];
  const setMember = (i, patch) => setDraft({ ...draft, team: team.map((m, j) => (j === i ? { ...m, ...patch } : m)) });
  const moveMember = (i, dir) => {
    const next = [...team];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setDraft({ ...draft, team: next });
  };
  const onSave = () => {
    const lawyers = draft.lawyers.map((x) => x.trim()).filter(Boolean);
    const cleanTeam = team.filter((m) => m.name.trim()).map((m) => ({ ...m, name: m.name.trim() }));
    save({ lawyers, team: cleanTeam });
    setDraft({ ...draft, lawyers, team: cleanTeam });
    setFlash('Settings saved');
  };

  return (
    <>
      <AdminHeader title="Settings" subtitle="Firm details shown on the website, lead alerts and team">
        <button type="button" className="btn btn-navy btn-sm" disabled={!dirty} onClick={onSave}>Save changes</button>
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
          <label className="check" style={{ fontSize: 14, color: 'var(--ink)', marginTop: 4 }}>
            <input type="checkbox" checked={!!draft.disclaimerEnabled} onChange={set('disclaimerEnabled')} />
            <span><b>Show the Bar Council of India disclaimer</b><br /><span className="muted" style={{ fontSize: 13 }}>Visitors confirm “I agree” once before using the website. Recommended for advocates in India.</span></span>
          </label>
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
      <section className="panel panel-pad stack gap-12">
        <div className="row wrap gap-10" style={{ justifyContent: 'space-between' }}>
          <div className="stack gap-6">
            <h2 style={{ fontSize: 17 }}>Team on the website</h2>
            <p className="muted" style={{ fontSize: 13 }}>Shown on the home and About pages, in this order.</p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setDraft({ ...draft, team: [...team, { name: '', role: '', bio: '', photo: '' }] })}><Icon name="plus" size={15} />Add member</button>
        </div>
        {team.length === 0 && <p className="muted" style={{ fontSize: 14 }}>No team members yet.</p>}
        {team.map((m, i) => (
          <div key={i} className="card stack gap-10" style={{ padding: 14, borderRadius: 16 }}>
            <div className="row gap-12" style={{ alignItems: 'flex-start' }}>
              {m.photo
                ? <img src={m.photo} alt="" style={{ width: 56, height: 56, borderRadius: 14, objectFit: 'cover', flex: '0 0 56px' }} />
                : <span className="avatar" style={{ width: 56, height: 56, flexBasis: 56, borderRadius: 14 }}>{initials(m.name)}</span>}
              <div className="grid-form-2 grow">
                <label className="field"><span>Name</span><input className="input input-sm" value={m.name} onChange={(e) => setMember(i, { name: e.target.value })} /></label>
                <label className="field"><span>Role</span><input className="input input-sm" value={m.role} onChange={(e) => setMember(i, { role: e.target.value })} placeholder="Advocate · Practice area" /></label>
              </div>
            </div>
            <label className="field"><span>Short bio</span><textarea className="input input-sm" rows={2} value={m.bio} onChange={(e) => setMember(i, { bio: e.target.value })} /></label>
            <label className="field"><span>Photo URL (optional)</span><input className="input input-sm" value={m.photo || ''} onChange={(e) => setMember(i, { photo: e.target.value })} placeholder="https://…" /></label>
            <div className="row wrap gap-8">
              <button type="button" className="btn btn-outline btn-sm" disabled={i === 0} onClick={() => moveMember(i, -1)}>Move up</button>
              <button type="button" className="btn btn-outline btn-sm" disabled={i === team.length - 1} onClick={() => moveMember(i, 1)}>Move down</button>
              <button type="button" className="btn btn-danger btn-sm" style={{ marginLeft: 'auto' }} onClick={() => setDraft({ ...draft, team: team.filter((_, j) => j !== i) })}><Icon name="trash" size={15} />Remove</button>
            </div>
          </div>
        ))}
      </section>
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
