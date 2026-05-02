'use client';

import { useState } from 'react';
import SettingsNav, { type WorkspaceTabId } from './settings-nav';
import GeneralTab from './general-tab';
import MembersTab from './members-tab';
import BillingTab from './billing-tab';
import type { User } from '@/types';
import styles from './workspace-settings-view.module.css';

export type WorkspaceSettingsViewProps = {
  users: User[];
};

/* Orchestrates tab state for workspace settings */
export default function WorkspaceSettingsView({ users }: WorkspaceSettingsViewProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTabId>('general');
  const currentUser = users[0] ?? null;

  return (
    <div className={styles.layout}>
      <SettingsNav activeTab={activeTab} onTabChange={setActiveTab} />
      <div className={styles.content}>
        {activeTab === 'general'  && <GeneralTab currentUser={currentUser} />}
        {activeTab === 'members'  && <MembersTab users={users} />}
        {activeTab === 'billing'  && <BillingTab />}
      </div>
    </div>
  );
}
