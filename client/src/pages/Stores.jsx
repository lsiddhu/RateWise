import { useEffect, useState } from "react";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pencil,
  Plus,
  Search,
  Star,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

function StoreForm({ store, onClose, onSaved }) {
  const [form, setForm] = useState(() =>
    store
      ? {
          name: store.name,
          email: store.email,
          address: store.address,
          ownerId: store.ownerId || "",
        }
      : { name: "", email: "", address: "", ownerId: "" },
  );
  const [owners, setOwners] = useState([]);
  useEffect(() => {
    api
      .get("/admin/users?role=STORE_OWNER&limit=100")
      .then(({ data }) => setOwners(data.items));
  }, []);
  async function submit(event) {
    event.preventDefault();
    try {
      const payload = {
        ...form,
        ownerId: form.ownerId || null,
      };
      if (store) {
        await api.patch(`/admin/stores/${store.id}`, payload);
      } else {
        await api.post("/admin/stores", payload);
      }
      toast.success(store ? "Store updated" : "Store added");
      onSaved();
      onClose();
    } catch (error) {
      toast.error(error);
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
            <h2>{store ? "Store details" : "Add a store"}</h2>
            <p>
              {store
                ? "Review this business and update its assigned owner."
                : "Add a business to your directory."}
            </p>
          </div>
          <button type="button" className="icon-button" onClick={onClose}>
            ×
          </button>
        </div>
        <label>
          Store name
          <input
            required
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            placeholder="Business name"
          />
        </label>
        <label>
          Business email
          <input
            type="email"
            required
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            placeholder="hello@business.com"
          />
        </label>
        <label>
          Address
          <input
            required
            maxLength="400"
            value={form.address}
            onChange={(event) => setForm({ ...form, address: event.target.value })}
            placeholder="Street, city"
          />
        </label>
        <label>
          Store owner
          <select
            value={form.ownerId}
            onChange={(event) => setForm({ ...form, ownerId: event.target.value })}
          >
            <option value="">Unassigned</option>
            {owners.map((owner) => (
              <option key={owner.id} value={owner.id}>
                {owner.name} · {owner.email}
              </option>
            ))}
          </select>
        </label>
        <div className="modal-actions">
          <button type="button" className="outline-btn" onClick={onClose}>
            Cancel
          </button>
          <button className="primary-btn">
            Add store <Plus size={15} />
          </button>
        </div>
      </form>
    </div>
  );
}

export default function Stores({ admin = false, mine = false }) {
  const { user } = useAuth();
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("name");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [ratingTarget, setRatingTarget] = useState(null);
  async function load() {
    try {
      const { data: result } = await api.get("/stores", {
        params: { q, sort, page, limit: 9, mine: mine ? "true" : undefined },
      });
      setData(result);
    } catch (error) {
      toast.error(error);
    }
  }
  useEffect(() => {
    load();
  }, [q, sort, page, mine]);
  async function rate(rating) {
    try {
      await api.post("/ratings", {
        storeId: ratingTarget.store.id,
        rating,
      });
      toast.success(
        ratingTarget.store.myRating
          ? "Your rating was updated"
          : "Thanks for your rating",
      );
      setRatingTarget(null);
      load();
    } catch (error) {
      toast.error(error);
    }
  }
  const title = admin
    ? "Store directory"
    : mine
      ? "My ratings"
      : user.role === "STORE_OWNER"
        ? "Your stores"
        : "Find your next favorite";
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <span />
            {admin ? "MANAGEMENT" : mine ? "YOUR FEEDBACK" : "DISCOVER"}
          </div>
          <h1>{title}</h1>
          <p>
            {admin
              ? "Manage every business in the RateWise directory."
              : mine
                ? "The stores you have rated, all in one place."
                : "Explore businesses and share your experience with the community."}
          </p>
        </div>
        {admin && (
          <button
            className="primary-btn"
            onClick={() => {
              setSelectedStore(null);
              setModal(true);
            }}
          >
            <Plus size={16} /> Add a store
          </button>
        )}
      </div>
      <div className="panel directory-panel">
        <div className="directory-toolbar">
          <div className="search-field">
            <Search size={17} />
            <input
              placeholder="Search stores or addresses…"
              value={q}
              onChange={(event) => {
                setQ(event.target.value);
                setPage(1);
              }}
            />
          </div>
          <label className="sort-control">
            Sort by{" "}
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="name">Store name</option>
              {admin && <option value="createdAt">Recently added</option>}
              {!admin && <option value="average">Average rating</option>}
            </select>
          </label>
          <span className="result-count">
            {data.total} {data.total === 1 ? "store" : "stores"}
          </span>
        </div>
        {data.items.length ? (
          <div className="store-grid">
            {data.items.map((store) => (
              <article className="store-card" key={store.id}>
                <div className="store-card-top">
                  <div className="store-icon">
                    <Building2 size={20} />
                  </div>
                  {user.role !== "ADMIN" && (
                    <span className="overall-rating">
                      <Star size={14} fill="currentColor" />{" "}
                      {Number(store.average).toFixed(1)}
                    </span>
                  )}
                </div>
                <h3>{store.name}</h3>
                {admin && (
                  <div className="store-email store-contact">{store.email}</div>
                )}
                <div className="store-location">
                  <MapPin size={14} />
                  {store.address}
                </div>
                <div className="store-divider" />
                <div className="store-foot">
                  <div className="store-rating-info">
                    {admin ? (
                      <>
                        <b>
                          {Number(store.average).toFixed(1)} average ·{" "}
                          {store.ratingCount} ratings
                        </b>
                        <span>{store.owner?.name || "No owner assigned"}</span>
                      </>
                    ) : (
                      <>
                        <span>Your rating</span>
                        <b>
                          {store.myRating ? (
                            <span className="your-rating">★ {store.myRating}.0</span>
                          ) : (
                            "Not rated yet"
                          )}
                        </b>
                      </>
                    )}
                  </div>
                  {user.role === "USER" ? (
                    <button
                      className={`rate-btn ${store.myRating ? "rated" : ""}`}
                      onClick={() => setRatingTarget({ store })}
                    >
                      {store.myRating ? "Update rating" : "Rate store"}{" "}
                      <Star size={14} />
                    </button>
                  ) : admin ? (
                    <button
                      className="table-action"
                      onClick={() => {
                        setSelectedStore(store);
                        setModal(true);
                      }}
                    >
                      <Pencil size={13} /> Edit
                    </button>
                  ) : (
                    <span className="small-rating">{store.ratingCount} reviews</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">
              <Building2 size={23} />
            </div>
            <h3>{mine ? "No ratings just yet" : "No stores found"}</h3>
            <p>
              {mine
                ? "Explore the directory and leave your first rating."
                : "Try another search, or add a store to get started."}
            </p>
          </div>
        )}
        <div className="pagination">
          <span>
            Showing {data.items.length ? (page - 1) * 9 + 1 : 0}–
            {Math.min(page * 9, data.total)} of {data.total}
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
      </div>
      {modal && (
        <StoreForm
          store={selectedStore}
          onClose={() => setModal(false)}
          onSaved={load}
        />
      )}
      {ratingTarget && (
        <div
          className="modal-backdrop"
          onClick={() => setRatingTarget(null)}
          role="presentation"
        >
          <section
            className="modal-card rating-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="rating-title"
          >
            <div className="modal-heading">
              <div>
                <h2 id="rating-title">
                  {ratingTarget.store.myRating
                    ? "Update your rating"
                    : "Rate this store"}
                </h2>
                <p>{ratingTarget.store.name}</p>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setRatingTarget(null)}
                aria-label="Close rating dialog"
              >
                ×
              </button>
            </div>
            <p className="rating-prompt">How was your experience?</p>
            <div className="rating-options" role="group" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`rating-option ${value <= (ratingTarget.store.myRating || 0) ? "selected" : ""}`}
                  onClick={() => rate(value)}
                  aria-label={`${value} star${value === 1 ? "" : "s"}`}
                >
                  <Star size={23} fill="currentColor" />
                  <span>{value}</span>
                </button>
              ))}
            </div>
            <p className="rating-caption">Choose from 1 to 5 stars.</p>
          </section>
        </div>
      )}
    </>
  );
}
