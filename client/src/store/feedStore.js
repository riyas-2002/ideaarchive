import { create } from 'zustand';
import { feedAPI } from '../services/api.js';

const useFeedStore = create((set, get) => ({
  posts:       [],
  total:       0,
  page:        1,
  pages:       1,
  loading:     false,
  hasMore:     true,
  pickedIdeas: [],   // private ideas auto-created when user picks from feed

  fetchFeed: async (params = {}, replace = true) => {
    set({ loading: true });
    const { data } = await feedAPI.getFeed(params);
    set((s) => ({
      posts:   replace ? data.posts : [...s.posts, ...data.posts],
      total:   data.total,
      page:    data.page,
      pages:   data.pages,
      hasMore: data.page < data.pages,
      loading: false,
    }));
  },

  addPost: (post) => set((s) => ({ posts: [post, ...s.posts], total: s.total + 1 })),

  updatePost: (updated) =>
    set((s) => ({ posts: s.posts.map((p) => (p._id === updated._id ? updated : p)) })),

  removePost: (id) =>
    set((s) => ({ posts: s.posts.filter((p) => p._id !== id), total: s.total - 1 })),

  patchLike: (id, likes, liked) =>
    set((s) => ({
      posts: s.posts.map((p) =>
        p._id === id ? { ...p, likes: Array(likes).fill(null), _liked: liked } : p
      ),
    })),

  addComment: (postId, comment) =>
    set((s) => ({
      posts: s.posts.map((p) =>
        p._id === postId ? { ...p, comments: [...p.comments, comment] } : p
      ),
    })),

  removeComment: (postId, commentId) =>
    set((s) => ({
      posts: s.posts.map((p) =>
        p._id === postId
          ? { ...p, comments: p.comments.filter((c) => c._id !== commentId) }
          : p
      ),
    })),

  // called after a successful pick — store the returned private idea
  onPicked: (updatedPost, privateIdea) =>
    set((s) => ({
      posts:       s.posts.map((p) => (p._id === updatedPost._id ? updatedPost : p)),
      pickedIdeas: [privateIdea, ...s.pickedIdeas],
    })),

  // called after unpick — remove the private idea from local list
  onUnpicked: (updatedPost) =>
    set((s) => ({
      posts: s.posts.map((p) => (p._id === updatedPost._id ? updatedPost : p)),
      pickedIdeas: s.pickedIdeas.filter(
        (i) => i.feedSourcePostId !== updatedPost._id
      ),
    })),
}));

export default useFeedStore;
