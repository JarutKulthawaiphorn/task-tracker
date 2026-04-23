import styles from "./recent-activity-card.module.css";
import Avatar from "../avatar";
import { RecentActivityType } from "@/types";

export type RecentActivityCardProp = {
  recentActivity: RecentActivityType;
  userName?: string;
};

export default function RecentActivityCard({ recentActivityProps }: { recentActivityProps: RecentActivityCardProp[]; }) {
  return (
    <div className={`${styles.activityCard} card p-4.5`}>
      <div className="cardTitle mb-6">
        Recent activity
      </div>
      {recentActivityProps.map((a, i) => (
          <ActivityCard
            key={i}
            userId={a.recentActivity.userId}
            userName={a.userName}
            action={a.recentActivity.action}
            time={a.recentActivity.time}
          />
      ))}
    </div>
  );
}

function ActivityCard({ userId, userName, action, time, }: { userId: string; userName?: string; action: string; time: string; }) {
  return (
    <div className={styles.activityRow}>
      <Avatar userId={userId} size={22} />
      <div className={styles.activityText}>
        <span className={styles.activityName}>{userName}</span>
        <span className={styles.activityAction}>{action}</span>
        <div className={styles.activityTime}>{time}</div>
      </div>
    </div>
  );
}
