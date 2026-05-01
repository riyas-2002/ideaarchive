import { useCallback } from 'react';
import toast from 'react-hot-toast';
import useIdeasStore from '../store/ideasStore.js';

export const useIdeas = () => {
  const store = useIdeasStore();

  const handleCreate = useCallback(async (data) => {
    try {
      await store.createIdea(data);
      toast.success('Idea created');
      await store.fetchStats();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to create idea');
      throw err;
    }
  }, []);

  const handleUpdate = useCallback(async (id, data) => {
    try {
      await store.updateIdea(id, data);
      toast.success('Idea updated');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update idea');
      throw err;
    }
  }, []);

  const handleDelete = useCallback(async (id) => {
    try {
      await store.deleteIdea(id);
      toast.success('Idea deleted');
      await store.fetchStats();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete');
      throw err;
    }
  }, []);

  const handleArchive = useCallback(async (id, reason = '') => {
    try {
      await store.archiveIdea(id, reason);
      toast.success('Idea archived');
      await store.fetchStats();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to archive');
      throw err;
    }
  }, []);

  const handleRevive = useCallback(async (id) => {
    try {
      await store.reviveIdea(id);
      toast.success('Idea revived!');
      await store.fetchStats();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to revive');
      throw err;
    }
  }, []);

  return { ...store, handleCreate, handleUpdate, handleDelete, handleArchive, handleRevive };
};
