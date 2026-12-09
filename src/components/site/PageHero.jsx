import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Header } from './Header';

/* Dark dotted hero used on inner pages: header + breadcrumb + title + lead. */
export default function PageHero({ title, lead, crumbs = [], children, pad = 64 }) {
  return (
    <section className="dots page-hero" style={{ paddingBottom: pad }}>
      <Header />
      <div className="container inner">
        <nav aria-label="Breadcrumb" className="crumbs">
          <Link to="/">Home</Link>
          {crumbs.map(([label, to]) => (
            <Fragment key={label}>
              <span aria-hidden="true" className="sep">/</span>
              {to ? <Link to={to}>{label}</Link> : <span aria-current="page">{label}</span>}
            </Fragment>
          ))}
        </nav>
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
