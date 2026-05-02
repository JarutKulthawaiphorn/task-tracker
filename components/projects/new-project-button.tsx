'use client';

import { useActionState, useEffect, useId, useState } from 'react';
import Btn from '@/components/btn';
import Icon from '@/components/icon';
import { createProjectAction, type CreateProjectFormState } from '@/app/projects/actions';
import styles from './new-project-button.module.css';

const initialState: CreateProjectFormState = { error: '' };

const PROJECT_COLOR_OPTIONS = [
  '#5B5BD6',
  '#16A34A',
  '#D97706',
  '#DC2626',
  '#7C3AED',
  '#0891B2',
];

interface NewProjectButtonProps {
  trigger?: 'button' | 'card';
}

export default function NewProjectButton({ trigger = 'button' }: NewProjectButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {trigger === 'card' ? (
        <button type="button" className={styles.newCard} onClick={() => setIsOpen(true)}>
          <span className={styles.newCardIcon}>
            <Icon name="plus" size={18} />
          </span>
          <span className={styles.newCardLabel}>New project</span>
        </button>
      ) : (
        <Btn icon="plus" onClick={() => setIsOpen(true)}>
          New project
        </Btn>
      )}

      {isOpen && <NewProjectDialog onClose={() => setIsOpen(false)} />}
    </>
  );
}

function NewProjectDialog({ onClose }: { onClose: () => void }) {
  const titleId = useId();
  const nameId = useId();
  const descriptionId = useId();
  const [state, formAction, pending] = useActionState(createProjectAction, initialState);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className={styles.backdrop} onMouseDown={onClose}>
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <div>
            <h2 id={titleId} className={styles.title}>New project</h2>
            <p className={styles.subtitle}>Create a project for your next group of tasks.</p>
          </div>
          <button type="button" className={styles.closeButton} onClick={onClose} aria-label="Close">
            <Icon name="x" size={16} />
          </button>
        </div>

        {state.error && <p className={styles.error} role="alert">{state.error}</p>}

        <form action={formAction} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor={nameId} className={styles.label}>Name</label>
            <input
              id={nameId}
              name="name"
              className={styles.input}
              placeholder="Website launch"
              maxLength={80}
              autoComplete="off"
              autoFocus
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor={descriptionId} className={styles.label}>Description</label>
            <textarea
              id={descriptionId}
              name="description"
              className={styles.textarea}
              placeholder="Optional short summary"
              maxLength={200}
              rows={3}
            />
          </div>

          <fieldset className={styles.fieldset}>
            <legend className={styles.label}>Color</legend>
            <div className={styles.swatches}>
              {PROJECT_COLOR_OPTIONS.map((color, index) => (
                <label key={index} className={styles.swatchLabel}>
                  <input
                    type="radio"
                    name="color"
                    value={color}
                    aria-label={`${color} project color`}
                    defaultChecked={index === 0}
                    className={styles.swatchInput}
                  />
                  <span className={styles.swatch} style={{ background: color }} />
                </label>
              ))}
            </div>
          </fieldset>

          <div className={styles.actions}>
            <Btn type="button" variant="secondary" onClick={onClose} disabled={pending}>
              Cancel
            </Btn>
            <Btn type="submit" disabled={pending}>
              {pending ? 'Creating...' : 'Create project'}
            </Btn>
          </div>
        </form>
      </div>
    </div>
  );
}
