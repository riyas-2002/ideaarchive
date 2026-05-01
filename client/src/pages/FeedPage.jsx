import { useEffect, useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, MessageCircle, Zap, ZapOff, Trash2,
  Plus, Search, Send, X, ChevronDown, Lightbulb,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { feedAPI } from '../services/api.js';
import useFeedStore from '../store/feedStore.js';
import useAuthStore from '../store/authStore.js';
import Modal from '../components/ui/Modal.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Badge from '../components/ui/Badge.jsx';
import styles from './FeedPage.module.css';

const CATEGORIES = ['All','Technology','Business','Creative','Personal','Education','Health','Other'];
const STATUSES   = ['All','open','picked'];

/* ─── Share Idea Modal ─────────────────────────────────────── */
function ShareModal({ open, onClose, onCreated }) {
  const [form, setForm]     = useState({ title:'', description:'', category:'Other', tags:'' });
  const [loading, setLoad]  = useState(false);

  const change = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      return toast.error('Title and description are required');
    }
    setLoad(true);
    try {
      const payload = {
        ...form,
        tags: form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      };
      const { data } = await feedAPI.createPost(payload);
      onCreated(data);
      toast.success('Idea shared to the feed!');
      onClose();
      setForm({ title:'', description:'', category:'Other', tags:'' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to share idea');
    } finally {
      setLoad(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Share an Idea" width={520}>
      <form onSubmit={submit} className={styles.shareForm}>
        <Input
          label="Title"
          placeholder="What's your idea?"
          value={form.title}
          onChange={change('title')}
          required
        />
        <div className={styles.field}>
          <label className={styles.label}>Description</label>
          <textarea
            className={styles.textarea}
            placeholder="Describe your idea — what problem does it solve? Who is it for?"
            rows={4}
            value={form.description}
            onChange={change('description')}
            required
          />
        </div>
        <div className={styles.row2}>
          <div className={styles.field}>
            <label className={styles.label}>Category</label>
            <select className={styles.select} value={form.category} onChange={change('category')}>
              {CATEGORIES.slice(1).map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <Input
            label="Tags (comma separated)"
            placeholder="ai, mobile, saas"
            value={form.tags}
            onChange={change('tags')}
          />
        </div>
        <div className={styles.shareActions}>
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="accent" loading={loading}>Share Idea</Button>
        </div>
      </form>
    </Modal>
  );
}

/* ─── Comments Panel ───────────────────────────────────────── */
function CommentsPanel({ post, onClose, onAdd, onDelete }) {
  const { user } = useAuthStore();
  const [text, setText]     = useState('');
  const [loading, setLoad]  = useState(false);
  const bottomRef           = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [post.comments?.length]);

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setLoad(true);
    try {
      const { data } = await feedAPI.addComment(post._id, text.trim());
      onAdd(post._id, data);
      setText('');
    } catch {
      toast.error('Failed to add comment');
    } finally {
      setLoad(false);
    }
  };

  const del = async (cid) => {
    try {
      await feedAPI.deleteComment(post._id, cid);
      onDelete(post._id, cid);
    } catch {
      toast.error('Failed to delete comment');
    }
  };

  return (
    <motion.div
      className={styles.commentsPanel}
      initial={{ opacity: 0, x: 32 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 32 }}
      transition={{ duration: 0.22 }}
    >
      <div className={styles.commentsPanelHeader}>
        <span>Comments ({post.comments?.length || 0})</span>
        <button className={styles.closeBtn} onClick={onClose}><X size={16} /></button>
      </div>
      <div className={styles.commentsList}>
        {(!post.comments || post.comments.length === 0) && (
          <p className={styles.noComments}>No comments yet. Be the first!</p>
        )}
        {post.comments?.map((c) => (
          <div key={c._id} className={styles.comment}>
            <div className={styles.commentAvatar}>{c.user?.name?.[0]?.toUpperCase() || '?'}</div>
            <div className={styles.commentBody}>
              <span className={styles.commentAuthor}>{c.user?.name || 'User'}</span>
              <p className={styles.commentText}>{c.text}</p>
              <span className={styles.commentTime}>
                {new Date(c.createdAt).toLocaleDateString('en-US', { month:'short', day:'numeric' })}
              </span>
            </div>
            {user && c.user?._id === user._id && (
              <button className={styles.deleteComment} onClick={() => del(c._id)}>
                <Trash2 size={13} />
              </button>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      {user ? (
        <form onSubmit={submit} className={styles.commentForm}>
          <input
            className={styles.commentInput}
            placeholder="Add a comment…"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" className={styles.sendBtn} disabled={loading || !text.trim()}>
            <Send size={15} />
          </button>
        </form>
      ) : (
        <p className={styles.loginPrompt}>Sign in to comment</p>
      )}
    </motion.div>
  );
}

/* ─── Idea Post Card ───────────────────────────────────────── */
function PostCard({ post, currentUser, onLike, onPick, onDelete, onCommentToggle, commentOpen }) {
  const isAuthor  = currentUser?._id === post.author?._id;
  const isPicker  = currentUser?._id === post.pickedBy?._id;
  const isPicked  = post.status === 'picked';
  const liked     = post._liked ||
    (currentUser && post.likes?.some?.((l) =>
      (typeof l === 'string' ? l : l?._id?.toString?.() ?? l?.toString?.()) === currentUser._id
    ));
  const likeCount = post.likes?.length ?? 0;

  const fmt = (d) =>
    new Date(d).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });

  return (
    <motion.div
      className={`${styles.postCard} ${isPicked ? styles.pickedCard : ''}`}
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.2 }}
    >
      {/* picked banner */}
      <AnimatePresence>
        {isPicked && (
          <motion.div
            className={styles.pickedBanner}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Zap size={13} />
            Picked by <strong>{post.pickedBy?.name || 'someone'}</strong>
          </motion.div>
        )}
      </AnimatePresence>

      {/* header */}
      <div className={styles.postHeader}>
        <div className={styles.authorRow}>
          <div className={styles.authorAvatar}>
            {post.author?.name?.[0]?.toUpperCase() || '?'}
          </div>
          <div>
            <span className={styles.authorName}>{post.author?.name || 'Anonymous'}</span>
            <span className={styles.postDate}>{fmt(post.createdAt)}</span>
          </div>
        </div>
        <div className={styles.postBadges}>
          <Badge label={post.category} />
          <span className={`${styles.statusDot} ${isPicked ? styles.statusPicked : styles.statusOpen}`}>
            {isPicked ? 'Picked' : 'Open'}
          </span>
        </div>
      </div>

      {/* body */}
      <h3 className={styles.postTitle}>{post.title}</h3>
      <p className={styles.postDesc}>{post.description}</p>

      {post.tags?.length > 0 && (
        <div className={styles.postTags}>
          {post.tags.map((t) => (
            <span key={t} className={styles.tag}>#{t}</span>
          ))}
        </div>
      )}

      {/* actions */}
      <div className={styles.postActions}>
        <div className={styles.actionsLeft}>
          {/* like */}
          <motion.button
            className={`${styles.actionBtn} ${liked ? styles.liked : ''}`}
            onClick={() => onLike(post._id)}
            whileTap={{ scale: 0.85 }}
            disabled={!currentUser}
          >
            <Heart size={17} fill={liked ? 'currentColor' : 'none'} strokeWidth={liked ? 0 : 1.8} />
            <span>{likeCount}</span>
          </motion.button>

          {/* comment */}
          <button
            className={`${styles.actionBtn} ${commentOpen ? styles.activeAction : ''}`}
            onClick={() => onCommentToggle(post._id)}
          >
            <MessageCircle size={17} strokeWidth={1.8} />
            <span>{post.comments?.length || 0}</span>
          </button>
        </div>

        <div className={styles.actionsRight}>
          {/* pick / unpick */}
          {currentUser && !isAuthor && (
            <>
              {!isPicked && (
                <motion.button
                  className={styles.pickBtn}
                  onClick={() => onPick(post._id, false)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <Zap size={14} /> Pick this idea
                </motion.button>
              )}
              {isPicked && isPicker && (
                <button className={styles.unpickBtn} onClick={() => onPick(post._id, true)}>
                  <ZapOff size={14} /> Unpick
                </button>
              )}
            </>
          )}

          {/* delete own post */}
          {currentUser && isAuthor && (
            <button className={styles.deleteBtn} onClick={() => onDelete(post._id)}>
              <Trash2 size={15} />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Main Feed Page ───────────────────────────────────────── */
export default function FeedPage() {
  const { posts, total, pages, loading, fetchFeed, addPost, updatePost, removePost,
          patchLike, addComment: storeAddComment, removeComment,
          onPicked, onUnpicked } = useFeedStore();
  const { user } = useAuthStore();

  const [shareOpen,    setShareOpen]    = useState(false);
  const [openComment,  setOpenComment]  = useState(null);
  const [search,       setSearch]       = useState('');
  const [category,     setCategory]     = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page,         setPage]         = useState(1);

  const buildParams = useCallback(() => {
    const p = { page, limit: 12 };
    if (search)                p.search   = search;
    if (category !== 'All')    p.category = category;
    if (statusFilter !== 'All') p.status  = statusFilter;
    return p;
  }, [search, category, statusFilter, page]);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      fetchFeed({ ...buildParams(), page: 1 }, true);
    }, 350);
    return () => clearTimeout(t);
  }, [search, category, statusFilter]);

  useEffect(() => {
    if (page > 1) fetchFeed(buildParams(), page === 1);
  }, [page]);

  const handleLike = async (id) => {
    if (!user) return toast.error('Sign in to like ideas');
    try {
      const { data } = await feedAPI.toggleLike(id);
      patchLike(id, data.likes, data.liked);
    } catch { toast.error('Failed'); }
  };

  const handlePick = async (id, isUnpick) => {
    try {
      if (isUnpick) {
        const { data } = await feedAPI.unpickIdea(id);
        onUnpicked(data);
        toast.success('Idea unpicked and removed from My Ideas');
      } else {
        const { data } = await feedAPI.pickIdea(id);
        onPicked(data.post, data.privateIdea);
        toast.success('🚀 Idea picked! Check My Ideas to start working on it.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this post?')) return;
    try {
      await feedAPI.deletePost(id);
      removePost(id);
      toast.success('Post deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const toggleComment = (id) =>
    setOpenComment((cur) => (cur === id ? null : id));

  const activePost = posts.find((p) => p._id === openComment);

  return (
    <div className={styles.page}>
      {/* ── header ── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Idea Feed</h1>
          <p className={styles.sub}>{total} idea{total !== 1 ? 's' : ''} shared by the community</p>
        </div>
        {user && (
          <Button variant="accent" icon={<Plus size={16} />} onClick={() => setShareOpen(true)}>
            Share Idea
          </Button>
        )}
      </div>

      {/* ── filters ── */}
      <div className={styles.filters}>
        <div className={styles.searchWrap}>
          <Input
            placeholder="Search ideas, tags…"
            icon={<Search size={15} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className={styles.select} value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className={styles.select} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {/* ── main content ── */}
      <div className={`${styles.layout} ${openComment ? styles.withPanel : ''}`}>
        {/* posts grid */}
        <div className={styles.grid}>
          {loading && posts.length === 0 ? (
            [...Array(6)].map((_, i) => <div key={i} className={styles.skeleton} />)
          ) : posts.length === 0 ? (
            <motion.div className={styles.empty} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Lightbulb size={36} strokeWidth={1.2} color="var(--ink-faint)" />
              <h3>No ideas yet</h3>
              <p>Be the first to share an idea with the community.</p>
              {user && (
                <Button variant="accent" icon={<Plus size={15} />} onClick={() => setShareOpen(true)}>
                  Share an Idea
                </Button>
              )}
            </motion.div>
          ) : (
            <AnimatePresence mode="popLayout">
              {posts.map((post) => (
                <PostCard
                  key={post._id}
                  post={post}
                  currentUser={user}
                  onLike={handleLike}
                  onPick={handlePick}
                  onDelete={handleDelete}
                  onCommentToggle={toggleComment}
                  commentOpen={openComment === post._id}
                />
              ))}
            </AnimatePresence>
          )}
        </div>

        {/* comment panel */}
        <AnimatePresence>
          {openComment && activePost && (
            <CommentsPanel
              post={activePost}
              onClose={() => setOpenComment(null)}
              onAdd={storeAddComment}
              onDelete={removeComment}
            />
          )}
        </AnimatePresence>
      </div>

      {/* load more */}
      {page < pages && (
        <div className={styles.loadMore}>
          <Button
            variant="outline"
            icon={<ChevronDown size={16} />}
            loading={loading}
            onClick={() => setPage((p) => p + 1)}
          >
            Load more
          </Button>
        </div>
      )}

      {/* share modal */}
      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        onCreated={addPost}
      />
    </div>
  );
}
