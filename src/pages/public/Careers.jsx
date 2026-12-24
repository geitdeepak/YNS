import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icon from '../../components/Icon';
import PageHero from '../../components/site/PageHero';
import { useData } from '../../state/DataContext';
import { useSeo } from '../../lib/seo';
import { SITE_NAME, abs, breadcrumbSchema } from '../../data/seo';
import { formatDate, isEmail, isPhone, timeAgo, waHref } from '../../lib/utils';
import { CV_ACCEPT, CV_TYPES, EXPERIENCE, MAX_CV_BYTES, appRef, fileSize, isOpen, jobMeta, jobState, lines } from '../../lib/careers';
import { NotFoundPage } from './Misc';

const PERKS = [
  ['book', 'Learn by doing', 'Work on real trademark, patent, corporate and court matters from your first week.'],
  ['users', 'Small team, real mentors', 'Sit with senior advocates, draft with them and get feedback that helps you grow.'],
  ['target', 'Clear, honest work', 'We value plain language, careful research and doing right by every client.'],
];
const STEPS = [
  ['Apply', 'Send the form with your CV. It takes about two minutes.'],
  ['We review', 'A partner reads every application within 7 working days.'],
  ['Interview', 'If shortlisted, we call you to set up a short interview.'],
  ['Offer', 'We share the decision and next steps by email or phone.'],
];

const openJobs = (jobs) => jobs.filter(isOpen).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

/* Google for Jobs reads this from each job page. */
function jobSchema(job, settings) {
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: [job.summary, job.description, lines(job.responsibilities).join('. '), lines(job.requirements).join('. ')].filter(Boolean).join('\n\n'),
    datePosted: (job.createdAt || '').slice(0, 10) || undefined,
    validThrough: job.closesOn ? `${job.closesOn}T23:59:59+05:30` : undefined,
    employmentType: { 'Full time': 'FULL_TIME', 'Part time': 'PART_TIME', Internship: 'INTERN', Contract: 'CONTRACTOR' }[job.type],
    hiringOrganization: { '@type': 'Organization', name: SITE_NAME, sameAs: abs('/'), logo: abs('/brand/logo.png') },
    jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', streetAddress: settings.address, addressLocality: 'Ghaziabad', addressRegion: 'Uttar Pradesh', addressCountry: 'IN' } },
    ...(job.workMode === 'Remote' ? { jobLocationType: 'TELECOMMUTE', applicantLocationRequirements: { '@type': 'Country', name: 'India' } } : {}),
    url: abs(`/careers/${job.id}`),
  };
}

function JobChips({ job, light = false }) {
  const chips = [[job.type, 'briefcase'], [job.workMode, 'building'], [job.location, 'pin'], [job.experience, 'award']].filter(([v]) => v);
  return (
    <span className={`job-chips${light ? ' light' : ''}`}>
      {chips.map(([v, ic]) => <span key={v}><Icon name={ic} size={14} />{v}</span>)}
    </span>
  );
}

function JobCard({ job }) {
  const st = jobState(job);
  return (
    <Link to={`/careers/${job.id}`} className="job-card reveal">
      <span className="row gap-10" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <b className="display job-title">{job.title}</b>
        {job.openings > 1 && <span className="badge badge-tint nowrap">{job.openings} openings</span>}
      </span>
      <JobChips job={job} />
      {job.summary && <span className="muted job-sum">{job.summary}</span>}
      <span className="job-foot">
        <span className="muted">{st === 'Open' && job.closesOn ? `Apply by ${formatDate(job.closesOn)}` : `Posted ${timeAgo(job.createdAt)}`}</span>
        <span className="job-go">View &amp; apply <Icon name="arrow" size={16} /></span>
      </span>
    </Link>
  );
}

