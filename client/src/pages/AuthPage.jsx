import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Eye, EyeOff, Star } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(16, "Use no more than 16 characters")
  .regex(/[A-Z]/, "Add at least one uppercase letter")
  .regex(/[^A-Za-z0-9]/, "Add at least one special character");

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

const registrationSchema = loginSchema.extend({
  name: z.string().min(20, "Your name must be at least 20 characters").max(60),
  address: z.string().max(400, "Address must be 400 characters or fewer"),
  password: passwordSchema,
});

function Brand() {
  return (
    <div className="brand">
      <div className="brand-mark">
        <Star size={18} fill="currentColor" />
      </div>
      <span>ratewise</span>
    </div>
  );
}

export default function AuthPage({ register = false }) {
  const { login, register: createAccount } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const schema = register ? registrationSchema : loginSchema;
  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "", address: "" },
  });

  async function submit(values) {
    setBusy(true);
    try {
      const user = register ? await createAccount(values) : await login(values);
      const destination =
        user.role === "ADMIN"
          ? "/admin"
          : user.role === "STORE_OWNER"
            ? "/owner"
            : "/explore";
      navigate(destination);
      toast.success(register ? "Welcome to RateWise" : "Welcome back");
    } catch (error) {
      toast.error(typeof error === "string" ? error : "Could not sign in");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <Brand />
        <div className="auth-pitch">
          <div className="eyebrow">
            <span /> STORE INTELLIGENCE, MADE SIMPLE
          </div>
          <h1>
            Every rating
            <br />
            has a <em>story.</em>
          </h1>
          <p>
            Turn customer feedback into your next great decision. One clear view for
            every store.
          </p>
          <div className="quote-card">
            <div className="quote-stars" aria-label="Five stars">
              &#9733;&#9733;&#9733;&#9733;&#9733;
            </div>
            <p>
              &ldquo;RateWise helped us understand what our customers really
              value.&rdquo;
            </p>
            <div className="quote-person">
              <div className="quote-avatar">JM</div>
              <div>
                <b>Jamie Morgan</b>
                <span>Store owner, Northstar Coffee</span>
              </div>
            </div>
          </div>
        </div>
        <div className="auth-aside-foot">
          &copy; 2025 RateWise Inc.
          <span>Privacy&nbsp;&nbsp; &middot; &nbsp;&nbsp;Terms</span>
        </div>
      </aside>

      <section className="auth-main">
        <div className="auth-form-wrap">
          <div className="mobile-auth-brand">
            <Brand />
          </div>
          <div className="form-kicker">{register ? "GET STARTED" : "WELCOME BACK"}</div>
          <h2>{register ? "Create your account" : "Sign in to RateWise"}</h2>
          <p className="form-sub">
            {register
              ? "Discover stores and share your experience."
              : "Your dashboard is ready when you are."}
          </p>

          <form onSubmit={handleSubmit(submit)} noValidate>
            {register && (
              <label>
                Full name
                <input
                  {...registerField("name")}
                  maxLength={60}
                  placeholder="At least 20 characters"
                />
                {errors.name && (
                  <small className="field-error">{errors.name.message}</small>
                )}
              </label>
            )}

            <label>
              Email address
              <input
                {...registerField("email")}
                type="email"
                placeholder="you@example.com"
              />
              {errors.email && (
                <small className="field-error">{errors.email.message}</small>
              )}
            </label>

            {register && (
              <label>
                Address <span className="optional">Optional</span>
                <input
                  {...registerField("address")}
                  maxLength={400}
                  placeholder="Street, city, country"
                />
                {errors.address && (
                  <small className="field-error">{errors.address.message}</small>
                )}
              </label>
            )}

            <label>
              Password
              <div className="password-field">
                <input
                  {...registerField("password")}
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  maxLength={16}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password ? (
                <small className="field-error">{errors.password.message}</small>
              ) : register ? (
                <small className="field-hint">
                  8–16 characters, one uppercase letter and one special character
                </small>
              ) : null}
            </label>

            {!register && (
              <div className="forgot">
                Secure, private access <span>HTTP-only session</span>
              </div>
            )}

            <button className="primary-btn auth-submit" disabled={busy}>
              {busy ? "Please wait…" : register ? "Create account" : "Sign in"}
              <ArrowRight size={17} />
            </button>
          </form>

          <div className="auth-switch">
            {register ? "Already have an account?" : "New to RateWise?"}{" "}
            <Link to={register ? "/login" : "/register"}>
              {register ? "Sign in" : "Create an account"}
            </Link>
          </div>
        </div>
        <div className="mobile-auth-foot">&copy; 2025 RateWise Inc.</div>
      </section>
    </div>
  );
}
