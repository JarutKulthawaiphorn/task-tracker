import styles from "./recent-activity-card.module.css";
import Avatar from "../avatar";
import type { RecentActivityType } from "@/types";

export type RecentActivityCardProp = {
  recentActivity: RecentActivityType;
  userName?: string;
  userAvatarUrl?: string | null;
};

export default function RecentActivityCard({ recentActivityProps }: { recentActivityProps: RecentActivityCardProp[] }) {
  return (
    <div className={`${styles.activityCard} card p-4.5`}>
      <div className="cardTitle mb-6">
        Recent activity
      </div>
      {recentActivityProps.map((a, i) => (
        <ActivityCard
          key={i}
          userName={a.userName ?? "Unknown"}
          userAvatarUrl={a.userAvatarUrl}
          action={a.recentActivity.action}
          taskTitle={a.recentActivity.taskTitle}
          time={a.recentActivity.time}
        />
      ))}
      {recentActivityProps.length === 0 && (
        <p style={{ fontSize: "var(--font-sm)", color: "var(--text-muted)" }}>No activity yet.</p>
      )}
    </div>
  );
}

function ActivityCard({ userName, userAvatarUrl, action, taskTitle, time }: {
  userName: string;
  userAvatarUrl?: string | null;
  action: string;
  taskTitle: string;
  time: string;
}) {
  return (
    <div className={styles.activityRow}>
      <Avatar name={userName} avatarUrl={userAvatarUrl} size={22} />
      <div className={styles.activityText}>
        <span className={styles.activityName}>{userName}</span>
        <span className={styles.activityAction}>{action}</span>
        <span className={styles.taskTitle}>{taskTitle}</span>
        <div className={styles.activityTime}>{time}</div>
      </div>
    </div>
  );
}
