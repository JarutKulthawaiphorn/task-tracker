'use client';

import Icon from './icon';
import styles from './btn.module.css';

type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type BtnSize = 'sm' | 'md' | 'lg';

interface BtnProps {
  children?: React.ReactNode;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  variant?: BtnVariant;
  size?: BtnSize;
  icon?: string;
  className?: string;
  style?: React.CSSProperties;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  ariaHasPopup?: 'dialog' | 'menu' | boolean;
}

/* Reusable button with variant and size options */
export default function Btn({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  icon,
  className = '',
  style: xStyle = {},
  type = 'button',
  disabled,
  ariaHasPopup,
}: BtnProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-haspopup={ariaHasPopup}
      className={`${styles.btn} ${styles[variant]} ${styles[size]} ${className}`}
      style={xStyle}
    >
      {icon && <Icon name={icon} size={14} />}
      {children}
    </button>
  );
}
