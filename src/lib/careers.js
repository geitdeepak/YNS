/* Jobs and job applications: shared lists and helpers for the Careers pages and Admin → Careers. */

export const JOB_TYPES = ['Full time', 'Part time', 'Internship', 'Contract'];
export const WORK_MODES = ['On-site', 'Hybrid', 'Remote'];
export const EXPERIENCE = ['Law student', 'Fresher (0–1 year)', '1–3 years', '3–5 years', '5+ years'];
export const APP_STATUSES = ['New', 'Shortlisted', 'Interview', 'Hired', 'Rejected'];
export const APP_TONE = { New: 'badge-blue', Shortlisted: 'badge-tint', Interview: 'badge-warn', Hired: 'badge-ok', Rejected: 'badge-grey' };

// CVs are kept in the browser with the rest of the admin data, so uploads must stay small.
export const MAX_CV_BYTES = 1024 * 1024;
export const CV_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
export const CV_ACCEPT = '.pdf,.doc,.docx';

const today = () => new Date().toISOString().slice(0, 10);

/* Draft (not on the website), Closed (taken down), Expired (closing date passed) or Open. */
export function jobState(job) {
  if (!job) return 'Closed';
  if (job.status === 'Draft') return 'Draft';
  if (job.status === 'Closed') return 'Closed';
  if (job.closesOn && job.closesOn < today()) return 'Expired';
  return 'Open';
}
export const isOpen = (job) => jobState(job) === 'Open';
export const JOB_TONE = { Open: 'badge-ok', Draft: 'badge-grey', Closed: 'badge-grey', Expired: 'badge-warn' };

// One item per line in the admin; shown as a bullet list on the website.
export const lines = (text = '') => String(text).split('\n').map((l) => l.replace(/^[-•*]\s*/, '').trim()).filter(Boolean);

export const jobMeta = (job) => [job.type, job.workMode, job.location].filter(Boolean).join(' · ');

// Short reference shown to the applicant and in the admin, e.g. "YNS-7K2QF".
export const appRef = (app) => `YNS-${String(app.id).split('-').pop().slice(-5).toUpperCase()}`;

export const fileSize = (bytes) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);
