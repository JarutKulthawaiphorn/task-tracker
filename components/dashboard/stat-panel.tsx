import type { StatCardType } from "@/types";
import StatCard from "./stat-card";

export default function StatPanel({statCardData}: {statCardData: StatCardType[]}) {
  return (
    <div className="flex flex-wrap gap-4 mb-7">
      {statCardData.map((card, i) => (
        <StatCard
          key={i}
          label={card.label}
          value={card.value}
          color={card.color}
          sub={card.sub}
        />
      ))}
    </div>
  );
}
