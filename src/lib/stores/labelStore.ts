import { writable } from 'svelte/store';

export interface Label {
  id: string;
  full_name: string;
  class_name: string;
  subject: string;
  school_year: string;
  school_name: string;
}

const createLabelStore = () => {
  const { subscribe, set, update } = writable<Label[]>([]);

  return {
    subscribe,
    set,
    update,
    addLabel: (label: Omit<Label, 'id'>) => update(items => [...items, { ...label, id: crypto.randomUUID() }]),
    removeLabel: (id: string) => update(items => items.filter(i => i.id !== id)),
    clear: () => set([])
  };
};

export const labels = createLabelStore();
