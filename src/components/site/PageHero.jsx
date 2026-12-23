import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Header } from './Header';

/*
 * Dark dotted hero used on inner pages: header + breadcrumb + title + lead, with an optional
 * illustration on the right (original SVGs in public/img) and a curved bottom edge.
 * `title` may contain an <em className="serif"> accent.
 */
export default function PageHero({ title, lead, eyebrow, crumbs = [], children, pad = 64, art, curve = true }) {
  return (
    <section className={`dots page-hero${art ? ' has-art' : ''}${curve ? ' curved' : ''}`} style={{ paddingBottom: pad }}>
      <span className="hero-glow" aria-hidden="true" />
      <Header />
      <div className="container page-hero-grid">
        <div className="inner">
          <nav aria-label="Breadcrumb" className="crumbs">
            <Link to="/">Home</Link>
            {crumbs.map(([label, to]) => (
              <Fragment key={label}>
                <span aria-hidden="true" className="sep">/</span>
                {to ? <Link to={to}>{label}</Link> : <span aria-current="page">{label}</span>}
              </Fragment>
            ))}
          </nav>
          {eyebrow && <p className="eyebrow light lined">{eyebrow}</p>}
          <h1>{title}</h1>
          {lead && <p className="lead">{lead}</p>}
          {children}
        </div>
        {art && <div className="page-hero-art" aria-hidden="true"><img src={art} alt="" width="800" height="710" /></div>}
      </div>
      {curve && (
        <svg className="hero-curve" viewBox="0 0 1440 56" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 56 C 420 0 1020 0 1440 56 Z" />
        </svg>
      )}
    </section>
  );
}
