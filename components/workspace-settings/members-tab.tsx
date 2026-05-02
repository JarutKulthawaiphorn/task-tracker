import Avatar from '@/components/avatar';
import type { User } from '@/types';
import styles from './members-tab.module.css';

export type MembersTabProps = {
  users: User[];
};

/* Members table for the current personal workspace. */
export default function MembersTab({ users }: MembersTabProps) {
  return (
    <>
      <div className={styles.membersHeader}>
        <div>
          <div className={styles.membersTitle}>
            Team members <span className={styles.membersCount}>{users.length} member</span>
          </div>
          <p className={styles.membersNote}>Team invites can be added after a real Workspace model exists.</p>
        </div>
      </div>

      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr className={styles.thead}>
              {['Member', 'Email', 'Role'].map((h, i) => (
                <th key={i} className={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u, i) => (
              <tr
                key={i}
                className={styles.tr}
                style={{ borderBottom: i < users.length - 1 ? '1px solid var(--border)' : 'none' }}
              >
                <td className={styles.td}>
                  <div className={styles.memberCell}>
                    <Avatar name={u.name} size={30} />
                    <div>
                      <div className={styles.memberName}>{u.name}</div>
                      <span className={styles.youTag}>You</span>
                    </div>
                  </div>
                </td>
                <td className={styles.tdMuted}>{u.email}</td>
                <td className={styles.td}>
                  <span className={styles.rolePill}>{titleCase(u.role)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
