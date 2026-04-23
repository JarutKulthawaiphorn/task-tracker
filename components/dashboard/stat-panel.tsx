import { StatCardType } from "@/types";
import StatCard from "./stat-card";

export default function StatPanel({statCardData}: {statCardData: StatCardType[]}) {
  return (
    <div className="flex gap-4 mb-7">
      {statCardData.map((card, index) => (
        <StatCard
          key={index} //TODO: In a real app, use a unique ID instead of index
          label={card.label}
          value={card.value}
          color={card.color}
          sub={card.sub}
        />
      ))}
    </div>
  );
}
