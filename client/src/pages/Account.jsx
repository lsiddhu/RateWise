import { useState } from "react";
import { KeyRound, Save, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import toast from "react-hot-toast";

export default function Account() {
  const { user, refresh } = useAuth();
  const [profile, setProfile] = useState({
    name: user.name,
    address: user.address || "",
  });
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    password: "",
  });
  const [saving, setSaving] = useState(false);
  async function saveProfile(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await api.patch("/auth/profile", profile);
      await refresh();
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error);
    } finally {
      setSaving(false);
    }
  }
  async function changePassword(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await api.patch("/auth/password", passwords);
      setPasswords({ currentPassword: "", password: "" });
      toast.success("Password changed");
    } catch (error) {
      toast.error(error);
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <span />
            ACCOUNT SETTINGS
          </div>
          <h1>My profile</h1>
          <p>Manage your account details and sign-in security.</p>
        </div>
      </div>
      <div className="settings-grid">
        <form className="panel settings-card" onSubmit={saveProfile}>
          <div className="panel-heading">
            <div className="settings-title-icon">
              <UserRound size={17} />
              <div>
                <h3>Personal details</h3>
                <p>Update the information on your account.</p>
              </div>
            </div>
          </div>
          <label>
            Full name
            <input
              required
              minLength="20"
              maxLength="60"
              value={profile.name}
              onChange={(event) => setProfile({ ...profile, name: event.target.value })}
            />
          </label>
          <label>
            Email address
            <input disabled value={user.email} />
          </label>
          <label>
            Address
            <textarea
              rows="3"
              maxLength="400"
              value={profile.address}
              onChange={(event) =>
                setProfile({ ...profile, address: event.target.value })
              }
              placeholder="Add your address"
            />
          </label>
          <button className="primary-btn" disabled={saving}>
            <Save size={15} /> Save changes
          </button>
        </form>
        <form className="panel settings-card" onSubmit={changePassword}>
          <div className="panel-heading">
            <div className="settings-title-icon">
              <KeyRound size={17} />
              <div>
                <h3>Change password</h3>
                <p>Keep your account secure with a strong password.</p>
              </div>
            </div>
          </div>
          <label>
            Current password
            <input
              required
              type="password"
              value={passwords.currentPassword}
              onChange={(event) =>
                setPasswords({
                  ...passwords,
                  currentPassword: event.target.value,
                })
              }
            />
          </label>
          <label>
            New password
            <input
              required
              type="password"
              minLength="8"
              maxLength="16"
              value={passwords.password}
              onChange={(event) =>
                setPasswords({ ...passwords, password: event.target.value })
              }
            />
            <small className="field-hint">
              8–16 characters, one uppercase letter and one special character.
            </small>
          </label>
          <button className="primary-btn" disabled={saving}>
            <KeyRound size={15} /> Update password
          </button>
        </form>
      </div>
    </>
  );
}
