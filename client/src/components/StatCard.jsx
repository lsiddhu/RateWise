import { ArrowUpRight } from "lucide-react";
export default function StatCard({ label, value, icon: Icon, tone = "blue", note }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <div className={`stat-icon ${tone}`}>
          <Icon size={18} />
        </div>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">
        <span className="trend">
          <ArrowUpRight size={13} />
          {note || "Updated just now"}
        </span>
      </div>
    </div>
  );
}