function NoOpenings() {
  return (
    <div className="no-jobs reveal">
      <span className="no-jobs-ic"><Icon name="briefcase" size={26} /></span>
      <h3 className="display">No openings right now</h3>
      <p className="muted">We are not hiring for a specific role at the moment. We are always glad to hear from advocates, IP attorneys, law students and support staff — send your CV and we will contact you when a suitable role opens.</p>
      <span className="row wrap gap-10" style={{ justifyContent: 'center' }}>
        <Link to="/careers/apply" className="btn btn-primary">Send your CV <Icon name="arrow" size={16} /></Link>
        <Link to="/contact" className="btn btn-outline">Contact us</Link>
      </span>
    </div>
  );
}

/* Careers questions go to the firm directly (not the client enquiry flow). */
function CareersBand({ job }) {
  const { settings } = useData();
  const subject = job ? `Question about: ${job.title}` : 'Careers question';
  const wa = job ? `Hello, I have a question about the ${job.title} role at Y&S Legal.` : 'Hello, I have a question about working at Y&S Legal.';
  return (
    <section className="container" style={{ paddingBottom: 96 }}>
      <div className="cta-band dots careers-band">
        <div className="stack gap-12">
          <h2>Questions about working with us?</h2>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: 'rgba(255,255,255,.82)' }}>Ask about a role, the hiring process or internships. We usually reply within two working days.</p>
        </div>
        <div className="stack gap-10">
          <a href={`mailto:${settings.email}?subject=${encodeURIComponent(subject)}`} className="btn btn-white"><Icon name="mail" size={17} />Email us</a>
          <a href={waHref(settings.whatsapp, wa)} target="_blank" rel="noopener noreferrer" className="btn btn-wa"><Icon name="whatsapp" />WhatsApp us</a>
        </div>
      </div>
    </section>
  );
}

function HiringSteps() {
  return (
    <ol className="hire-steps">
      {STEPS.map(([h, d], i) => (
        <li key={h} className={`reveal d${i}`}><span className="hire-n">{i + 1}</span><b>{h}</b><span className="muted">{d}</span></li>
      ))}
    </ol>
  );
}

