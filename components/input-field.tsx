'use client';

import { useState } from 'react';
import Icon from './icon';
import styles from './input-field.module.css';

interface InputFieldProps {
  id?: string;
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  style?: React.CSSProperties;
  icon?: string;
  autoFocus?: boolean;
  name?: string;
  autoComplete?: string;
  minLength?: number;
  required?: boolean;
  showPeek?: boolean;
}

/* Reusable text input with optional leading icon and password peek toggle */
export default function InputField({
  id,
  placeholder,
  value,
  defaultValue,
  onChange,
  type = 'text',
  style: xStyle = {},
  icon,
  autoFocus,
  name,
  autoComplete,
  minLength,
  required,
  showPeek,
}: InputFieldProps) {
  const [revealed, setRevealed] = useState(false);

  const peekEnabled = Boolean(showPeek && type === 'password');
  const effectiveType = peekEnabled && revealed ? 'text' : type;

  return (
    <div className={styles.wrapper}>
      {icon && (
        <span className={styles.iconWrap}>
          <Icon name={icon} size={14} />
        </span>
      )}
      <input
        id={id}
        type={effectiveType}
        placeholder={placeholder}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        autoFocus={autoFocus}
        name={name}
        autoComplete={autoComplete}
        minLength={minLength}
        required={required}
        className={`${styles.input} ${icon ? styles.hasIcon : ''} ${peekEnabled ? styles.hasPeek : ''}`}
        style={xStyle}
      />
      {peekEnabled && (
        <button
          type="button"
          className={styles.peekBtn}
          onClick={() => setRevealed((v) => !v)}
          aria-label={revealed ? 'Hide password' : 'Show password'}
          aria-pressed={revealed}
        >
          <Icon name={revealed ? 'eyeOff' : 'eye'} size={16} />
        </button>
      )}
    </div>
  );
}
