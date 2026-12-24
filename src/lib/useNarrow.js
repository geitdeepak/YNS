import { useEffect, useState } from 'react';

/* True on phone-width screens, kept in sync with resizes and rotation. */
export default function useNarrow(q = '(max-width: 700px)') {
  const [m, setM] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [q]);
  return m;
}