export default function Careers() {
  const { jobs } = useData();
  const open = openJobs(jobs);
  const types = [...new Set(open.map((j) => j.type).filter(Boolean))];
  const [type, setType] = useState('All');
  const shown = type === 'All' ? open : open.filter((j) => j.type === type);

  return (
    <>
      <PageHero title={<>Build your career in <em className="serif">law</em> with us</>} eyebrow="Careers" art="/img/art-company.svg" crumbs={[['Careers']]}
        lead="We are always glad to hear from advocates, IP attorneys, law students and support staff who care about clear, honest legal work.">
        <span className="row wrap gap-10" style={{ marginTop: 8 }}>
          <a href="#openings" className="btn btn-sky">{open.length ? `See ${open.length} opening${open.length === 1 ? '' : 's'}` : 'Current openings'} <Icon name="arrow" size={16} /></a>
          <Link to="/careers/apply" className="btn btn-ghost-light">Send your CV</Link>
        </span>
      </PageHero>

      <section className="section section-soft" id="openings" style={{ scrollMarginTop: 90 }}>
        <div className="container stack gap-20" style={{ maxWidth: 1080 }}>
          <div className="section-head reveal" style={{ marginBottom: 0 }}>
            <div className="stack gap-12">
              <p className="eyebrow lined">Openings</p>
              <h2>{open.length ? <>Current <em className="serif">openings</em></> : <>Hiring <em className="serif">status</em></>}</h2>
            </div>
            {open.length > 0 && <p className="muted" style={{ maxWidth: 380 }}>{open.length} role{open.length === 1 ? '' : 's'} open now. Choose one to see the details and apply.</p>}
          </div>
          {types.length > 1 && (
            <div className="chip-row" role="group" aria-label="Filter by job type">
              {['All', ...types].map((t) => <button key={t} type="button" className={`chip${type === t ? ' active' : ''}`} aria-pressed={type === t} onClick={() => setType(t)}>{t}{t !== 'All' && ` (${open.filter((j) => j.type === t).length})`}</button>)}
            </div>
          )}
          {open.length === 0 ? <NoOpenings /> : <div className="jobs-grid">{shown.map((j) => <JobCard key={j.id} job={j} />)}</div>}
          {open.length > 0 && (
            <div className="cv-band reveal">
              <span className="stack" style={{ gap: 4 }}><b className="display" style={{ fontSize: 18 }}>Don’t see the right role?</b><span className="muted">Send your CV anyway — we keep every application on file.</span></span>
              <Link to="/careers/apply" className="btn btn-outline">Send your CV <Icon name="arrow" size={16} /></Link>
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container stack gap-24">
          <div className="section-head reveal" style={{ marginBottom: 0 }}>
            <div className="stack gap-12"><p className="eyebrow lined">Why join us</p><h2>A place to <em className="serif">grow</em></h2></div>
          </div>
          <div className="g3 perks">
            {PERKS.map(([ic, h, d], i) => (
              <div key={h} className={`perk reveal d${i}`}>
                <span className="ic-badge" style={{ background: '#fff' }}><Icon name={ic} size={22} /></span>
                <b className="display" style={{ fontSize: 19 }}>{h}</b>
                <span className="muted" style={{ fontSize: 15, lineHeight: 1.6 }}>{d}</span>
              </div>
            ))}
          </div>
          <div className="stack gap-12 reveal" style={{ marginTop: 24 }}><p className="eyebrow lined">How hiring works</p><h2 className="h2">From application to <em className="serif">offer</em></h2></div>
          <HiringSteps />
        </div>
      </section>
      <CareersBand />
    </>
  );
}

/* Read a CV file as a data URL, after checking its type and size. */
function readCv(file) {
  return new Promise((resolve, reject) => {
    const okType = CV_TYPES.includes(file.type) || /\.(pdf|docx?)$/i.test(file.name);
    if (!okType) { reject(new Error('Please upload a PDF or Word file.')); return; }
    if (file.size > MAX_CV_BYTES) { reject(new Error(`This file is ${fileSize(file.size)}. Please upload a file under 1 MB, or share a link instead.`)); return; }
    const r = new FileReader();
    r.onload = () => resolve({ name: file.name, size: file.size, type: file.type || 'application/octet-stream', data: r.result });
    r.onerror = () => reject(new Error('Could not read this file. Please try again or share a link.'));
    r.readAsDataURL(file);
  });
}

// Rough room left in browser storage (most browsers allow about 5 MB per site).
const storageRoom = () => {
  let used = 0;
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); used += k.length + (localStorage.getItem(k) || '').length; } } catch { /* ignore */ }
  return 4.8e6 - used;
};

