import type { User } from '@/types';
import styles from './general-tab.module.css';

export type GeneralTabProps = {
  currentUser: User | null;
};

/* General workspace settings - display-only until a Workspace model exists. */
export default function GeneralTab({ currentUser }: GeneralTabProps) {
  const workspaceName = currentUser ? `${currentUser.name}'s workspace` : 'Personal workspace';
  const workspaceSlug = slugify(workspaceName);

  return (
    <div className={styles.section}>
      <div className={styles.sectionHead}>
        <div className={styles.sectionTitle}>Workspace</div>
        <div className={styles.sectionDesc}>This app currently uses a personal workspace for each account.</div>
      </div>

      <div className={styles.field}>
        <div className={styles.fieldLabel}>
          <div className={styles.fieldLabelText}>Workspace name</div>
        </div>
        <div className={styles.fieldValue}>
          <div className={styles.readOnlyValue}>{workspaceName}</div>
        </div>
      </div>

      <div className={styles.field}>
        <div className={styles.fieldLabel}>
          <div className={styles.fieldLabelText}>Workspace URL</div>
          <div className={styles.fieldHint}>Preview only</div>
        </div>
        <div className={styles.fieldValue}>
          <div className={styles.urlInput}>
            <span className={styles.urlPrefix}>taskr.io/</span>
            <span className={styles.urlSlug}>{workspaceSlug}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug || 'personal-workspace';
}
