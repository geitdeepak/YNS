import { useState } from 'react';
import { useData } from '../../state/DataContext';

export function useDraft(keys) {
  const { settings, updateSettings } = useData();
  const pick = () => Object.fromEntries(keys.map((k) => [k, settings[k]]));
  const [draft, setDraft] = useState(pick);
  const dirty = keys.some((k) => JSON.stringify(draft[k]) !== JSON.stringify(settings[k]));
  return { draft, setDraft, dirty, save: (over = {}) => updateSettings({ ...draft, ...over }), reset: () => setDraft(pick()) };
}