export function ApplicationForm({ jobs, presetJobId = '' }) {
  const { applications, addApplication } = useData();
  const open = openJobs(jobs);
  const empty = { jobId: presetJobId, name: '', email: '', phone: '', city: '', experience: '', note: '', cvLink: '', consent: false };
  const [f, setF] = useState(empty);
  const [cvMode, setCvMode] = useState('file');
  const [cvFile, setCvFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [pickJob, setPickJob] = useState(!presetJobId);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const fileRef = useRef(null);
  const topRef = useRef(null);
  const set = (k) => (e) => {
    setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
    const key = k === 'cvLink' ? 'cv' : k;
    if (errors[key] || errors.form) setErrors((x) => ({ ...x, [key]: '', form: '' }));
  };
  const job = open.find((j) => j.id === f.jobId);

  const pickFile = async (file) => {
    if (!file) return;
    setErrors((x) => ({ ...x, cv: '' }));
    try { setCvFile(await readCv(file)); } catch (e) { setCvFile(null); setErrors((x) => ({ ...x, cv: e.message })); }
    if (fileRef.current) fileRef.current.value = '';
  };

  const validate = () => {
    const e = {};
    if (!f.name.trim()) e.name = 'Please enter your full name.';
    if (!isPhone(f.phone)) e.phone = 'Please enter a phone number with at least 10 digits.';
    if (!isEmail(f.email)) e.email = 'Please enter a valid email address.';
    if (!f.experience) e.experience = 'Please choose your experience.';
    if (cvMode === 'file' && !cvFile) e.cv = 'Please attach your CV, or switch to “Share a link”.';
    if (cvMode === 'link' && !/^https?:\/\/\S+\.\S+/.test(f.cvLink.trim())) e.cv = 'Please paste a full link, starting with https://';
    if (!f.consent) e.consent = 'Please agree so we can store and review your application.';
    const dup = applications.find((a) => a.email.toLowerCase() === f.email.trim().toLowerCase() && a.jobId === f.jobId && Date.now() - new Date(a.at).getTime() < 30 * 86400000);
    if (!e.email && dup) e.form = `You already applied${dup.jobTitle ? ` for ${dup.jobTitle}` : ''} on ${formatDate(dup.at)} (reference ${appRef(dup)}). We will be in touch — there is no need to apply again.`;
    if (cvMode === 'file' && cvFile && cvFile.data.length > storageRoom()) e.cv = 'We can’t take an upload right now. Please share your CV as a link instead.';
    return e;
  };

  const submit = (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.values(e).some(Boolean)) {
      setTimeout(() => {
        const first = ['name', 'phone', 'email', 'experience', 'cv', 'consent'].find((k) => e[k]);
        const el = first ? topRef.current?.querySelector(`[name="${first}"]`) : topRef.current?.querySelector('.note');
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el?.focus?.({ preventScroll: true });
      }, 30);
      return;
    }
    setBusy(true);
    const app = addApplication({
      jobId: f.jobId, jobTitle: job?.title || 'General application',
      name: f.name.trim(), email: f.email.trim().toLowerCase(), phone: f.phone.trim(), city: f.city.trim(), experience: f.experience, note: f.note.trim(),
      cvLink: cvMode === 'link' ? f.cvLink.trim() : '', cvFile: cvMode === 'file' ? cvFile : null,
    });
    setBusy(false);
    setDone(app);
    setTimeout(() => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  };

  if (done) {
    return (
      <div className="apply-done" ref={topRef} role="status">
        <span className="apply-done-ic"><Icon name="check" size={26} /></span>
        <h3 className="display">Thank you, {done.name.split(' ')[0]} — your application is in</h3>
        <p className="muted">We have received your application for <b>{done.jobTitle}</b>. Your reference is <b className="tnum">{appRef(done)}</b>.</p>
        <ol className="apply-next">
          <li>A partner reads every application within <b>7 working days</b>.</li>
          <li>If your profile fits, we call or email you to set up an interview.</li>
          <li>Questions in the meantime? Write to us and quote your reference.</li>
        </ol>
        <span className="row wrap gap-10" style={{ justifyContent: 'center' }}>
          <Link to="/careers#openings" className="btn btn-outline">See other openings</Link>
          <Link to="/" className="btn btn-navy">Back to home</Link>
        </span>
      </div>
    );
  }

  const err = (k) => errors[k] && <span className="error-text">{errors[k]}</span>;
  return (
    <form className="apply-form stack gap-16" onSubmit={submit} noValidate ref={topRef}>
      {pickJob ? (
        <label className="field"><span>Position</span>
          <select className="input" value={f.jobId} onChange={set('jobId')}>
            {open.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
            <option value="">General application (no specific role)</option>
          </select>
        </label>
      ) : (
        <div className="apply-for">
          <span className="cv-ic"><Icon name="briefcase" size={18} /></span>
          <span className="stack grow" style={{ gap: 2, minWidth: 0 }}><span className="muted" style={{ fontSize: 12 }}>Applying for</span><b>{job?.title || 'General application'}</b></span>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setPickJob(true)}>Change</button>
        </div>
      )}
      <div className="grid-form-2">
        <label className="field"><span>Full name</span><input className="input" name="name" autoComplete="name" enterKeyHint="next" placeholder="Your full name" value={f.name} onChange={set('name')} aria-invalid={!!errors.name} />{err('name')}</label>
        <label className="field"><span>Phone / WhatsApp</span><input className="input" name="phone" type="tel" inputMode="tel" autoComplete="tel" enterKeyHint="next" placeholder="+91 98XXX XXXXX" value={f.phone} onChange={set('phone')} aria-invalid={!!errors.phone} />{err('phone')}</label>
        <label className="field"><span>Email</span><input className="input" name="email" type="email" inputMode="email" autoCapitalize="off" autoCorrect="off" spellCheck={false} autoComplete="email" enterKeyHint="next" placeholder="you@example.com" value={f.email} onChange={set('email')} aria-invalid={!!errors.email} />{err('email')}</label>
        <label className="field"><span>Current city <span className="opt">(optional)</span></span><input className="input" name="city" autoComplete="address-level2" enterKeyHint="next" placeholder="e.g. Noida" value={f.city} onChange={set('city')} /></label>
      </div>
      <fieldset className={`field slot-field exp-field${errors.experience ? ' bad' : ''}`}>
        <legend>Experience</legend>
        <div className="pick-chips" role="radiogroup" aria-label="Experience">
          {EXPERIENCE.map((x, i) => (
            <button key={x} type="button" role="radio" name={i === 0 ? 'experience' : undefined} aria-checked={f.experience === x} className={f.experience === x ? 'on' : ''}
              onClick={() => { setF({ ...f, experience: x }); if (errors.experience) setErrors((y) => ({ ...y, experience: '' })); }}>{x}</button>
          ))}
        </div>
        {err('experience')}
      </fieldset>

      <fieldset className="cv-field">
        <legend>Your CV</legend>
        <div className="seg seg-sm" role="group" aria-label="How to share your CV">
          {[['file', 'Upload a file'], ['link', 'Share a link']].map(([k, l]) => <button key={k} type="button" className={cvMode === k ? 'on' : ''} aria-pressed={cvMode === k} onClick={() => { setCvMode(k); setErrors((x) => ({ ...x, cv: '' })); }}>{l}</button>)}
        </div>
        {cvMode === 'file' ? (
          cvFile ? (
            <div className="cv-picked">
              <span className="cv-ic"><Icon name="doc" size={18} /></span>
              <span className="stack grow" style={{ gap: 2, minWidth: 0 }}><b className="cv-name">{cvFile.name}</b><span className="muted" style={{ fontSize: 13 }}>{fileSize(cvFile.size)}</span></span>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => fileRef.current?.click()}>Change</button>
              <button type="button" className="icon-btn" aria-label="Remove file" onClick={() => setCvFile(null)}><Icon name="close" size={15} /></button>
            </div>
          ) : (
            <button type="button" name="cv" className={`cv-drop${errors.cv ? ' bad' : ''}`} onClick={() => fileRef.current?.click()}
              onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pickFile(e.dataTransfer.files[0]); }}>
              <Icon name="upload" size={20} />
              <span><b className="hide-sm">Choose your CV</b><span className="hide-sm"> or drop it here</span><b className="show-sm">Tap to choose your CV</b></span>
              <span className="muted">PDF or Word, up to 1 MB</span>
            </button>
          )
        ) : (
          <label className="field"><span className="sr">Link to your CV</span>
            <input className="input" name="cv" type="url" inputMode="url" autoCapitalize="off" autoCorrect="off" spellCheck={false} placeholder="https://drive.google.com/… or LinkedIn profile" value={f.cvLink} onChange={set('cvLink')} aria-invalid={!!errors.cv} />
            <span className="muted" style={{ fontSize: 13 }}>Google Drive, Dropbox or LinkedIn. Please make sure the link can be opened without signing in.</span>
          </label>
        )}
        <input ref={fileRef} type="file" accept={CV_ACCEPT} hidden onChange={(e) => pickFile(e.target.files[0])} />
        {err('cv')}
      </fieldset>

      <label className="field"><span>Why this role? <span className="opt">(optional)</span></span>
        <textarea className="input" rows={4} maxLength={1000} placeholder="A few lines about you, your interests and when you can join." value={f.note} onChange={set('note')} />
        <span className="muted" style={{ fontSize: 12, textAlign: 'right' }}>{f.note.length}/1000</span>
      </label>
      <div className={`consent-box${errors.consent ? ' bad' : ''}`}>
        <label className="check">
          <input type="checkbox" name="consent" checked={f.consent} onChange={set('consent')} aria-invalid={!!errors.consent} />
          <span>I agree that Y&amp;S Legal may store my details and CV to consider me for this and future roles, as described in the <Link to="/legal/privacy">Privacy Notice</Link>.</span>
        </label>
      </div>
      {err('consent')}
      {Object.entries(errors).filter(([k, v]) => v && k !== 'form').length > 1 && <p className="error-text" role="alert">Please fix the {Object.entries(errors).filter(([k, v]) => v && k !== 'form').length} highlighted fields.</p>}
      {errors.form && <p className="note" role="alert" style={{ background: 'var(--warn-bg)', color: 'var(--warn)' }}>{errors.form}</p>}
      <button type="submit" className="btn btn-primary apply-submit" disabled={busy}>Submit application <Icon name="arrow" size={16} /></button>
    </form>
  );
}

