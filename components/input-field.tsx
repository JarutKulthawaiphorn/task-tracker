'use client';

import Icon from './icon';
import styles from './input-field.module.css';

interface InputFieldProps {
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  style?: React.CSSProperties;
  icon?: string;
  autoFocus?: boolean;
  name?: string;
}

/* Reusable text input with optional leading icon */
export default function InputField({
  placeholder,
  value,
  onChange,
  type = 'text',
  style: xStyle = {},
  icon,
  autoFocus,
  name,
}: InputFieldProps) {
  return (
    <div className={styles.wrapper}>
      {icon && (
        <span className={styles.iconWrap}>
          <Icon name={icon} size={14} />
        </span>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        autoFocus={autoFocus}
        name={name}
        className={`${styles.input} ${icon ? styles.hasIcon : ''}`}
        style={xStyle}
      />
    </div>
  );
}
