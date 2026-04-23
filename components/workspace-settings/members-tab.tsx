import Avatar from '@/components/avatar';
import Icon from '@/components/icon';
import Btn from '@/components/btn';
import type { User } from '@/types';
import styles from './members-tab.module.css';

export type MembersTabProps = {
  users: User[];
};

/* Members table and pending invites for workspace settings */
export default function MembersTab({ users }: MembersTabProps) {
  return (
    <>
      <div className={styles.membersHeader}>
        <div className={styles.membersTitle}>
          Team members{' '}
          <span className={styles.membersCount}>{users.length} members</span>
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
            {users.map((u, i) => (
              <tr
                key={u.id}
                className={styles.tr}
                style={{ borderBottom: i < users.length - 1 ? '1px solid var(--border)' : 'none' }}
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
