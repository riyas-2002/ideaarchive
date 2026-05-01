import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Feather, Lightbulb, Archive, Sparkles, ArrowRight } from 'lucide-react';
import styles from './LandingPage.module.css';

const features = [
  { icon: Lightbulb, title: 'Capture Ideas', desc: 'Log every idea instantly before it slips away. Add context, category, and priority.' },
  { icon: Archive,   title: 'Archive, Don\'t Delete', desc: 'Ideas never disappear. Archive them and revisit later when the timing is right.' },
  { icon: Sparkles,  title: 'Get Inspired', desc: 'Let serendipity work. Surface a random archived idea to reignite your creativity.' },
];

export default function LandingPage() {
  return (
    <div className={styles.page}>
      <nav className={styles.nav}>
        <div className={styles.navLogo}>
          <Feather size={18} strokeWidth={2.5} />
          <span>Idea Archive</span>
        </div>
        <div className={styles.navLinks}>
          <Link to="/login">Sign in</Link>
          <Link to="/register" className={styles.cta}>Get started</Link>
        </div>
      </nav>

      <section className={styles.hero}>
        <motion.div
          className={styles.heroContent}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className={styles.pill}>Creative idea management</div>
          <h1 className={styles.headline}>
            Your ideas deserve<br />
            <span className={styles.accent}>a second chance</span>
          </h1>
          <p className={styles.sub}>
            Capture, organize, and revive your creative ideas. Stop losing brilliant thoughts
            to the chaos — give every idea a permanent home.
          </p>
          <div className={styles.heroActions}>
            <Link to="/register">
              <motion.button
                className={styles.primaryBtn}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Start for free <ArrowRight size={16} />
              </motion.button>
            </Link>
            <Link to="/login" className={styles.secondaryBtn}>Sign in</Link>
          </div>
        </motion.div>

        <motion.div
          className={styles.heroVisual}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <div className={styles.mockCard}>
            <div className={styles.mockDot} style={{ background: '#d4622a' }} />
            <div className={styles.mockDot} style={{ background: '#f59e0b' }} />
            <div className={styles.mockDot} style={{ background: '#22c55e' }} />
            <div className={styles.mockBody}>
              {['AI writing assistant for indie devs', 'Minimal journaling app', 'Local food discovery platform'].map((t, i) => (
                <div key={i} className={styles.mockItem}>
                  <div className={styles.mockIcon}><Lightbulb size={13} /></div>
                  <div>
                    <div className={styles.mockTitle}>{t}</div>
                    <div className={styles.mockMeta}>
                      <span className={styles.mockBadge}>active</span>
                      <span className={styles.mockDate}>Apr 2026</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      <section className={styles.features}>
        <h2 className={styles.featuresTitle}>Everything your ideas need</h2>
        <div className={styles.featuresGrid}>
          {features.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              className={styles.featureCard}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className={styles.featureIcon}><Icon size={20} strokeWidth={1.8} /></div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className={styles.footer}>
        <span>© 2026 Idea Archive · Built with MERN Stack</span>
      </footer>
    </div>
  );
}
