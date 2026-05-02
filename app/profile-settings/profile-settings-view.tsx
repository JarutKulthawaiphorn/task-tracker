'use client';

import { useEffect, useState, useActionState } from 'react';
import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import Avatar from '@/components/avatar';
import Icon from '@/components/icon';
import Btn from '@/components/btn';
import InputField from '@/components/input-field';
import { setPasswordAction, changePasswordAction, updateProfileAction } from './actions';
import type { PasswordFormState, ProfileFormState } from './actions';
import { PASSWORD_MIN_LENGTH } from '@/lib/validate-password';
import styles from './profile-settings.module.css';

type TabId = 'profile' | 'password' | 'notifications';

interface ProfileUser {
  name: string;
  email: string;
  avatarUrl: string | null;
}

export interface ProfileSettingsViewProps {
  user: ProfileUser;
  hasPassword: boolean;
  showPasswordSetBanner: boolean;
}

const initialPasswordState: PasswordFormState = { error: '', success: '' };
const initialProfileState: ProfileFormState = { error: '', success: '' };

/* Client-side tab switcher for profile settings */
export default function ProfileSettingsView({ user, hasPassword, showPasswordSetBanner }: ProfileSettingsViewProps) {
  const [activeTab, setActiveTab] = useState<TabId>(showPasswordSetBanner ? 'password' : 'profile');

  const tabs: { id: TabId; label: string; icon: string }[] = [
    { id: 'profile',       label: 'Profile',       icon: 'user' },
    { id: 'password',      label: 'Password',      icon: 'settings' },
    { id: 'notifications', label: 'Notifications', icon: 'bell' },
  ];

  return (
    <div className={styles.layout}>
      {/* Sub-nav */}
      <nav className={styles.subNav}>
        {tabs.map((tab, i) => (
          <button
            key={i}
            onClick={() => setActiveTab(tab.id)}
            className={`${styles.subNavItem} ${activeTab === tab.id ? styles.subNavItemActive : ''}`}
          >
            <Icon name={tab.icon} size={15} />
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Content */}
      <div className={styles.content}>
        {showPasswordSetBanner && <PasswordSetBanner />}
        {activeTab === 'profile'       && <ProfileTab user={user} />}
        {activeTab === 'password'      && <PasswordTab hasPassword={hasPassword} />}
        {activeTab === 'notifications' && <NotificationsTab />}
      </div>
    </div>
  );
}

/* Auto-dismissing confirmation banner shown after first-time password setup */
function PasswordSetBanner() {
  const router = useRouter();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      router.replace('/profile-settings');
    }, 5000);
    return () => clearTimeout(timer);
  }, [router]);

  function handleClose() {
    setVisible(false);
    router.replace('/profile-settings');
  }

  if (!visible) return null;

  return (
    <div className={styles.banner} role="status">
      <span>Your password has been set. You can now sign in with email and password.</span>
      <button className={styles.bannerClose} onClick={handleClose} aria-label="Dismiss">
        x
      </button>
    </div>
  );
}

/* Profile tab content */
function ProfileTab({ user }: { user: ProfileUser }) {
  const [name, setName]   = useState(user.name);
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl ?? '');
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [state, formAction, pending] = useActionState(updateProfileAction, initialProfileState);

  function handleLogout() {
    setIsSigningOut(true);
    void signOut({ callbackUrl: '/login' });
  }

  return (
    <>
      <SettingSection title="Personal info" description="Update your name, email, and profile picture.">
        {state.error && <p className={styles.error}>{state.error}</p>}
        {state.success && <p className={styles.success}>{state.success}</p>}
        <form action={formAction}>
          <SettingField label="Profile photo" hint="Paste an image URL for now. File upload can come later.">
            <div className={styles.photoRow}>
              <Avatar name={name || user.name} avatarUrl={avatarUrl || null} size={56} />
              <InputField
                name="avatarUrl"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://example.com/avatar.png"
                autoComplete="url"
              />
            </div>
          </SettingField>
          <SettingField label="Full name">
            <InputField
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              autoComplete="name"
              required
            />
          </SettingField>
          <SettingField label="Email" hint="Changing email requires a separate verification flow.">
            <div className={styles.readOnlyValue}>{user.email}</div>
          </SettingField>
          <div className={styles.actions}>
            <Btn type="submit" disabled={pending}>{pending ? 'Saving...' : 'Save changes'}</Btn>
          </div>
        </form>
      </SettingSection>

      <SettingSection title="Account session" description="End your current login session on this device.">
        <SettingField label="Log out" hint="You can log in again with Google or email and password.">
          <Btn variant="secondary" onClick={handleLogout} disabled={isSigningOut}>
            {isSigningOut ? 'Logging out...' : 'Log out'}
          </Btn>
        </SettingField>
      </SettingSection>

      <SettingSection title="Danger zone">
        <SettingField label="Delete account" hint="Account deletion is not enabled in this MVP deployment.">
          <Btn variant="danger" disabled>Delete account</Btn>
        </SettingField>
      </SettingSection>
    </>
  );
}

