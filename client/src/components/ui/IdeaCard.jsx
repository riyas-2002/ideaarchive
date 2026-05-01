import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MoreHorizontal, Pencil, Archive, Trash2, Globe, Zap, ExternalLink, Ban } from 'lucide-react';
import Badge from './Badge.jsx';
import styles from './IdeaCard.module.css';

export default function IdeaCard({ idea, onEdit, onArchive, onDelete, onPublish, onUnpublish }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const fmt = (d) =>
    new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const isPublished      = idea.publishedToFeed;
  const isPickedFromFeed = idea.pickedFromFeed;

  return (
    <motion.div
      className={`${styles.card} ${isPickedFromFeed ? styles.pickedCard : ''} ${isPublished ? styles.publishedCard : ''}`}
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -2, boxShadow: '0 8px 24px rgba(0,0,0,0.09)' }}
      transition={{ duration: 0.18 }}
    >
      {isPickedFromFeed && (
        <div className={styles.pickedRibbon}>
          <Zap size={11} /> Picked from Idea Feed
        </div>
      )}
      {isPublished && !isPickedFromFeed && (
        <div className={styles.publishedRibbon}>
          <Globe size={11} /> Published to Feed
        </div>
      )}

      <div className={styles.top}>
        <div className={styles.badges}>
          <Badge label={idea.category} />
          <Badge label={idea.status} />
        </div>
        <div className={styles.menuWrap}>
          <button className={styles.menuBtn} onClick={() => setMenuOpen((v) => !v)}>
            <MoreHorizontal size={16} />
          </button>
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                className={styles.menu}
                initial={{ opacity: 0, scale: 0.92, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.12 }}
              >
                <button onClick={() => { onEdit(idea); setMenuOpen(false); }}>
                  <Pencil size={14} /> Edit
                </button>

                {!isPickedFromFeed && (
                  isPublished ? (
                    <button onClick={() => { onUnpublish?.(idea._id); setMenuOpen(false); }}>
                      <Ban size={14} /> Unpublish from Feed
                    </button>
                  ) : (
                    <button className={styles.publish} onClick={() => { onPublish?.(idea._id); setMenuOpen(false); }}>
                      <Globe size={14} /> Publish to Feed
                    </button>
                  )
                )}

                {isPublished && (
                  <a href="/feed" className={styles.viewFeedLink} onClick={() => setMenuOpen(false)}>
                    <ExternalLink size={14} /> View in Feed
                  </a>
                )}

                <button onClick={() => { onArchive(idea._id); setMenuOpen(false); }}>
                  <Archive size={14} /> Archive
                </button>
                <button className={styles.danger} onClick={() => { onDelete(idea._id); setMenuOpen(false); }}>
                  <Trash2 size={14} /> Delete
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <h3 className={styles.title}>{idea.title}</h3>
      <p className={styles.desc}>{idea.description}</p>

      <div className={styles.footer}>
        <span className={styles.date}>{fmt(idea.createdAt)}</span>
        <div className={styles.footerRight}>
          {idea.priority && (
            <span className={`${styles.priority} ${styles[idea.priority]}`}>{idea.priority}</span>
          )}
          {isPublished && (
            <span className={styles.feedBadge} title="Published to Idea Feed"><Globe size={11} /></span>
          )}
          {isPickedFromFeed && (
            <span className={styles.zapBadge} title="Picked from Idea Feed"><Zap size={11} /></span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
