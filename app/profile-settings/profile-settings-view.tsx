'use client';

import { useState } from 'react';
import { signOut } from 'next-auth/react';
import Avatar from '@/components/avatar';
import Icon from '@/components/icon';
import Btn from '@/components/btn';
import InputField from '@/components/input-field';
import styles from './profile-settings.module.css';

type TabId = 'profile' | 'password' | 'notifications';

interface ProfileUser {
  name: string;
  email: string;
  avatarUrl: string | null;
}

export interface ProfileSettingsViewProps {
  user: ProfileUser;
}

/* Client-side tab switcher for profile settings */
export default function ProfileSettingsView({ user }: ProfileSettingsViewProps) {
  const [activeTab, setActiveTab] = useState<TabId>('profile');

  const tabs: { id: TabId; label: string; icon: string }[] = [
    { id: 'profile',       label: 'Profile',       icon: 'user' },
    { id: 'password',      label: 'Password',      icon: 'settings' },
    { id: 'notifications', label: 'Notifications', icon: 'bell' },
  ];

  return (
    <div className={styles.layout}>
      {/* Sub-nav */}
      <nav className={styles.subNav}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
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
        {activeTab === 'profile'       && <ProfileTab user={user} />}
        {activeTab === 'password'      && <PasswordTab />}
        {activeTab === 'notifications' && <NotificationsTab />}
      </div>
    </div>
  );
}

/* Profile tab content */
function ProfileTab({ user }: { user: ProfileUser }) {
  const [name, setName]   = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [isSigningOut, setIsSigningOut] = useState(false);

  function handleLogout() {
    setIsSigningOut(true);
    void signOut({ callbackUrl: '/login' });
  }

  return (
    <>
      <SettingSection title="Personal info" description="Update your name, email, and profile picture.">
        <SettingField label="Profile photo" hint="JPG, PNG or GIF. Max 2MB.">
          <div className={styles.photoRow}>
            <Avatar name={user.name} avatarUrl={user.avatarUrl} size={56} />
            <div>
              <Btn variant="secondary" size="sm">Upload photo</Btn>
              <p className={styles.photoHint}>or drag and drop</p>
            </div>
          </div>
        </SettingField>
        <SettingField label="Full name">
          <InputField value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
        </SettingField>
        <SettingField label="Email" hint="Changing email requires verification.">
          <InputField type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" />
        </SettingField>
        <SettingField label="Timezone">
          <select className={styles.select}>
            <option>Pacific Time (UTC-8)</option>
            <option>Eastern Time (UTC-5)</option>
            <option>UTC</option>
          </select>
        </SettingField>
        <div className={styles.actions}>
          <Btn>Save changes</Btn>
          <Btn variant="secondary">Cancel</Btn>
        </div>
      </SettingSection>

      <SettingSection title="Account session" description="End your current login session on this device.">
        <SettingField label="Log out" hint="You can log in again with Google or email and password.">
          <Btn variant="secondary" onClick={handleLogout} disabled={isSigningOut}>
            {isSigningOut ? 'Logging out...' : 'Log out'}
          </Btn>
        </SettingField>
      </SettingSection>

      <SettingSection title="Danger zone">
        <SettingField label="Delete account" hint="Permanently deletes your account and all data. This cannot be undone.">
          <Btn variant="danger">Delete account</Btn>
        </SettingField>
      </SettingSection>
    </>
  );
}

/* Password tab content */
function PasswordTab() {
  return (
    <SettingSection title="Change password">
      {(['Current password', 'New password', 'Confirm new password'] as const).map((label) => (
        <SettingField key={label} label={label}>
          <InputField type="password" placeholder="••••••••" onChange={() => {}} />
        </SettingField>
      ))}
      <div className={styles.actions}>
        <Btn>Update password</Btn>
      </div>
    </SettingSection>
  );
}

/* Notification toggles */
function NotificationsTab() {
  const items = [
    { label: 'Task assigned to me',        defaultOn: true  },
    { label: 'Task due soon (24h before)', defaultOn: true  },
    { label: '@mentions in comments',      defaultOn: true  },
    { label: 'Status changes on my tasks', defaultOn: false },
    { label: 'Weekly digest',              defaultOn: false },
  ];

  return (
    <SettingSection title="Email notifications" description="Choose which emails you'd like to receive.">
      {items.map((item) => (
        <NotifToggle key={item.label} label={item.label} defaultOn={item.defaultOn} />
      ))}
    </SettingSection>
  );
}

/* Single notification toggle row */
function NotifToggle({ label, defaultOn }: { label: string; defaultOn: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div className={styles.notifRow}>
      <span className={styles.notifLabel}>{label}</span>
      <button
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
