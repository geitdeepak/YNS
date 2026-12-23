import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Icon from '../../components/Icon';
import { AdminHeader } from './AdminLayout';
import { StatusBadge, useFlash } from './common';
import { useData } from '../../state/DataContext';
import { PUB_TOPICS, PUB_TYPES } from '../../data/content';
import { sanitizeHtml } from '../../lib/utils';

const blank = (type = 'Article', author = '') => ({
  type, title: '', titleHi: '', body: '', bodyHi: '', hiReviewed: false, summary: '', cover: '', status: 'Draft', date: '', author,
  email: type === 'Newsletter', topics: [], seoTitle: '', seoDescription: '',
});

/* contentEditable rich text box with a small formatting toolbar. */
function RichText({ value, onChange, placeholder, lang }) {
  const ref = useRef(null);
  // Only push external value into the DOM when it differs, so the caret does not jump while typing.
  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) ref.current.innerHTML = value || '';
  }, [value]);

  const cmd = (name, arg) => {
    ref.current?.focus();
    document.execCommand(name, false, arg);
    onChange(ref.current.innerHTML);
  };
  const tools = [
    ['Bold', () => cmd('bold'), <b key="b">B</b>],
    ['Italic', () => cmd('italic'), <i key="i" style={{ fontFamily: 'serif' }}>I</i>],
    ['Heading', () => cmd('formatBlock', 'H2'), 'H2'],
    ['Paragraph', () => cmd('formatBlock', 'P'), '¶'],
    ['Bulleted list', () => cmd('insertUnorderedList'), '•'],
    ['Numbered list', () => cmd('insertOrderedList'), '1.'],
    ['Quote', () => cmd('formatBlock', 'BLOCKQUOTE'), '“'],
    ['Link', () => { const url = window.prompt('Link address (https://…)'); if (url && /^https?:\/\//i.test(url)) cmd('createLink', url); }, <Icon key="l" name="link" size={16} />],
    ['Remove formatting', () => cmd('removeFormat'), <span key="x" style={{ textDecoration: 'line-through' }}>T</span>],
  ];

  return (
    <div style={{ border: '1px solid var(--line-2)', borderRadius: 16, overflow: 'hidden' }}>
      <div role="toolbar" aria-label="Formatting" className="toolbar">
        {tools.map(([label, fn, content]) => (
          <button key={label} type="button" aria-label={label} title={label} onMouseDown={(e) => e.preventDefault()} onClick={fn}>{content}</button>
        ))}
      </div>
      <div ref={ref} className="editor-area" contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label="Body" lang={lang}
        data-placeholder={placeholder} onInput={(e) => onChange(e.currentTarget.innerHTML)} />
    </div>
  );
}

export default function Editor() {
  const { id: rawId } = useParams();
  const id = rawId === 'new' ? null : rawId;
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { publications, savePublication, settings } = useData();
  const existing = id ? publications.find((p) => p.id === id) : null;
  const [justCreated, setJustCreated] = useState(false);
  const [doc, setDoc] = useState(() => existing ? { ...blank(), ...existing } : blank(params.get('type') || 'Article', settings.lawyers[0] || ''));
  const [lang, setLang] = useState('en');
  const [err, setErr] = useState('');
  const [preview, setPreview] = useState(false);
  const [flash, setFlash] = useFlash();
  const fileRef = useRef(null);
  const set = (patch) => setDoc((d) => ({ ...d, ...patch }));

  if (id && !existing && !justCreated) {
    return <div className="panel panel-pad stack gap-12"><p>This publication no longer exists.</p><Link to="/admin/publications">Back to publications</Link></div>;
  }

  const pickCover = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return setErr('Please choose an image file.');
    if (file.size > 1.5 * 1024 * 1024) return setErr('Cover image is over 1.5 MB. Please compress it first.');
    const r = new FileReader();
    r.onload = () => { set({ cover: r.result }); setErr(''); };
    r.readAsDataURL(file);
  };

  const save = (mode) => {
    const next = { ...doc, body: sanitizeHtml(doc.body), bodyHi: sanitizeHtml(doc.bodyHi) };
    if (mode !== 'draft') {
      if (!next.title.trim()) return setErr('Add a title before publishing.');
      if (!next.body.replace(/<[^>]+>/g, '').trim()) return setErr('Write the body before publishing.');
      if (!next.summary.trim()) return setErr('Add a short summary — it is shown on cards and in emails.');
      const when = next.date ? new Date(next.date) : new Date();
      next.date = when.toISOString();
      next.status = when > new Date() ? 'Scheduled' : 'Published';
    } else {
      next.status = 'Draft';
      if (!next.title.trim()) next.title = '[Untitled draft]';
    }
    setErr('');
    const newId = savePublication(next);
    setDoc({ ...next, id: newId });
    setFlash(mode === 'draft' ? 'Draft saved' : next.status === 'Scheduled' ? 'Scheduled' : 'Published');
    if (!id) { setJustCreated(true); navigate(`/admin/publications/${newId}`, { replace: true }); }
  };

  const dateValue = doc.date ? doc.date.slice(0, 10) : '';
  const hi = lang === 'hi';

  return (
    <>
      <AdminHeader title={existing ? 'Edit publication' : 'New publication'} subtitle="Write an article, newsletter, news item or IP alert">
        {existing && <StatusBadge s={doc.status} />}
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setPreview(true)}>Preview</button>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => save('draft')}>Save draft</button>
        <button type="button" className="btn btn-navy btn-sm" onClick={() => save('publish')}>{doc.date && new Date(doc.date) > new Date() ? 'Schedule' : 'Publish'}</button>
      </AdminHeader>
      {/* Phones: keep the main actions reachable at the bottom while writing. */}
      <div className="editor-mobile-bar">
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setPreview(true)}>Preview</button>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => save('draft')}>Save draft</button>
        <button type="button" className="btn btn-navy btn-sm" onClick={() => save('publish')}>{doc.date && new Date(doc.date) > new Date() ? 'Schedule' : 'Publish'}</button>
      </div>
      {err &&<p className="error-text" role="alert" style={{ background: 'var(--danger-bg)', padding: '10px 14px', borderRadius: 12 }}>{err}</p>}

      <div className="row wrap gap-20" style={{ alignItems: 'flex-start' }}>
        <section className="panel stack gap-16" style={{ flex: '999 1 560px', minWidth: 0, padding: 'clamp(16px, 3vw, 26px)' }}>
          <div className="row wrap gap-12" style={{ justifyContent: 'space-between' }}>
            <div role="radiogroup" aria-label="Type" className="row wrap gap-6">
              {PUB_TYPES.map((t) => (
                <label key={t} className="chip" style={doc.type === t ? { border: '2px solid var(--navy)', background: 'var(--tint)', color: 'var(--ink)' } : { color: 'var(--ink)' }}>
                  <input type="radio" name="pub-type" checked={doc.type === t} onChange={() => set({ type: t })} /> {t}
                </label>
              ))}
            </div>
            <div role="tablist" aria-label="Language" className="row" style={{ gap: 4, background: 'var(--soft)', borderRadius: 999, padding: 4 }}>
              {[['en', 'English'], ['hi', `हिन्दी · ${doc.hiReviewed ? 'reviewed' : 'draft'}`]].map(([k, l]) => (
                <button key={k} type="button" role="tab" aria-selected={lang === k} onClick={() => setLang(k)}
                  style={{ border: 0, borderRadius: 999, padding: '8px 14px', fontSize: 13, fontWeight: 700, background: lang === k ? 'var(--navy)' : 'transparent', color: lang === k ? '#fff' : 'var(--ink)' }}>{l}</button>
              ))}
            </div>
          </div>
          <p className="note">
            {hi
              ? 'Hindi version: a lawyer must review it before it is shown on the website. Tick “Hindi reviewed” in the side panel when it is ready.'
              : 'English is the main version. Other languages use Google Translate on the website.'}
          </p>
          <label className="field">
            <span className="sr">Title</span>
            <input value={hi ? doc.titleHi : doc.title} onChange={(e) => set(hi ? { titleHi: e.target.value } : { title: e.target.value })} lang={lang}
              placeholder={hi ? 'हिन्दी शीर्षक' : 'Publication title'}
              style={{ border: 0, borderBottom: '1px solid var(--line)', padding: '8px 0', fontFamily: 'var(--display)', fontSize: 'clamp(22px, 3vw, 30px)', fontWeight: 700, outline: 'none', width: '100%' }} />
          </label>

          {!hi && (
            <div className="dropzone" role="button" tabIndex={0} onClick={() => fileRef.current?.click()} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && fileRef.current?.click()}
              onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pickCover(e.dataTransfer.files[0]); }}
              style={doc.cover ? { backgroundImage: `url(${doc.cover})`, minHeight: 220, borderStyle: 'solid' } : undefined}>
              {doc.cover ? (
                <button type="button" className="btn btn-white btn-sm" style={{ position: 'absolute', right: 12, top: 12 }} onClick={(e) => { e.stopPropagation(); set({ cover: '' }); }}>Remove cover</button>
              ) : (
                <>
                  <span style={{ color: 'var(--blue)' }}><Icon name="upload" size={26} /></span>
                  <span><b style={{ color: 'var(--navy)' }}>Upload a cover image</b> or drag it here</span>
                </>
              )}
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => pickCover(e.target.files[0])} />
            </div>
          )}

          <RichText key={lang} lang={lang} value={hi ? doc.bodyHi : doc.body} onChange={(v) => set(hi ? { bodyHi: v } : { body: v })}
            placeholder={hi ? 'यहाँ हिन्दी संस्करण लिखें…' : 'Start writing here. Headings, lists, links and quotes are supported.'} />

          {!hi && (
            <label className="field"><span>Short summary (shown on cards and in emails)</span>
              <textarea className="input input-sm" rows={2} value={doc.summary} onChange={(e) => set({ summary: e.target.value })} maxLength={300} />
            </label>
          )}
        </section>

        <aside className="stack gap-16" style={{ flex: '1 1 300px', minWidth: 0 }}>
          <div className="panel panel-pad stack gap-12">
            <h2 style={{ fontSize: 17, fontWeight: 700 }}>Publishing</h2>
            <label className="field"><span>Publish date</span>
              <input type="date" className="input input-sm" value={dateValue} onChange={(e) => set({ date: e.target.value ? new Date(`${e.target.value}T09:00:00`).toISOString() : '' })} />
            </label>
            <p className="muted" style={{ fontSize: 12 }}>Leave empty to publish now. A future date schedules it.</p>
            <label className="field"><span>Author</span>
              <select className="input input-sm" value={doc.author} onChange={(e) => set({ author: e.target.value })}>
                {[...new Set([doc.author, ...settings.lawyers].filter(Boolean))].map((l) => <option key={l}>{l}</option>)}
              </select>
            </label>
            <label className="check" style={{ background: 'var(--soft)', borderRadius: 16, padding: 12, fontSize: 14, color: 'var(--ink)' }}>
              <input type="checkbox" checked={doc.email} onChange={(e) => set({ email: e.target.checked })} />
              <span><b>Send to newsletter subscribers</b><br /><span className="muted" style={{ fontSize: 13 }}>Adds it to Newsletter → Campaigns. Emails are not sent automatically: send it from your own email account (use Copy emails there).</span></span>
            </label>
            <label className="check" style={{ background: 'var(--soft)', borderRadius: 16, padding: 12, fontSize: 14, color: 'var(--ink)' }}>
              <input type="checkbox" checked={doc.hiReviewed} onChange={(e) => set({ hiReviewed: e.target.checked })} disabled={!doc.bodyHi.replace(/<[^>]+>/g, '').trim()} />
              <span><b>Hindi reviewed by a lawyer</b><br /><span className="muted" style={{ fontSize: 13 }}>Shows the Hindi version to visitors who choose हिन्दी.</span></span>
            </label>
          </div>
          <div className="panel panel-pad stack gap-12">
            <h2 style={{ fontSize: 17, fontWeight: 700 }}>Topics</h2>
            <div className="row wrap gap-6">
              {PUB_TOPICS.map((tp) => {
                const on = doc.topics.includes(tp);
                return (
                  <button key={tp} type="button" aria-pressed={on} className={`chip chip-sm${on ? ' active' : ''}`} style={on ? undefined : { background: 'var(--tint)', border: 0 }}
                    onClick={() => set({ topics: on ? doc.topics.filter((x) => x !== tp) : [...doc.topics, tp] })}>{tp}</button>
                );
              })}
            </div>
          </div>
          <div className="panel panel-pad stack gap-12">
            <h2 style={{ fontSize: 17, fontWeight: 700 }}>Search (SEO)</h2>
            <label className="field"><span>Page title</span><input className="input input-sm" value={doc.seoTitle} placeholder={doc.title} maxLength={70} onChange={(e) => set({ seoTitle: e.target.value })} /></label>
            <label className="field"><span>Description</span><textarea className="input input-sm" rows={2} value={doc.seoDescription} placeholder={doc.summary} maxLength={160} onChange={(e) => set({ seoDescription: e.target.value })} /></label>
            <span className="muted" style={{ fontSize: 12 }}>{(doc.seoDescription || doc.summary).length}/160 characters</span>
          </div>
        </aside>
      </div>

      {preview && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setPreview(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-label="Preview" style={{ width: 820 }}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="badge badge-tint">{doc.type} · preview ({hi ? 'हिन्दी' : 'English'})</span>
              <button type="button" className="icon-btn" onClick={() => setPreview(false)} aria-label="Close preview"><Icon name="close" size={16} /></button>
            </div>
            {doc.cover && !hi && <img src={doc.cover} alt="" style={{ borderRadius: 16 }} />}
            <h1 style={{ fontSize: 32 }}>{(hi ? doc.titleHi : doc.title) || '(No title)'}</h1>
            {!hi && doc.summary && <p style={{ fontSize: 18, lineHeight: 1.6 }}>{doc.summary}</p>}
            <div className="prose" dangerouslySetInnerHTML={{ __html: sanitizeHtml(hi ? doc.bodyHi : doc.body) }} />
          </div>
        </div>
      )}
      {flash}
    </>
  );
}
