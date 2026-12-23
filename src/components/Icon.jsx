// Line icons used across the design (24x24, stroke based).
const PATHS = {
  globe: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M3 12h18', 'M12 3c3 3 3 15 0 18', 'M12 3c-3 3-3 15 0 18'],
  search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', 'M20 20l-3.5-3.5'],
  arrow: ['M5 12h14', 'M13 6l6 6-6 6'],
  back: ['M15 6l-6 6 6 6'],
  check: ['M5 12l5 5 9-10'],
  shield: ['M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z'],
  clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 7v5l3 2'],
  user: ['M16 20v-1a4 4 0 0 0-8 0v1', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8'],
  chat: ['M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z'],
  whatsapp: ['M21 12a9 9 0 0 1-13.5 7.8L3 21l1.2-4.5A9 9 0 1 1 21 12z', 'M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2z'],
  phone: ['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2'],
  mail: ['M4 6h16v12H4z', 'M4 7l8 6 8-6'],
  pin: ['M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z', 'M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  menu: ['M4 7h16', 'M4 12h16', 'M4 17h16'],
  plus: ['M12 5v14', 'M5 12h14'],
  minus: ['M5 12h14'],
  dashboard: ['M4 13h6V4H4z', 'M14 20h6v-9h-6z', 'M4 20h6v-3H4z', 'M14 4v3h6V4z'],
  list: ['M4 6h16', 'M4 12h16', 'M4 18h10'],
  doc: ['M5 4h10l4 4v12H5z', 'M14 4v5h5'],
  settings: ['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M4 12h2', 'M18 12h2', 'M12 4v2', 'M12 18v2'],
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M9 3v4', 'M15 3v4'],
  upload: ['M12 16V4', 'M7 9l5-5 5 5', 'M4 20h16'],
  link: ['M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1', 'M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1'],
  lock: ['M6 11h12v9H6z', 'M8 11V8a4 4 0 0 1 8 0v3'],
  logout: ['M15 4h4v16h-4', 'M10 16l-4-4 4-4', 'M6 12h11'],
  external: ['M14 4h6v6', 'M20 4l-9 9', 'M18 14v6H4V6h6'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13'],
  edit: ['M4 20h4L19 9l-4-4L4 16z'],
  bulb: ['M9 18h6', 'M10 21h4', 'M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z'],
  building: ['M4 21V5l8-2v18', 'M12 8h8v13', 'M2 21h20', 'M7 8h2', 'M7 12h2', 'M7 16h2', 'M15 12h2', 'M15 16h2'],
  briefcase: ['M3 8h18v12H3z', 'M8 8V5h8v3', 'M3 13h18'],
  scale: ['M12 4v16', 'M5 7h14', 'M8 20h8', 'M5 7l-3 6a3 3 0 0 0 6 0z', 'M19 7l-3 6a3 3 0 0 0 6 0z'],
  gavel: ['M14 4l6 6', 'M11 7l6 6', 'M12.5 5.5l-4 4 6 6 4-4', 'M9.5 11.5L3 18l3 3 6.5-6.5', 'M14 21h7'],
  sign: ['M6 3h9l4 4v8', 'M6 3v18h7', 'M9 9h6', 'M9 13h4', 'M15 21c1-2 2-3 3-3s1 2 2 2 1-1 2-1'],
  award: ['M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12z', 'M8.5 14L7 21l5-3 5 3-1.5-7'],
  users: ['M17 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1', 'M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8', 'M21 20v-1a4 4 0 0 0-3-3.9', 'M16 3.1a4 4 0 0 1 0 7.8'],
  sparkle: ['M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z', 'M19 17l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z'],
  target: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M12 12h.01'],
  handshake: ['M3 11l4-4 4 2 3-2 3 1 4 4', 'M3 11l5 5c1 1 2 1 3 0l1-1', 'M21 11l-5 5c-1 1-2 1-3 0', 'M10 13l2 2'],
  book: ['M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z', 'M4 19V5', 'M9 7h6'],
  language: ['M4 5h8', 'M8 3v2', 'M6 5c0 4 2 7 6 9', 'M10 5c-1 4-3 7-6 9', 'M13 21l4-10 4 10', 'M14.5 17h5'],
  quote: ['M7 7h4v4c0 3-2 5-4 6', 'M15 7h4v4c0 3-2 5-4 6'],
};

export default function Icon({ name, size = 18, stroke = 1.8, ...rest }) {
  const paths = PATHS[name] || [];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...rest}>
      {paths.map((d) => <path key={d} d={d} />)}
    </svg>
  );
}
