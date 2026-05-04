'use client';

import { useEffect, useState, useActionState } from 'react';
import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import Avatar from '@/components/avatar';
import Icon from '@/components/icon';
import Btn from '@/components/btn';
import InputField from '@/components/input-field';
import {
  changePasswordAction,
  deleteAccountAction,
  setPasswordAction,
  updateNotificationSettingsAction,
  updateProfileAction,
} from './actions';
import type {
  DeleteAccountFormState,
  NotificationFormState,
  PasswordFormState,
  ProfileFormState,
} from './actions';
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
  emailTaskDueSoon: boolean;
  showPasswordSetBanner: boolean;
}

const initialPasswordState: PasswordFormState = { error: '', success: '' };
const initialProfileState: ProfileFormState = { error: '', success: '' };
const initialNotificationState: NotificationFormState = { error: '', success: '' };
const initialDeleteAccountState: DeleteAccountFormState = { error: '', success: '' };

/* Client-side tab switcher for profile settings */
export default function ProfileSettingsView({
  user,
  hasPassword,
  emailTaskDueSoon,
  showPasswordSetBanner,
}: ProfileSettingsViewProps) {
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
        {activeTab === 'notifications' && <NotificationsTab emailTaskDueSoon={emailTaskDueSoon} />}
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
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [state, formAction, pending] = useActionState(updateProfileAction, initialProfileState);

  async function deleteAndSignOut(
    previousState: DeleteAccountFormState,
    formData: FormData
  ): Promise<DeleteAccountFormState> {
    const result = await deleteAccountAction(previousState, formData);
    if (!result.error) {
      await signOut({ callbackUrl: '/login' });
    }
    return result;
  }

  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteAndSignOut,
    initialDeleteAccountState
  );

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
        <SettingField label="Delete account" hint="This permanently deletes your account, projects, tasks, comments, and settings.">
          <Btn
            variant="danger"
            ariaHasPopup="dialog"
            onClick={() => setShowDeleteConfirm(true)}
            disabled={deletePending}
          >
            Delete account
          </Btn>
        </SettingField>
        {deleteState.error && !showDeleteConfirm && <p className={styles.error}>{deleteState.error}</p>}
      </SettingSection>

      {/* Always rendered (visibility via data-open) so the click that opens it
          can never race a freshly-mounted overlay backdrop. */}
      <div
        className={styles.confirmLayer}
        role="dialog"
        aria-modal="true"
        aria-label="Confirm delete account"
        data-open={showDeleteConfirm}
        aria-hidden={!showDeleteConfirm}
        onClick={() => setShowDeleteConfirm(false)}
      >
        <div className={styles.confirmDialog} onClick={(event) => event.stopPropagation()}>
          <div className={styles.confirmIcon}>
            <Icon name="trash" size={18} />
          </div>
          <h3 className={styles.confirmTitle}>Delete account?</h3>
          <p className={styles.confirmText}>
            This permanently deletes <strong>{user.email}</strong> and all task data owned by this account.
          </p>
          {deleteState.error && <p className={styles.error}>{deleteState.error}</p>}
          <form action={deleteAction} className={styles.confirmActions}>
            <Btn
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setShowDeleteConfirm(false)}
              disabled={deletePending}
            >
              Cancel
            </Btn>
            <Btn type="submit" variant="danger" size="sm" icon="trash" disabled={deletePending}>
              {deletePending ? 'Deleting...' : 'Delete account'}
            </Btn>
          </form>
        </div>
      </div>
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

function NotificationsTab({ emailTaskDueSoon }: { emailTaskDueSoon: boolean }) {
  const [enabled, setEnabled] = useState(emailTaskDueSoon);

  async function saveNotificationSettings(
    previousState: NotificationFormState,
    formData: FormData
  ): Promise<NotificationFormState> {
    const nextEnabled = formData.get('emailTaskDueSoon') === 'on';
    const result = await updateNotificationSettingsAction(previousState, formData);
    if (!result.error) setEnabled(nextEnabled);
    return result;
  }

  const [state, formAction, pending] = useActionState(saveNotificationSettings, initialNotificationState);

  return (
    <SettingSection
      title="Email notifications"
      description="Taskr sends this email once for each open assigned task when its due date is today."
    >
      {state.error && <p className={styles.error}>{state.error}</p>}
      {state.success && <p className={styles.success}>{state.success}</p>}
      <form action={formAction}>
        <NotifToggle
          label="Task due today"
          enabled={enabled}
          pending={pending}
        />
      </form>
    </SettingSection>
  );
}

/* Single notification toggle row */
function NotifToggle({ label, enabled, pending }: { label: string; enabled: boolean; pending: boolean }) {
  const nextValue = enabled ? 'off' : 'on';

  return (
    <div className={styles.notifRow}>
      <span className={styles.notifLabel}>{label}</span>
      <input type="hidden" name="emailTaskDueSoon" value={nextValue} />
      <button
        type="submit"
        disabled={pending}
        className={styles.toggle}
        data-on={enabled}
        aria-pressed={enabled}
        aria-label={enabled ? 'Turn off task due today emails' : 'Turn on task due today emails'}
      >
        <span className={styles.toggleThumb} />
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
