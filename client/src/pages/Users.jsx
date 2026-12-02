import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Users as UsersIcon,
} from "lucide-react";
import api from "../services/api";
import toast from "react-hot-toast";

const blankUser = {
  name: "",
  email: "",
  address: "",
  role: "USER",
  password: "",
};

function UserDialog({ onClose, onSaved }) {
  const [form, setForm] = useState(blankUser);
  const [saving, setSaving] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await api.post("/admin/users", form);
      toast.success("User created");
      onSaved();
      onClose();
    } catch (error) {
      toast.error(error);
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form
        className="modal-card"
        onSubmit={submit}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-heading">
          <div>
            <h2>Add a user</h2>
            <p>Create an account and assign a role.</p>
          </div>
          <button type="button" className="icon-button" onClick={onClose}>
            ×
          </button>
        </div>
        <label>
          Full name
          <input
            required
            minLength="20"
            maxLength="60"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            placeholder="At least 20 characters"
          />
        </label>
        <label>
          Email address
          <input
            required
            type="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            placeholder="name@example.com"
          />
        </label>
        <label>
          Address
          <input
            maxLength="400"
            value={form.address}
            onChange={(event) => setForm({ ...form, address: event.target.value })}
            placeholder="Street, city, country"
          />
        </label>
        <label>
          Role
          <select
            value={form.role}
            onChange={(event) => setForm({ ...form, role: event.target.value })}
          >
            <option value="USER">User</option>
            <option value="STORE_OWNER">Store owner</option>
            <option value="ADMIN">Admin</option>
          </select>
        </label>
        <label>
          Temporary password
          <input
            required
            type="password"
            minLength="8"
            maxLength="16"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            placeholder="8–16 characters"
          />
        </label>
        <div className="modal-actions">
          <button type="button" className="outline-btn" onClick={onClose}>
            Cancel
          </button>
          <button className="primary-btn" disabled={saving}>
            {saving ? "Creating…" : "Create user"} <Plus size={15} />
          </button>
        </div>
      </form>
    </div>
  );
}

function UserDetailsDialog({ user, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: user.name,
    email: user.email,
    address: user.address || "",
    role: user.role,
  });
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await api.patch(`/admin/users/${user.id}`, form);
      toast.success("User details updated");
      onSaved();
      onClose();
    } catch (error) {
      toast.error(error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form
        className="modal-card"
        onSubmit={submit}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-heading">
          <div>
            <h2>User details</h2>
            <p>Review and update this account.</p>
          </div>
          <button type="button" className="icon-button" onClick={onClose}>
            x
          </button>
        </div>
        <label>
          Full name
          <input
            required
            minLength={20}
            maxLength={60}
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />
        </label>
        <label>
          Email address
          <input
            required
            type="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
          />
        </label>
        <label>
          Address
          <input
            maxLength={400}
            value={form.address}
            onChange={(event) => setForm({ ...form, address: event.target.value })}
          />
        </label>
        <label>
          Role
          <select
            value={form.role}
            onChange={(event) => setForm({ ...form, role: event.target.value })}
          >
            <option value="USER">User</option>
            <option value="STORE_OWNER">Store owner</option>
            <option value="ADMIN">Admin</option>
          </select>
        </label>
        <div className="modal-actions">
          <button type="button" className="outline-btn" onClick={onClose}>
            Cancel
          </button>
          <button className="primary-btn" disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function Users() {
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("ALL");
  const [sort, setSort] = useState("name");
  const [order, setOrder] = useState("asc");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  async function load() {
    try {
      const { data: result } = await api.get("/admin/users", {
        params: { q: query, role, sort, order, page, limit: 10 },
      });
      setData(result);
    } catch (error) {
      toast.error(error);
    }
  }
  useEffect(() => {
    load();
  }, [query, role, sort, order, page]);
  function changeSort(value) {
    if (sort === value) setOrder(order === "asc" ? "desc" : "asc");
    else {
      setSort(value);
      setOrder("asc");
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <span />
            MANAGEMENT
          </div>
          <h1>People</h1>
          <p>Manage accounts, roles and contact details.</p>
        </div>
        <button
          className="primary-btn"
          onClick={() => {
            setSelectedUser(null);
            setDialog(true);
          }}
        >
          <Plus size={16} /> Add a user
        </button>
      </div>
      <section className="panel users-panel">
        <div className="directory-toolbar">
          <div className="search-field">
            <Search size={17} />
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search name, email or address…"
            />
          </div>
          <select
            className="select-compact"
            value={role}
            onChange={(event) => {
              setRole(event.target.value);
              setPage(1);
            }}
          >
            <option value="ALL">All roles</option>
            <option value="ADMIN">Admin</option>
            <option value="USER">User</option>
            <option value="STORE_OWNER">Store owner</option>
          </select>
          <span className="result-count">{data.total} accounts</span>
        </div>
        {data.items.length ? (
          <>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>
                      <button
                        className="sort-heading"
                        onClick={() => changeSort("name")}
                      >
                        NAME {sort === "name" && (order === "asc" ? "↑" : "↓")}
                      </button>
                    </th>
                    <th>
                      <button
                        className="sort-heading"
                        onClick={() => changeSort("email")}
                      >
                        EMAIL {sort === "email" && (order === "asc" ? "↑" : "↓")}
                      </button>
                    </th>
                    <th>ADDRESS</th>
                    <th>ROLE</th>
                    <th>
                      <button
                        className="sort-heading"
                        onClick={() => changeSort("createdAt")}
                      >
                        JOINED {sort === "createdAt" && (order === "asc" ? "↑" : "↓")}
                      </button>
                    </th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <div className="person-cell">
                          <div className="person-avatar">
                            {user.name.slice(0, 1).toUpperCase()}
                          </div>
                          <button
                            className="person-edit-button"
                            onClick={() => setSelectedUser(user)}
                          >
                            {user.name}
                          </button>
                        </div>
                      </td>
                      <td>{user.email}</td>
                      <td className="address-cell">{user.address || "—"}</td>
                      <td>
                        <span className={`role-tag role-${user.role.toLowerCase()}`}>
                          {user.role.replace("_", " ")}
                        </span>
                      </td>
                      <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button
                          className="table-action"
                          onClick={() => setSelectedUser(user)}
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pagination">
              <span>
                Showing {(page - 1) * 10 + 1}–{Math.min(page * 10, data.total)} of{" "}
                {data.total}
              </span>
              <div>
                <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
                  <ChevronLeft size={17} />
                  Previous
                </button>
                <button disabled={page >= data.pages} onClick={() => setPage(page + 1)}>
                  Next
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="empty-state">
            <UsersIcon size={25} />
            <h3>No people found</h3>
            <p>Change the filters or add a new account.</p>
          </div>
        )}
      </section>
      {dialog && <UserDialog onClose={() => setDialog(false)} onSaved={load} />}
      {selectedUser && (
        <UserDetailsDialog
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
          onSaved={load}
        />
      )}
    </>
  );
}
