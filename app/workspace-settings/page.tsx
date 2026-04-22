'use client';

import { useState } from 'react';
import AppShell from '@/components/app-shell';
import Avatar from '@/components/avatar';
import Icon from '@/components/icon';
import Btn from '@/components/btn';
import InputField from '@/components/input-field';
import { USERS } from '@/lib/data';
import styles from './workspace-settings.module.css';

type TabId = 'general' | 'members' | 'billing';

/* Workspace settings page — General, Members, Billing tabs */
export default function WorkspaceSettingsPage() {
  const [activeTab, setActiveTab] = useState<TabId>('general');

  const tabs: { id: TabId; label: string; icon: string }[] = [
    { id: 'general', label: 'General', icon: 'workspace' },
    { id: 'members', label: 'Members', icon: 'user' },
    { id: 'billing', label: 'Billing',  icon: 'calendar' },
  ];

  return (
    <AppShell title="Workspace settings">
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
          {activeTab === 'general'  && <GeneralTab />}
          {activeTab === 'members'  && <MembersTab />}
          {activeTab === 'billing'  && <BillingTab />}
        </div>
      </div>
    </AppShell>
  );
}

/* General tab */
function GeneralTab() {
  const [workspaceName, setWorkspaceName] = useState('Acme Corp');

  return (
    <div className={styles.section}>
      <div className={styles.sectionHead}>
        <div className={styles.sectionTitle}>Workspace</div>
        <div className={styles.sectionDesc}>Update your workspace name and icon.</div>
      </div>

      <div className={styles.field}>
        <div className={styles.fieldLabel}>
          <div className={styles.fieldLabelText}>Workspace name</div>
        </div>
        <div className={styles.fieldValue}>
          <InputField value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} placeholder="Workspace name" />
        </div>
      </div>

      <div className={styles.field}>
        <div className={styles.fieldLabel}>
          <div className={styles.fieldLabelText}>Workspace URL</div>
          <div className={styles.fieldHint}>taskr.io/acme-corp</div>
        </div>
        <div className={styles.fieldValue}>
          <div className={styles.urlInput}>
            <span className={styles.urlPrefix}>taskr.io/</span>
            <input defaultValue="acme-corp" className={styles.urlSlug} />
          </div>
        </div>
      </div>

      <Btn>Save changes</Btn>
    </div>
  );
}

/* Members tab */
function MembersTab() {
  return (
    <>
      <div className={styles.membersHeader}>
        <div className={styles.membersTitle}>
          Team members{' '}
          <span className={styles.membersCount}>{USERS.length} members</span>
        </div>
        <Btn icon="plus" size="sm">Invite member</Btn>
      </div>

      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr className={styles.thead}>
              {['Member', 'Email', 'Role', ''].map((h, i) => (
                <th key={i} className={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {USERS.map((u, i) => (
              <tr
                key={u.id}
                className={styles.tr}
                style={{ borderBottom: i < USERS.length - 1 ? '1px solid var(--border)' : 'none' }}
              >
                <td className={styles.td}>
                  <div className={styles.memberCell}>
                    <Avatar userId={u.id} size={30} />
                    <div>
                      <div className={styles.memberName}>{u.name}</div>
                      {u.id === 'u1' && <span className={styles.youTag}>You</span>}
                    </div>
                  </div>
                </td>
                <td className={styles.tdMuted}>{u.email}</td>
                <td className={styles.td}>
                  <select
                    defaultValue={u.role}
                    disabled={u.id === 'u1'}
                    className={styles.roleSelect}
                    style={{ cursor: u.id === 'u1' ? 'default' : 'pointer' }}
                  >
                    <option>Admin</option>
                    <option>Member</option>
                    <option>Viewer</option>
                  </select>
                </td>
                <td className={styles.tdRight}>
                  {u.id !== 'u1' && (
                    <Btn variant="ghost" size="sm" style={{ color: 'var(--danger)' }}>Remove</Btn>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pending invites */}
      <div className={styles.pendingSection}>
        <div className={styles.pendingTitle}>Pending invites</div>
        <div className={styles.pendingCard}>
          <div className={styles.pendingAvatar}>
            <Icon name="user" size={14} color="var(--text-xs)" />
          </div>
          <div className={styles.pendingInfo}>
            <div className={styles.pendingEmail}>jordan@acmecorp.com</div>
            <div className={styles.pendingMeta}>Invited 2 days ago · expires in 5 days</div>
          </div>
          <Btn variant="secondary" size="sm">Resend</Btn>
          <Btn variant="ghost" size="sm">Cancel</Btn>
        </div>
      </div>
    </>
  );
}

/* Billing tab */
function BillingTab() {
  return (
    <div className={styles.section}>
      <div className={styles.sectionHead}>
        <div className={styles.sectionTitle}>Current plan</div>
      </div>
      <div className={styles.planCard}>
        <div className={styles.planTop}>
          <div className={styles.planName}>Pro Plan</div>
          <span className={styles.planBadge}>Active</span>
        </div>
        <div className={styles.planMeta}>$12/member/month · 4 members · Next billing May 21, 2026</div>
        <Btn variant="secondary" size="sm">Manage subscription</Btn>
      </div>
    </div>
  );
}
