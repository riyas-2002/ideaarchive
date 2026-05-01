import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

export const ideasAPI = {
  getAll:       (params) => api.get('/ideas', { params }),
  create:       (data)   => api.post('/ideas', data),
  update:       (id, data) => api.put(`/ideas/${id}`, data),
  delete:       (id)     => api.delete(`/ideas/${id}`),
  getStats:     ()       => api.get('/ideas/stats'),
  publishToFeed:   (id)  => api.post(`/ideas/${id}/publish`),
  unpublishFromFeed:(id) => api.post(`/ideas/${id}/unpublish`),
};

export const archiveAPI = {
  archive: (id, data) => api.post(`/archive/${id}`, data),
  getAll: () => api.get('/archive'),
  revive: (id) => api.put(`/archive/${id}/revive`),
  inspiration: () => api.get('/archive/inspiration'),
  public: () => api.get('/archive/public'),
};

export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getAnalytics: () => api.get('/admin/analytics'),
};

export const feedAPI = {
  getFeed:      (params) => api.get('/feed', { params }),
  createPost:   (data)   => api.post('/feed', data),
  toggleLike:   (id)     => api.post(`/feed/${id}/like`),
  addComment:   (id, text) => api.post(`/feed/${id}/comment`, { text }),
  deleteComment:(id, cid)  => api.delete(`/feed/${id}/comment/${cid}`),
  pickIdea:     (id)     => api.post(`/feed/${id}/pick`),
  unpickIdea:   (id)     => api.post(`/feed/${id}/unpick`),
  deletePost:   (id)     => api.delete(`/feed/${id}`),
  getMyPosts:   ()       => api.get('/feed/my-posts'),
  getPickedByMe:()       => api.get('/feed/picked-by-me'),
};

export default api;
