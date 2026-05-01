import { create } from 'zustand';
import { ideasAPI, archiveAPI } from '../services/api.js';

const useIdeasStore = create((set, get) => ({
  ideas: [],
  archived: [],
  stats: null,
  loading: false,

  fetchIdeas: async (params) => {
    set({ loading: true });
    const { data } = await ideasAPI.getAll(params);
    set({ ideas: data, loading: false });
  },

  fetchArchived: async () => {
    set({ loading: true });
    const { data } = await archiveAPI.getAll();
    set({ archived: data, loading: false });
  },

  fetchStats: async () => {
    const { data } = await ideasAPI.getStats();
    set({ stats: data });
  },

  createIdea: async (ideaData) => {
    const { data } = await ideasAPI.create(ideaData);
    set((s) => ({ ideas: [data, ...s.ideas] }));
    return data;
  },

  updateIdea: async (id, ideaData) => {
    const { data } = await ideasAPI.update(id, ideaData);
    set((s) => ({ ideas: s.ideas.map((i) => (i._id === id ? data : i)) }));
    return data;
  },

  deleteIdea: async (id) => {
    await ideasAPI.delete(id);
    set((s) => ({ ideas: s.ideas.filter((i) => i._id !== id) }));
  },

  archiveIdea: async (id, reason) => {
    await archiveAPI.archive(id, { reason });
    set((s) => ({ ideas: s.ideas.filter((i) => i._id !== id) }));
  },

  reviveIdea: async (id) => {
    const { data } = await archiveAPI.revive(id);
    set((s) => ({
      archived: s.archived.filter((i) => i._id !== id),
      ideas: [data.idea, ...s.ideas],
    }));
  },

  publishToFeed: async (id) => {
    const { data } = await ideasAPI.publishToFeed(id);
    set((s) => ({ ideas: s.ideas.map((i) => (i._id === id ? data.idea : i)) }));
    return data;
  },

  unpublishFromFeed: async (id) => {
    const { data } = await ideasAPI.unpublishFromFeed(id);
    set((s) => ({ ideas: s.ideas.map((i) => (i._id === id ? data.idea : i)) }));
    return data;
  },
}));

export default useIdeasStore;
