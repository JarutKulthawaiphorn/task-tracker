'use client';

import { useState } from 'react';
import Btn from '@/components/btn';
import InputField from '@/components/input-field';
import styles from './general-tab.module.css';

/* General workspace settings — name and URL */
export default function GeneralTab() {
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
          <InputField
            value={workspaceName}
            onChange={(e) => setWorkspaceName(e.target.value)}
            placeholder="Workspace name"
          />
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
