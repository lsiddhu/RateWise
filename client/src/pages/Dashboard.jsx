import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Star,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../services/api";
import StatCard from "../components/StatCard";
import toast from "react-hot-toast";

const COLORS = ["#aab5fb", "#8493f4", "#6678ed", "#4f63e8", "#354acb"];

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">
          <span />
          {eyebrow}
        </div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

function ChartCard({ title, subtitle, children, extra }) {
  return (
    <section className="panel chart-panel">
      <div className="panel-heading">
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
        {extra}
      </div>
      {children}
    </section>
  );
}

function AdminDashboard() {
  const [data, setData] = useState(null);
  const [range, setRange] = useState(7);

  useEffect(() => {
    api
      .get("/admin/stats")
      .then(({ data: result }) => setData(result))
      .catch(toast.error);
  }, []);

  const activity = useMemo(() => {
    if (!data) return [];
    const since = new Date();
    since.setDate(since.getDate() - range + 1);
    const days = Array.from({ length: range }, (_, index) => {
      const date = new Date(since);
      date.setDate(since.getDate() + index);
      return {
        key: date.toLocaleDateString("en-CA"),
        date: date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        ratings: 0,
      };
    });
    data.activity.forEach((value) => {
      const key = new Date(value).toLocaleDateString("en-CA");
      const day = days.find((item) => item.key === key);
      if (day) day.ratings += 1;
    });
    return days;
  }, [data, range]);

  if (!data) return <div className="loading">Loading dashboard…</div>;
  return (
    <>
      <PageHeading
        eyebrow="OVERVIEW"
        title="Good morning, Admin"
        description="Here’s what’s happening across your RateWise community."
        action={
          <button className="outline-btn" onClick={() => window.location.reload()}>
            <Activity size={16} /> Refresh data
          </button>
        }
      />
      <div className="stats-grid">
        <StatCard
          label="Total users"
          value={data.users.toLocaleString()}
          icon={Users}
          note="Across all roles"
        />
        <StatCard
          label="Total stores"
          value={data.stores.toLocaleString()}
          icon={Building2}
          tone="violet"
          note="In the directory"
        />
        <StatCard
          label="Ratings submitted"
          value={data.ratings.toLocaleString()}
          icon={Star}
          tone="amber"
          note="All time"
        />
        <StatCard
          label="Platform rating"
          value={`${Number(data.average).toFixed(1)} / 5`}
          icon={Activity}
          tone="green"
          note="From customer feedback"
        />
      </div>
      <div className="chart-grid">
        <ChartCard
          title="Rating activity"
          subtitle="Submitted ratings over time"
          extra={
            <select
              className="select-compact"
              value={range}
              onChange={(event) => setRange(Number(event.target.value))}
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
            </select>
          }
        >
          <div className="chart-height">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={activity}
                margin={{ top: 8, right: 12, bottom: 0, left: -18 }}
              >
                <defs>
                  <linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#566bea" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="#566bea" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#edf0f5" />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#96a0b1", fontSize: 11 }}
                  minTickGap={22}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#96a0b1", fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    border: "1px solid #edf0f5",
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="ratings"
                  stroke="#586be7"
                  strokeWidth={2.5}
                  fill="url(#activityFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
        <ChartCard title="User distribution" subtitle="Accounts by role">
          <div className="donut-wrap">
            <div className="donut-chart">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.byRole}
                    dataKey="count"
                    nameKey="role"
                    innerRadius={58}
                    outerRadius={79}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {data.byRole.map((entry, index) => (
                      <Cell
                        key={entry.role}
                        fill={["#596de9", "#29b891", "#f5ad4c"][index]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="donut-center">
                <b>{data.users}</b>
                <span>Total users</span>
              </div>
            </div>
            <div className="legend-list">
              {data.byRole.map((entry, index) => (
                <div className="legend-row" key={entry.role}>
                  <i
                    style={{
                      background: ["#596de9", "#29b891", "#f5ad4c"][index],
                    }}
                  />
                  <span>{entry.role.replace("_", " ")}</span>
                  <b>{entry.count}</b>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
        <ChartCard title="Rating distribution" subtitle="How customers rate the stores">
          <div className="chart-height">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.distribution}
                margin={{ top: 12, right: 12, bottom: 0, left: -18 }}
              >
                <CartesianGrid vertical={false} stroke="#edf0f5" />
                <XAxis
                  dataKey="rating"
                  tickFormatter={(value) => `${value} star${value === 1 ? "" : "s"}`}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#96a0b1", fontSize: 11 }}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#96a0b1", fontSize: 11 }}
                />
                <Tooltip />
                <Bar
                  dataKey="count"
                  name="Ratings"
                  fill="#6375ec"
                  radius={[5, 5, 0, 0]}
                  barSize={30}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
        <section className="panel insight-panel">
          <div className="insight-icon">
            <Star size={18} />
          </div>
          <div className="eyebrow">COMMUNITY PULSE</div>
          <h3>Every rating makes the directory more useful.</h3>
          <p>
            There are <strong>{data.ratings.toLocaleString()} customer ratings</strong>{" "}
            across <strong>{data.stores} stores</strong>. Keep the community growing by
            adding new local businesses.
          </p>
          <a href="/stores">
            Manage your stores <ArrowUpRight size={14} />
          </a>
        </section>
      </div>
    </>
  );
}

function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [customerQuery, setCustomerQuery] = useState("");
  const [ratingOrder, setRatingOrder] = useState("desc");
  const [ratingPage, setRatingPage] = useState(1);
  const pageSize = 8;
  useEffect(() => {
    Promise.all([
      api.get("/owner/stats"),
      api.get("/stores", { params: { limit: 100 } }),
    ])
      .then(([stats, stores]) => {
        setData(stats.data);
        setCustomers(
          stores.data.items.flatMap((store) =>
            store.ratings.map((rating) => ({
              ...rating,
              storeName: store.name,
            })),
          ),
        );
      })
      .catch(toast.error);
  }, []);
  const matchingCustomers = useMemo(() => {
    const search = customerQuery.trim().toLocaleLowerCase();
    return customers
      .filter(
        (rating) =>
          !search ||
          rating.user.name.toLocaleLowerCase().includes(search) ||
          rating.user.email.toLocaleLowerCase().includes(search),
      )
      .sort(
        (left, right) =>
          (left.rating - right.rating) * (ratingOrder === "asc" ? 1 : -1),
      );
  }, [customers, customerQuery, ratingOrder]);
  const visibleCustomers = matchingCustomers.slice(
    (ratingPage - 1) * pageSize,
    ratingPage * pageSize,
  );
  if (!data) return <div className="loading">Loading your store dashboard…</div>;
  return (
    <>
      <PageHeading
        eyebrow="STORE OWNER"
        title="Your store at a glance"
        description="Track how customers experience your business."
        action={
          <Link to="/owner/stores/new" className="primary-btn">
            <Plus size={16} /> Add a shop
          </Link>
        }
      />
      <div className="stats-grid owner-stats">
        <StatCard
          label="Average rating"
          value={`${Number(data.average).toFixed(1)} / 5`}
          icon={Star}
          tone="amber"
          note="Across your stores"
        />
        <StatCard
          label="Ratings received"
          value={data.ratings.toLocaleString()}
          icon={Users}
          tone="green"
          note={`${data.stores} store${data.stores === 1 ? "" : "s"} assigned`}
        />
      </div>
      <div className="owner-grid">
        <ChartCard
          title="Rating distribution"
          subtitle="Ratings received across your stores"
        >
          <div className="chart-height">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.distribution}
                margin={{ top: 12, right: 12, bottom: 0, left: -18 }}
              >
                <CartesianGrid vertical={false} stroke="#edf0f5" />
                <XAxis
                  dataKey="rating"
                  tickFormatter={(value) => `${value} star${value === 1 ? "" : "s"}`}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#96a0b1", fontSize: 11 }}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#96a0b1", fontSize: 11 }}
                />
                <Tooltip />
                <Bar
                  dataKey="count"
                  name="Ratings"
                  fill="#6375ec"
                  radius={[5, 5, 0, 0]}
                  barSize={34}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Recent customer ratings</h3>
              <p>Feedback from customers who visited your stores</p>
            </div>
          </div>
          <div className="directory-toolbar owner-rating-toolbar">
            <div className="search-field">
              <Search size={16} />
              <input
                value={customerQuery}
                onChange={(event) => {
                  setCustomerQuery(event.target.value);
                  setRatingPage(1);
                }}
                placeholder="Search customer name or email..."
              />
            </div>
            <select
              className="select-compact"
              value={ratingOrder}
              onChange={(event) => setRatingOrder(event.target.value)}
              aria-label="Sort ratings"
            >
              <option value="desc">Highest rating</option>
              <option value="asc">Lowest rating</option>
            </select>
          </div>
          {visibleCustomers.length ? (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>CUSTOMER</th>
                    <th>STORE</th>
                    <th>RATING</th>
                    <th>DATE</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleCustomers.map((rating) => (
                    <tr key={rating.id}>
                      <td>
                        <b>{rating.user.name}</b>
                        <small>{rating.user.email}</small>
                      </td>
                      <td>{rating.storeName}</td>
                      <td>
                        <span className="rating-pill">★ {rating.rating}.0</span>
                      </td>
                      <td>{new Date(rating.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              {customers.length
                ? "No ratings match your search."
                : "Your customer ratings will appear here."}
            </div>
          )}
          {matchingCustomers.length > pageSize && (
            <div className="pagination owner-rating-pagination">
              <span>
                Showing {(ratingPage - 1) * pageSize + 1}–
                {Math.min(ratingPage * pageSize, matchingCustomers.length)} of{" "}
                {matchingCustomers.length}
              </span>
              <div>
                <button
                  disabled={ratingPage <= 1}
                  onClick={() => setRatingPage((page) => page - 1)}
                >
                  <ChevronLeft size={16} /> Previous
                </button>
                <button
                  disabled={ratingPage * pageSize >= matchingCustomers.length}
                  onClick={() => setRatingPage((page) => page + 1)}
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

export default function Dashboard({ owner = false }) {
  return owner ? <OwnerDashboard /> : <AdminDashboard />;
}
