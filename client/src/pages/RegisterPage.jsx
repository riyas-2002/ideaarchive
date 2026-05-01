import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Feather } from 'lucide-react';
import toast from 'react-hot-toast';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';
import useAuthStore from '../store/authStore.js';
import styles from './AuthPage.module.css';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirm: z.string(),
}).refine((d) => d.password === d.confirm, { message: 'Passwords do not match', path: ['confirm'] });

export default function RegisterPage() {
  const { register: registerUser, loading } = useAuthStore();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async ({ name, email, password }) => {
    try {
      await registerUser({ name, email, password });
      toast.success('Account created!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className={styles.page}>
      <motion.div
        className={styles.card}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className={styles.brand}>
          <Feather size={20} strokeWidth={2.5} />
          <span>Idea Archive</span>
        </div>
        <h1 className={styles.heading}>Create account</h1>
        <p className={styles.sub}>Start archiving your best ideas today.</p>

        <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
          <Input label="Full name" placeholder="Alex Paul" icon={<User size={15} />} error={errors.name?.message} {...register('name')} />
          <Input label="Email" type="email" placeholder="you@example.com" icon={<Mail size={15} />} error={errors.email?.message} {...register('email')} />
          <Input label="Password" type="password" placeholder="••••••••" icon={<Lock size={15} />} error={errors.password?.message} {...register('password')} />
          <Input label="Confirm password" type="password" placeholder="••••••••" icon={<Lock size={15} />} error={errors.confirm?.message} {...register('confirm')} />
          <Button type="submit" variant="accent" size="lg" loading={loading} style={{ width: '100%', justifyContent: 'center' }}>
            Create account
          </Button>
        </form>

        <p className={styles.footer}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
