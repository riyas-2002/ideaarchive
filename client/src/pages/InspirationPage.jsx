import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, RotateCcw, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import { archiveAPI } from '../services/api.js';
import { useIdeas } from '../hooks/useIdeas.js';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import styles from './InspirationPage.module.css';

export default function InspirationPage() {
  const [idea, setIdea]       = useState(null);
  const [loading, setLoading] = useState(false);
  const { handleRevive }      = useIdeas();

  const fetchInspiration = async () => {
    setLoading(true);
    try {
      const { data } = await archiveAPI.inspiration();
      setIdea(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'No archived ideas found');
      setIdea(null);
    } finally {
      setLoading(false);
    }
  };

  const revive = async () => {
    if (!idea) return;
    await handleRevive(idea._id);
    setIdea(null);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Inspire Me</h1>
        <p className={styles.sub}>Surface a random archived idea. Let serendipity spark something new.</p>
      </div>

      <div className={styles.stage}>
        <AnimatePresence mode="wait">
          {idea ? (
            <motion.div
              key={idea._id}
              className={styles.card}
              initial={{ opacity: 0, scale: 0.93, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93, y: -20 }}
              transition={{ duration: 0.28, type: 'spring', stiffness: 200 }}
            >
              <div className={styles.cardGlow} />
              <div className={styles.cardBadges}>
                <Badge label={idea.category} />
                <Badge label={idea.priority} />
              </div>
              <h2 className={styles.cardTitle}>{idea.title}</h2>
              <p className={styles.cardDesc}>{idea.description}</p>
              {idea.tags?.length > 0 && (
                <div className={styles.tags}>
                  {idea.tags.map((t) => (
                    <span key={t} className={styles.tag}>#{t}</span>
                  ))}
                </div>
              )}
              <div className={styles.cardActions}>
                <Button variant="accent" icon={<Zap size={15} />} onClick={revive}>
                  Revive this idea
                </Button>
                <Button variant="outline" icon={<RotateCcw size={15} />} onClick={fetchInspiration} loading={loading}>
                  Show another
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              className={styles.prompt}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className={styles.promptIcon}>
                <Sparkles size={28} strokeWidth={1.5} />
              </div>
              <h2>Ready for inspiration?</h2>
              <p>We'll pick a random archived idea and bring it back to life.</p>
              <Button variant="accent" size="lg" icon={<Sparkles size={16} />} onClick={fetchInspiration} loading={loading}>
                Inspire me
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
