import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Clock } from 'lucide-react';
import { useIdeas } from '../hooks/useIdeas.js';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import styles from './ArchivePage.module.css';

export default function ArchivePage() {
  const { archived, loading, fetchArchived, handleRevive } = useIdeas();

  useEffect(() => { fetchArchived(); }, []);

  const fmt = (d) =>
    new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Archive</h1>
          <p className={styles.sub}>{archived.length} archived idea{archived.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {loading ? (
        <div className={styles.list}>
          {[...Array(4)].map((_, i) => <div key={i} className={styles.skeleton} />)}
        </div>
      ) : archived.length === 0 ? (
        <motion.div className={styles.empty} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <span>📦</span>
          <h3>Archive is empty</h3>
          <p>Ideas you archive will appear here for safekeeping.</p>
        </motion.div>
      ) : (
        <motion.div className={styles.list} layout>
          <AnimatePresence mode="popLayout">
            {archived.map((idea, i) => (
              <motion.div
                key={idea._id}
                className={styles.row}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ delay: i * 0.04 }}
                layout
              >
                <div className={styles.rowLeft}>
                  <div className={styles.rowIcon}>
                    <Clock size={15} strokeWidth={1.8} />
                  </div>
                  <div className={styles.rowContent}>
                    <h3 className={styles.rowTitle}>{idea.title}</h3>
                    <p className={styles.rowDesc}>{idea.description}</p>
                    <div className={styles.rowMeta}>
                      <Badge label={idea.category} />
                      <span className={styles.rowDate}>Archived · {fmt(idea.updatedAt)}</span>
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  icon={<RotateCcw size={14} />}
                  onClick={() => handleRevive(idea._id)}
                >
                  Revive
                </Button>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