/* Password tab — chooses set vs. change form based on whether the user already has a password */
function PasswordTab({ hasPassword }: { hasPassword: boolean }) {
  return hasPassword ? <ChangePasswordForm /> : <SetPasswordForm />;
}

/* First-time password setup for Google-only accounts */
function SetPasswordForm() {
  const [state, formAction, pending] = useActionState(setPasswordAction, initialPasswordState);

  return (
    <SettingSection
      title="Set a password"
      description="You signed up with Google. Set a password so you can also sign in with email and password."
    >
      {state.error && <p className={styles.error}>{state.error}</p>}

      <form action={formAction}>
        <SettingField label="New password" hint={`At least ${PASSWORD_MIN_LENGTH} characters.`}>
          <InputField
            type="password"
            name="newPassword"
            placeholder="************"
            autoComplete="new-password"
            minLength={PASSWORD_MIN_LENGTH}
            required
            showPeek
          />
        </SettingField>
        <SettingField label="Confirm new password">
          <InputField
            type="password"
            name="confirmPassword"
            placeholder="************"
            autoComplete="new-password"
            minLength={PASSWORD_MIN_LENGTH}
            required
            showPeek
          />
        </SettingField>
        <div className={styles.actions}>
          <Btn type="submit" disabled={pending}>{pending ? 'Saving...' : 'Set password'}</Btn>
        </div>
      </form>
    </SettingSection>
  );
}

/* Change password for users who already have one */
function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState(changePasswordAction, initialPasswordState);

  return (
    <SettingSection title="Change password">
      {state.error && <p className={styles.error}>{state.error}</p>}
      {state.success && <p className={styles.success}>{state.success}</p>}

      <form action={formAction} key={state.success ? 'change-done' : 'change'}>
        <SettingField label="Current password">
          <InputField
            type="password"
            name="currentPassword"
            placeholder="************"
            autoComplete="current-password"
            required
            showPeek
          />
        </SettingField>
        <SettingField label="New password" hint={`At least ${PASSWORD_MIN_LENGTH} characters. Must differ from current.`}>
          <InputField
            type="password"
            name="newPassword"
            placeholder="************"
            autoComplete="new-password"
            minLength={PASSWORD_MIN_LENGTH}
            required
            showPeek
          />
        </SettingField>
        <SettingField label="Confirm new password">
          <InputField
            type="password"
            name="confirmPassword"
            placeholder="************"
            autoComplete="new-password"
            minLength={PASSWORD_MIN_LENGTH}
            required
            showPeek
          />
        </SettingField>
        <div className={styles.actions}>
          <Btn type="submit" disabled={pending}>{pending ? 'Updating...' : 'Update password'}</Btn>
        </div>
      </form>
    </SettingSection>
  );
}

/* Notification preferences are display-only until a settings table exists. */
function NotificationsTab() {
  const items = [
    { label: 'Task assigned to me',        defaultOn: true  },
    { label: 'Task due soon (24h before)', defaultOn: true  },
    { label: '@mentions in comments',      defaultOn: true  },
    { label: 'Status changes on my tasks', defaultOn: false },
    { label: 'Weekly digest',              defaultOn: false },
  ];

  return (
    <SettingSection title="Email notifications" description="Notification preferences are not persisted in this MVP yet.">
      {items.map((item, i) => (
        <NotifToggle key={i} label={item.label} defaultOn={item.defaultOn} disabled />
      ))}
    </SettingSection>
  );
}

/* Single notification toggle row */
function NotifToggle({ label, defaultOn, disabled }: { label: string; defaultOn: boolean; disabled?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div className={styles.notifRow}>
      <span className={styles.notifLabel}>{label}</span>
      <button
        type="button"
        disabled={disabled}
        className={styles.toggle}
        style={{ background: on ? 'var(--primary)' : 'var(--border)' }}
        onClick={() => setOn((v) => !v)}
      >
        <span className={styles.toggleThumb} style={{ left: on ? 18 : 2 }} />
      </button>
    </div>
  );
}

/* Shared section wrapper */
function SettingSection({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className={styles.section}>
      <div className={styles.sectionHead}>
        <div className={styles.sectionTitle}>{title}</div>
        {description && <div className={styles.sectionDesc}>{description}</div>}
      </div>
      {children}
    </div>
  );
}

/* Label + value row */
function SettingField({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className={styles.field}>
      <div className={styles.fieldLabel}>
        <div className={styles.fieldLabelText}>{label}</div>
        {hint && <div className={styles.fieldHint}>{hint}</div>}
      </div>
      <div className={styles.fieldValue}>{children}</div>
    </div>
  );
}
