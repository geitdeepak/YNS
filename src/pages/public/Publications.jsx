import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import Icon from '../../components/Icon';
import PageHero from '../../components/site/PageHero';
import { useSeo } from '../../lib/seo';
import { articleSchema, breadcrumbSchema, isPlaceholder, PAGE_SEO } from '../../data/seo';
import { CtaBand, SubscribeForm } from '../../components/site/Footer';
import { useData } from '../../state/DataContext';
import { useUI } from '../../state/UIContext';
import { coverFor, formatDate, readingTime, sanitizeHtml } from '../../lib/utils';
import NotFound from './NotFound';

const TABS = [['All', 'All'], ['Article', 'Articles'], ['Newsletter', 'Newsletters'], ['News', 'News'], ['IP Alert', 'IP Alerts']];
const PAGE = 6;

const isLive = (p) => p.status === 'Published' || (p.status === 'Scheduled' && p.date && new Date(p.date) <= new Date());

export function PubCard({ p }) {
  return (
    <Link to={`/publications/${p.id}`} className="pub-card">
      <div className="cover" role="img" aria-label="" style={{ height: 180, backgroundImage: `url(${coverFor(p)})` }} />
      <div className="stack gap-10" style={{ padding: 22 }}>
        <span className="eyebrow" style={{ fontSize: 12, letterSpacing: '.06em' }}>{p.type}</span>
        <span className="display" style={{ fontWeight: 700, fontSize: 19, lineHeight: 1.3 }}>{p.title}</span>
        <span className="muted" style={{ fontSize: 13 }}>{[p.date && formatDate(p.date), p.type === 'Article' && p.author].filter(Boolean).join(' · ')}</span>
      </div>
    </Link>
  );
}

export default function Publications() {
  const { publications } = useData();
  const [params, setParams] = useSearchParams();
  const tab = params.get('type') || 'All';
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(PAGE);

  const shown = useMemo(() => {
    const query = q.trim().toLowerCase();
    return publications
      .filter(isLive)
      .filter((p) => tab === 'All' || p.type === tab)
      .filter((p) => !query || `${p.title} ${p.summary} ${p.topics?.join(' ')}`.toLowerCase().includes(query))
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [publications, tab, q]);

  const label = TABS.find(([k]) => k === tab)?.[1] || 'All';

  return (
    <>
      <PageHero title={<>Insights &amp; <em className="serif">publications</em></>} eyebrow="Knowledge centre" art="/img/art-newsletter.svg" crumbs={[['Publications']]} lead="Articles, monthly newsletters, legal news and IP alerts from our lawyers." />
      <section className="overlap" style={{ marginTop: -56 }}>
        <div className="container">
          <div className="float-panel row wrap gap-10" style={{ padding: 12, justifyContent: 'space-between' }}>
            <div role="tablist" aria-label="Type" className="row wrap gap-6" style={{ gap: 4 }}>
              {TABS.map(([k, l]) => (
                <button key={k} type="button" role="tab" aria-selected={tab === k} className={`chip${tab === k ? ' active' : ''}`} style={{ border: 0, padding: '11px 18px', color: tab === k ? '#fff' : 'var(--ink)' }}
                  onClick={() => { setParams(k === 'All' ? {} : { type: k }); setLimit(PAGE); }}>{l}</button>
              ))}
            </div>
            <label className="search-pill" style={{ minWidth: 0, flex: '1 1 260px', maxWidth: 360 }}>
              <Icon name="search" />
              <span className="sr">Search</span>
              <input placeholder="Search articles and news" value={q} onChange={(e) => { setQ(e.target.value); setLimit(PAGE); }} />
            </label>
          </div>
        </div>
      </section>

      <section className="container stack" style={{ paddingTop: 48, paddingBottom: 40, gap: 28 }}>
        <p className="muted" style={{ fontSize: 15 }}>Showing <b style={{ color: 'var(--ink)' }}>{label}</b> · {shown.length} item{shown.length === 1 ? '' : 's'}</p>
        {shown.length === 0 ? <p className="muted">Nothing here yet. Try another filter.</p> : (
          <div className="g3">{shown.slice(0, limit).map((p, i) => <div key={p.id} className={`reveal d${i % 3}`} style={{ display: 'flex' }}><PubCard p={p} /></div>)}</div>
        )}
        {shown.length > limit && (
          <div className="row" style={{ justifyContent: 'center' }}><button type="button" className="btn btn-outline" onClick={() => setLimit(limit + PAGE)}>Load more</button></div>
        )}
      </section>
      <div style={{ height: 56 }} />
      <CtaBand />
    </>
  );
}

export function PublicationDetail() {
  const { id } = useParams();
  const { publications } = useData();
  const { native } = useUI();
  const p = publications.find((x) => x.id === id);
  useSeo(p && isLive(p) ? {
    title: `${p.seoTitle || p.title} | Y&S Legal`,
    description: p.seoDescription || p.summary || PAGE_SEO['/publications'].description,
    path: `/publications/${p.id}`,
    type: 'article',
    noindex: isPlaceholder(p.body),
    image: p.cover || undefined,
    jsonLd: [articleSchema(p), breadcrumbSchema([['Home', '/'], ['Publications', '/publications'], [p.title, `/publications/${p.id}`]])],
  } : {});
  if (!p || !isLive(p)) return <NotFound />;

  const useHindi = native === 'hi' && p.hiReviewed && p.bodyHi;
  const title = useHindi && p.titleHi ? p.titleHi : p.title;
  const body = useHindi ? p.bodyHi : p.body;
  const related = publications.filter((x) => x.id !== p.id && isLive(x) && x.type === p.type).slice(0, 3);

  return (
    <>
      <PageHero title={title} crumbs={[['Publications', '/publications'], [p.type]]}>
        <p style={{ color: 'rgba(255,255,255,.8)', fontSize: 15 }}>{[p.date && formatDate(p.date), p.author, `${readingTime(body)} min read`].filter(Boolean).join(' · ')}</p>
      </PageHero>
      <article className="container" style={{ maxWidth: 860, paddingTop: 56, paddingBottom: 64 }}>
        <img src={coverFor(p)} alt="" style={{ borderRadius: 24, marginBottom: 32, width: '100%', aspectRatio: p.cover ? undefined : '1200 / 630', objectFit: 'cover' }} />
        {p.summary && <p style={{ fontSize: 19, lineHeight: 1.6, marginBottom: 24 }}>{p.summary}</p>}
        <div className="prose" dangerouslySetInnerHTML={{ __html: sanitizeHtml(body) }} />
        {p.topics?.length > 0 && <div className="row wrap gap-6" style={{ marginTop: 32 }}>{p.topics.map((tp) => <span key={tp} className="badge badge-tint">{tp}</span>)}</div>}
        <p className="note" style={{ marginTop: 32 }}>This publication is general information only and is not legal advice. Please speak to a lawyer about your situation.</p>
        <div className="card stack gap-12" style={{ padding: 24, marginTop: 32 }}>
          <h2 style={{ fontSize: 22 }}>Get the monthly newsletter</h2>
          <SubscribeForm from="Publications page" dark={false} />
        </div>
      </article>
      {related.length > 0 && (
        <section className="container stack gap-20" style={{ paddingBottom: 64 }}>
          <h2 style={{ fontSize: 28 }}>More {p.type === 'News' ? 'news' : `${p.type.toLowerCase()}s`}</h2>
          <div className="g3">{related.map((r) => <PubCard key={r.id} p={r} />)}</div>
        </section>
      )}
      <CtaBand />
    </>
  );
}
