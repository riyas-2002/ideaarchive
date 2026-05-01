import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, SlidersHorizontal, Lightbulb, Zap, Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import useIdeasStore from '../store/ideasStore.js';
import IdeaCard from '../components/ui/IdeaCard.jsx';
import Modal from '../components/ui/Modal.jsx';
import IdeaForm from '../components/ui/IdeaForm.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import styles from './IdeasPage.module.css';

const CATEGORIES = ['All', 'Technology', 'Business', 'Creative', 'Personal', 'Education', 'Health', 'Other'];
const STATUSES   = ['All', 'draft', 'active', 'in-progress', 'completed'];

const TABS = [
  { id: 'mine',   label: 'My Ideas',          icon: Lightbulb },
  { id: 'picked', label: 'Picked from Feed',  icon: Zap       },
];

export default function IdeasPage() {
  const {
    ideas, loading,
    fetchIdeas, createIdea, updateIdea, deleteIdea, archiveIdea,
    publishToFeed, unpublishFromFeed,
    fetchStats,
  } = useIdeasStore();

  const [tab,         setTab]         = useState('mine');
  const [modalOpen,   setModalOpen]   = useState(false);
  const [editing,     setEditing]     = useState(null);
  const [search,      setSearch]      = useState('');
  const [category,    setCategory]    = useState('All');
  const [status,      setStatus]      = useState('All');
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    const params = {};
    if (search)             params.search   = search;
    if (category !== 'All') params.category = category;
    if (status   !== 'All') params.status   = status;
    const t = setTimeout(() => fetchIdeas(params), 300);
    return () => clearTimeout(t);
  }, [search, category, status]);

  // split ideas into tabs
  const myIdeas      = ideas.filter((i) => !i.pickedFromFeed);
  const pickedIdeas  = ideas.filter((i) =>  i.pickedFromFeed);
  const displayed    = tab === 'mine' ? myIdeas : pickedIdeas;

  const openCreate = () => { setEditing(null); setModalOpen(true); };
  const openEdit   = (idea) => { setEditing(idea); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditing(null); };

  const onSubmit = async (data) => {
    setFormLoading(true);
    try {
      if (editing) {
        await updateIdea(editing._id, data);
        toast.success('Idea updated');
      } else {
        await createIdea(data);
        toast.success('Idea created');
      }
      await fetchStats();
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteIdea(id);
      await fetchStats();
      toast.success('Idea deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleArchive = async (id) => {
    try {
      await archiveIdea(id);
      await fetchStats();
      toast.success('Idea archived');
    } catch { toast.error('Failed to archive'); }
  };

  const handlePublish = async (id) => {
    try {
      await publishToFeed(id);
      toast.success('✅ Idea published to the Feed!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to publish');
    }
  };

  const handleUnpublish = async (id) => {
    try {
      await unpublishFromFeed(id);
      toast.success('Idea removed from Feed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to unpublish');
    }
  };

  return (
    <div className={styles.page}>
      {/* ── header ── */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>My Ideas</h1>
          <p className={styles.sub}>
            {myIdeas.length} created · {pickedIdeas.length} picked from feed
          </p>
        </div>
        <Button variant="accent" icon={<Plus size={16} />} onClick={openCreate}>
          New Idea
        </Button>
      </div>

      {/* ── tabs ── */}
      <div className={styles.tabs}>
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`${styles.tab} ${tab === id ? styles.activeTab : ''}`}
            onClick={() => setTab(id)}
          >
            <Icon size={15} strokeWidth={1.8} />
            {label}
            <span className={styles.tabCount}>
              {id === 'mine' ? myIdeas.length : pickedIdeas.length}
            </span>
          </button>
        ))}
      </div>

      {/* ── filters ── */}
      <div className={styles.filters}>
        <div className={styles.searchWrap}>
          <Input
            placeholder="Search ideas…"
            icon={<Search size={15} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className={styles.filterGroup}>
          <SlidersHorizontal size={15} color="var(--ink-faint)" />
          <select className={styles.select} value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select className={styles.select} value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* ── picked-from-feed info banner ── */}
      <AnimatePresence>
        {tab === 'picked' && pickedIdeas.length > 0 && (
          <motion.div
            className={styles.infoBanner}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <Zap size={14} />
            These ideas were picked from the public Idea Feed. Edit them, set their status,
            and track your progress — they're yours to build now.
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── grid ── */}
      {loading ? (
        <div className={styles.loading}>
          {[...Array(6)].map((_, i) => <div key={i} className={styles.skeleton} />)}
        </div>
      ) : displayed.length === 0 ? (
        <motion.div className={styles.empty} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <span className={styles.emptyIcon}>{tab === 'mine' ? '💡' : '⚡'}</span>
          <h3>{tab === 'mine' ? 'No ideas yet' : 'No picked ideas yet'}</h3>
          <p>
            {tab === 'mine'
              ? 'Create your first idea and start building your archive.'
              : 'Head to the Idea Feed and pick an idea to start working on it.'}
          </p>
          {tab === 'mine' ? (
            <Button variant="accent" icon={<Plus size={15} />} onClick={openCreate}>New Idea</Button>
          ) : (
            <Button variant="accent" icon={<Globe size={15} />} onClick={() => window.location.href = '/feed'}>
              Browse Feed
            </Button>
          )}
        </motion.div>
      ) : (
        <motion.div className={styles.grid} layout>
          <AnimatePresence mode="popLayout">
            {displayed.map((idea) => (
              <IdeaCard
                key={idea._id}
                idea={idea}
                onEdit={openEdit}
                onArchive={handleArchive}
                onDelete={handleDelete}
                onPublish={handlePublish}
                onUnpublish={handleUnpublish}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* ── modal ── */}
      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? 'Edit Idea' : 'New Idea'}
        width={560}
      >
        <IdeaForm onSubmit={onSubmit} defaultValues={editing} loading={formLoading} />
      </Modal>
    </div>
  );
}
