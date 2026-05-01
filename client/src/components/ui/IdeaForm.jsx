import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Input from '../ui/Input.jsx';
import Button from '../ui/Button.jsx';
import styles from './IdeaForm.module.css';

const schema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.string().min(1, 'Pick a category'),
  status: z.string().min(1, 'Pick a status'),
  priority: z.string().min(1, 'Pick a priority'),
  tags: z.string().optional(),
});

const CATEGORIES = ['Technology', 'Business', 'Creative', 'Personal', 'Education', 'Health', 'Other'];
const STATUSES   = ['draft', 'active', 'in-progress', 'completed'];
const PRIORITIES = ['low', 'medium', 'high'];

export default function IdeaForm({ onSubmit, defaultValues, loading }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: defaultValues || {
      title: '', description: '', category: 'Other',
      status: 'draft', priority: 'medium', tags: '',
    },
  });

  useEffect(() => {
    if (defaultValues) {
      reset({
        ...defaultValues,
        tags: Array.isArray(defaultValues.tags) ? defaultValues.tags.join(', ') : '',
      });
    }
  }, [defaultValues, reset]);

  const submit = (data) => {
    const payload = {
      ...data,
      tags: data.tags ? data.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
    };
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(submit)} className={styles.form}>
      <Input
        label="Title"
        placeholder="What's the idea?"
        error={errors.title?.message}
        {...register('title')}
      />

      <div className={styles.field}>
        <label className={styles.label}>Description</label>
        <textarea
          className={`${styles.textarea} ${errors.description ? styles.err : ''}`}
          placeholder="Describe your idea in detail..."
          rows={4}
          {...register('description')}
        />
        {errors.description && <p className={styles.errMsg}>{errors.description.message}</p>}
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label}>Category</label>
          <select className={styles.select} {...register('category')}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          {errors.category && <p className={styles.errMsg}>{errors.category.message}</p>}
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Status</label>
          <select className={styles.select} {...register('status')}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Priority</label>
          <select className={styles.select} {...register('priority')}>
            {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
      </div>

      <Input
        label="Tags (comma separated)"
        placeholder="design, startup, ai"
        {...register('tags')}
      />

      <div className={styles.actions}>
        <Button type="submit" variant="accent" loading={loading}>
          {defaultValues ? 'Save Changes' : 'Create Idea'}
        </Button>
      </div>
    </form>
  );
}
