/*
 * The firm's logo. `sub` adds the tagline line (Advocate, Solicitor, Patent, Trademark & Design Attorneys).
 * `onLight` uses the original colours; the default is for dark backgrounds ("LEGAL" in white).
 */
export default function Logo({ sub = true, onLight = false, className = '' }) {
  const file = `/brand/logo${sub ? '' : '-short'}${onLight ? '' : '-light'}.png`;
  return (
    <img className={`brand-logo${sub ? ' with-sub' : ''} ${className}`.trim()} src={file}
      alt="Y&S Legal — Advocate, Solicitor, Patent, Trademark & Design Attorneys"
      width={508} height={sub ? 198 : 169} decoding="async" />
  );
}