export function JobDetail() {
  const { id } = useParams();
  const { jobs, settings } = useData();
  const job = jobs.find((j) => j.id === id);
  const st = jobState(job);
  const live = !!job && st !== 'Draft';
  useSeo(live ? {
    title: `${job.title} — ${job.type || 'Job'} in ${job.location || 'Delhi NCR'} | Careers at Y&S Legal`,
    description: job.summary || `Apply for ${job.title} at Y&S Legal.`,
    path: `/careers/${job.id}`,
    noindex: st !== 'Open',
    jsonLd: [st === 'Open' ? jobSchema(job, settings) : null, breadcrumbSchema([['Home', '/'], ['Careers', '/careers'], [job.title, `/careers/${job.id}`]])],
  } : {});
  const others = useMemo(() => openJobs(jobs).filter((j) => j.id !== id).slice(0, 2), [jobs, id]);
  const [applyInView, setApplyInView] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > 420);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    const el = document.getElementById('apply');
    if (!el || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => setApplyInView(e.isIntersecting || e.boundingClientRect.top < 0), { rootMargin: '0px 0px -30% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [id, live]);
  if (!live) return <NotFoundPage />;

  const facts = [
    ['Job type', job.type, 'briefcase'], ['Work mode', job.workMode, 'building'], ['Location', job.location, 'pin'],
    ['Experience', job.experience, 'award'], ['Openings', job.openings > 0 ? String(job.openings) : '', 'users'],
    ['Posted', formatDate(job.createdAt), 'calendar'], ['Apply by', job.closesOn ? formatDate(job.closesOn) : '', 'clock'],
  ].filter(([, v]) => v);
  const resp = lines(job.responsibilities);
  const reqs = lines(job.requirements);

  return (
    <>
      <PageHero title={job.title} eyebrow={st === 'Open' ? 'We’re hiring' : 'Position closed'} crumbs={[['Careers', '/careers'], [job.title]]} lead={job.summary}>
        <JobChips job={job} light />
        {st === 'Open' && <a href="#apply" className="btn btn-sky" style={{ alignSelf: 'flex-start', marginTop: 12 }}>Apply now <Icon name="arrow" size={16} /></a>}
      </PageHero>

      <section className="container job-layout">
        <article className="stack gap-24 job-body">
          {st !== 'Open' && (
            <div className="job-closed" role="status">
              <Icon name="clock" size={20} />
              <span className="stack" style={{ gap: 4 }}>
                <b>This position is no longer open</b>
                <span className="muted">{st === 'Expired' ? `Applications closed on ${formatDate(job.closesOn)}.` : 'We are not taking applications for it right now.'} You can still send your CV for future roles.</span>
                <span className="row wrap gap-10" style={{ marginTop: 8 }}><Link to="/careers#openings" className="btn btn-outline btn-sm">See current openings</Link><Link to="/careers/apply" className="btn btn-navy btn-sm">Send your CV</Link></span>
              </span>
            </div>
          )}
          {job.description && <div className="stack gap-10"><h2 className="job-h">About the role</h2>{job.description.split(/\n{2,}/).map((p) => <p key={p.slice(0, 30)} className="job-p">{p}</p>)}</div>}
          {resp.length > 0 && <div className="stack gap-10"><h2 className="job-h">What you’ll do</h2><ul className="job-list">{resp.map((l) => <li key={l}>{l}</li>)}</ul></div>}
          {reqs.length > 0 && <div className="stack gap-10"><h2 className="job-h">What we’re looking for</h2><ul className="job-list">{reqs.map((l) => <li key={l}>{l}</li>)}</ul></div>}
        </article>
        <aside className="job-side">
          <div className="card job-facts">
            <b className="display" style={{ fontSize: 17 }}>Role at a glance</b>
            <dl>{facts.map(([k, v, ic]) => <div key={k}><dt><Icon name={ic} size={15} />{k}</dt><dd>{v}</dd></div>)}</dl>
            {st === 'Open' && <a href="#apply" className="btn btn-primary hide-sm" style={{ width: '100%', justifyContent: 'center' }}>Apply for this role</a>}
            <span className="muted" style={{ fontSize: 13 }}>Questions? <a href={`mailto:${settings.email}?subject=${encodeURIComponent(`Question about: ${job.title}`)}`}>Email us</a></span>
          </div>
        </aside>
      </section>

      {st === 'Open' && (
        <section className="section section-soft" id="apply" style={{ scrollMarginTop: 80 }}>
          <div className="container" style={{ maxWidth: 820 }}>
            <div className="card apply-card">
              <div className="stack gap-8" style={{ marginBottom: 20 }}>
                <p className="eyebrow lined">Apply</p>
                <h2 className="h2 apply-h">Apply for this role</h2>
                <p className="muted apply-sub">Takes about two minutes. Please don’t include confidential client information in your CV or note.</p>
              </div>
              <ApplicationForm jobs={jobs} presetJobId={job.id} />
            </div>
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="container stack gap-16" style={{ paddingTop: 56, paddingBottom: 72 }}>
          <h2 style={{ fontSize: 26 }}>Other openings</h2>
          <div className="jobs-grid">{others.map((j) => <JobCard key={j.id} job={j} />)}</div>
        </section>
      )}
      <CareersBand job={job} />
      {st === 'Open' && (
        <div className={`job-apply-bar${applyInView || !pastHero ? ' away' : ''}`} aria-hidden={applyInView || !pastHero}>
          <span className="stack" style={{ gap: 0, minWidth: 0 }}><b>{job.title}</b><span>{[job.type, job.workMode].filter(Boolean).join(' · ')}</span></span>
          <a href="#apply" className="btn btn-primary btn-sm" tabIndex={applyInView || !pastHero ? -1 : 0}>Apply <Icon name="arrow" size={15} /></a>
        </div>
      )}
    </>
  );
}

/* /careers/apply — a CV for any role, or for a specific opening. */
export function CareersApply() {
  const { jobs } = useData();
  useSeo({ title: 'Send your CV | Careers at Y&S Legal', description: 'Apply to Y&S Legal: send your CV for a current opening or for future roles.', path: '/careers/apply', jsonLd: breadcrumbSchema([['Home', '/'], ['Careers', '/careers'], ['Send your CV', '/careers/apply']]) });
  const open = openJobs(jobs);
  return (
    <>
      <PageHero title={<>Send us your <em className="serif">CV</em></>} eyebrow="Careers" crumbs={[['Careers', '/careers'], ['Send your CV']]}
        lead={open.length ? 'Apply for a current opening, or send a general application for future roles.' : 'There are no openings right now, but we keep every CV on file and contact you when a suitable role opens.'} />
      <section className="section section-soft" style={{ paddingTop: 56 }}>
        <div className="container" style={{ maxWidth: 820 }}>
          <div className="card apply-card"><ApplicationForm jobs={jobs} /></div>
        </div>
      </section>
      <CareersBand />
    </>
  );
}
