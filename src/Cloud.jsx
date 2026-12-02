import React, { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  CheckCircle2,
  Cloud as CloudIcon,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  User,
  UserPlus,
  X,
} from "lucide-react";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const db = url && key ? createClient(url, key) : null;
const LOCAL_TOKEN_KEY = "setupath.local.token.v1";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

async function localFetch(endpoint, options = {}) {
  const token = window.localStorage.getItem(LOCAL_TOKEN_KEY);
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  const res = await fetch(endpoint, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export function useAccount() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const mode = db ? "supabase" : "local";

  useEffect(() => {
    let active = true;
    if (db) {
      db.auth
        .getSession()
        .then(({ data }) => {
          if (active) {
            setUser(data?.session?.user ?? null);
            setLoading(false);
          }
        })
        .catch(() => {
          if (active) setLoading(false);
        });
      const { data } = db.auth.onAuthStateChange((_, session) => {
        if (active) {
          setUser(session?.user ?? null);
          setLoading(false);
        }
      });
      return () => {
        active = false;
        data.subscription.unsubscribe();
      };
    }

    const token = window.localStorage.getItem(LOCAL_TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    localFetch("/api/auth/session")
      .then((data) => {
        if (active) setUser(data.user || null);
      })
      .catch(() => {
        window.localStorage.removeItem(LOCAL_TOKEN_KEY);
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const signInWithPassword = useCallback(async ({ email, password }) => {
    if (db) {
      const { data, error } = await db.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
      return data.user;
    }
    const data = await localFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    window.localStorage.setItem(LOCAL_TOKEN_KEY, data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const signUpWithPassword = useCallback(async ({ email, password, name }) => {
    if (db) {
      const { data, error } = await db.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: window.location.origin,
          data: { full_name: name?.trim() || "" },
        },
      });
      if (error) throw error;
      return { user: data.user, needsConfirmation: !data.session };
    }
    const data = await localFetch("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, password, name }),
    });
    window.localStorage.setItem(LOCAL_TOKEN_KEY, data.token);
    setUser(data.user);
    return { user: data.user, needsConfirmation: false };
  }, []);

  const signInWithGoogle = useCallback(async (localGoogleInfo) => {
    if (db) {
      const { error } = await db.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin },
      });
      if (error) throw error;
      return null;
    }
    const data = await localFetch("/api/auth/google", {
      method: "POST",
      body: JSON.stringify(localGoogleInfo || {}),
    });
    window.localStorage.setItem(LOCAL_TOKEN_KEY, data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const resetPassword = useCallback(async (email) => {
    if (db) {
      const { error } = await db.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: window.location.origin,
      });
      if (error) throw error;
      return "Password reset link sent to your email.";
    }
    return "Local dev accounts store passwords on this server. Contact your admin or create a new account.";
  }, []);

  const signOut = useCallback(async () => {
    if (db) {
      const { error } = await db.auth.signOut();
      if (error) throw error;
      setUser(null);
      return;
    }
    window.localStorage.removeItem(LOCAL_TOKEN_KEY);
    setUser(null);
  }, []);

  const saveProfile = useCallback(
    async (book) => {
      if (!user) throw new Error("Sign in to save your profile.");
      const { auth: _auth, ...notebook } = book;
      // Keep the exact amount from voice input on the device.
      const { incomeLakh: _incomeLakh, ...profile } = book.profile;
      notebook.profile = profile;
      if (db) {
        const fullPayload = {
          user_id: user.id,
          email: user.email || null,
          full_name: book?.profileMeta?.name || user.user_metadata?.full_name || null,
          notebook,
          updated_at: new Date().toISOString(),
        };
        let { error } = await db.from("student_profiles").upsert(fullPayload);
        if (error) {
          const fallback = await db.from("student_profiles").upsert({ user_id: user.id, notebook });
          if (fallback.error) throw fallback.error;
        }
        return { updatedAt: new Date().toISOString() };
      }
      return localFetch("/api/profile", {
        method: "PUT",
        body: JSON.stringify({ notebook }),
      });
    },
    [user]
  );

  const loadProfile = useCallback(async () => {
    if (!user) return null;
    if (db) {
      const { data, error } = await db
        .from("student_profiles")
        .select("notebook")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data ? { notebook: data.notebook, updatedAt: null } : null;
    }
    const data = await localFetch("/api/profile");
    return data?.notebook ? data : null;
  }, [user]);

  const submitParticipation = useCallback(
    async (remove, payload) => {
      if (!user) throw new Error("Sign in to manage your participation report.");
      if (db) {
        const { error } = remove
          ? await db.from("participation").delete().eq("user_id", user.id)
          : await db.from("participation").upsert({ user_id: user.id, ...payload });
        if (error) throw error;
        return;
      }
      await localFetch("/api/participation", {
        method: remove ? "DELETE" : "POST",
        body: remove ? undefined : JSON.stringify(payload),
      });
    },
    [user]
  );

  return {
    user,
    loading,
    mode,
    signInWithPassword,
    signUpWithPassword,
    signInWithGoogle,
    resetPassword,
    signOut,
    saveProfile,
    loadProfile,
    submitParticipation,
  };
}

export function AuthModal({ open, onClose, auth, initialTab = "signin" }) {
  const dialogRef = useRef(null);
  const [modeTab, setModeTab] = useState(initialTab);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [googlePrompt, setGooglePrompt] = useState(false);
  const [googleEmail, setGoogleEmail] = useState("");
  const [googleName, setGoogleName] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  useEffect(() => {
    setModeTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el || !open) return;
    const opener = document.activeElement;
    const oldOverflow = document.body.style.overflow;
    setStatus({ type: "", text: "" });
    setGooglePrompt(false);
    if (!el.open) el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      if (el.open) el.close();
      document.body.style.overflow = oldOverflow;
      opener?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setStatus({ type: "", text: "" });
    try {
      if (modeTab === "signin") {
        await auth.signInWithPassword({ email, password });
        onClose();
      } else {
        const res = await auth.signUpWithPassword({ email, password, name });
        if (res.needsConfirmation) {
          setStatus({
            type: "success",
            text: "Account created! Check your inbox to confirm your email, then sign in.",
          });
        } else {
          onClose();
        }
      }
    } catch (err) {
      setStatus({ type: "error", text: err?.message || "Authentication failed." });
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogleClick() {
    setStatus({ type: "", text: "" });
    if (auth.mode === "supabase") {
      setBusy(true);
      try {
        await auth.signInWithGoogle();
      } catch (err) {
        setStatus({ type: "error", text: err?.message || "Google sign-in failed." });
        setBusy(false);
      }
      return;
    }
    setGooglePrompt(true);
  }

  async function handleLocalGoogleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setStatus({ type: "", text: "" });
    try {
      await auth.signInWithGoogle({ email: googleEmail, name: googleName });
      onClose();
    } catch (err) {
      setStatus({ type: "error", text: err?.message || "Google sign-in failed." });
    } finally {
      setBusy(false);
    }
  }

  async function handleForgotPassword() {
    if (!email.trim()) {
      setStatus({ type: "error", text: "Enter your email address first to reset your password." });
      return;
    }
    setBusy(true);
    setStatus({ type: "", text: "" });
    try {
      const msg = await auth.resetPassword(email);
      setStatus({ type: "success", text: msg });
    } catch (err) {
      setStatus({ type: "error", text: err?.message || "Could not send reset email." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="sp-dialog sp-auth-dialog"
      aria-labelledby="sp-auth-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sp-auth-shell">
        <div className="sp-auth-header">
          <div>
            <span className="sp-auth-kicker">SetuPath Account</span>
            <h2 id="sp-auth-title">
              {modeTab === "signin" ? "Sign in to your account" : "Create your student account"}
            </h2>
            <p className="sp-muted">
              Save your eligibility profile, document wallet, and checklists across devices.
            </p>
          </div>
          <button
            type="button"
            className="sp-btn sp-btn-ghost sp-icon-btn"
            onClick={onClose}
            aria-label="Close sign in dialog"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sp-auth-body">
          <button
            type="button"
            className="sp-btn sp-btn-google sp-btn-lg"
            onClick={handleGoogleClick}
            disabled={busy}
          >
            <GoogleIcon />
            <span>Continue with Google</span>
          </button>

          {googlePrompt && auth.mode === "local" && (
            <form className="sp-google-local-box" onSubmit={handleLocalGoogleSubmit}>
              <p className="sp-fine" style={{ marginTop: 0 }}>
                Local mode: enter your Google email to sign in and persist your profile on this server.
              </p>
              <label className="sp-field-label">
                Google Email
                <input
                  type="email"
                  required
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                  placeholder="student@gmail.com"
                  autoComplete="email"
                />
              </label>
              <label className="sp-field-label">
                Full Name
                <input
                  type="text"
                  value={googleName}
                  onChange={(e) => setGoogleName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                />
              </label>
              <div className="sp-auth-inline-actions">
                <button type="submit" className="sp-btn sp-btn-primary" disabled={busy}>
                  Continue with Google Account
                </button>
                <button
                  type="button"
                  className="sp-btn sp-btn-ghost"
                  onClick={() => setGooglePrompt(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="sp-auth-divider" role="separator">
            <span>or use email &amp; password</span>
          </div>

          <div className="sp-auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={modeTab === "signin"}
              className={modeTab === "signin" ? "sp-auth-tab is-active" : "sp-auth-tab"}
              onClick={() => {
                setModeTab("signin");
                setStatus({ type: "", text: "" });
              }}
            >
              <LogIn size={15} />
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={modeTab === "signup"}
              className={modeTab === "signup" ? "sp-auth-tab is-active" : "sp-auth-tab"}
              onClick={() => {
                setModeTab("signup");
                setStatus({ type: "", text: "" });
              }}
            >
              <UserPlus size={15} />
              Create Account
            </button>
          </div>

          <form className="sp-auth-form" onSubmit={handleSubmit}>
            {modeTab === "signup" && (
              <label className="sp-field-label">
                Full Name
                <div className="sp-input-wrap">
                  <User size={16} className="sp-input-icon" aria-hidden="true" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    autoComplete="name"
                    maxLength={120}
                  />
                </div>
              </label>
            )}

            <label className="sp-field-label">
              Email Address
              <div className="sp-input-wrap">
                <Mail size={16} className="sp-input-icon" aria-hidden="true" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
            </label>

            <div className="sp-field-group">
              <div className="sp-label-row">
                <label htmlFor="sp-auth-password" className="sp-field-label">Password</label>
                {modeTab === "signin" && (
                  <button
                    type="button"
                    className="sp-link-btn"
                    onClick={handleForgotPassword}
                    disabled={busy}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="sp-input-wrap" style={{ marginTop: 0 }}>
                <KeyRound size={16} className="sp-input-icon" aria-hidden="true" />
                <input
                  id="sp-auth-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={modeTab === "signup" ? "Minimum 6 characters" : "Enter your password"}
                  autoComplete={modeTab === "signin" ? "current-password" : "new-password"}
                />
                <button
                  type="button"
                  className="sp-eye-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {status.text && (
              <p
                role="status"
                className={`sp-auth-status ${status.type === "error" ? "is-error" : "is-success"}`}
              >
                {status.text}
              </p>
            )}

            <button type="submit" className="sp-btn sp-btn-primary sp-btn-lg" disabled={busy}>
              {busy
                ? "Please wait..."
                : modeTab === "signin"
                ? "Sign In with Password"
                : "Create Account"}
            </button>
          </form>

          <p className="sp-auth-privacy">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>Your profile and checklists automatically sync when signed in.</span>
          </p>
        </div>
      </div>
    </dialog>
  );
}

export function Cloud({ auth, book, restore, syncState, onSyncNow, onOpenAuth }) {
  const { user } = auth;
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [area, setArea] = useState("");

  async function run(action) {
    setBusy(true);
    setMessage("");
    try {
      const msg = await action();
      if (msg) setMessage(msg);
    } catch (e) {
      setMessage(e?.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  async function load() {
    const res = await auth.loadProfile();
    if (!res?.notebook) return "No saved profile in your account yet.";
    restore(res.notebook);
    return "Saved profile restored to this device.";
  }

  async function report(remove) {
    const rows = Object.values(book.tracked);
    await auth.submitParticipation(remove, {
      region: book.profile.state === "All India" ? null : book.profile.state,
      underserved: area === "" ? null : area === "yes",
      surfaced: book.surfaced.length,
      applied: rows.filter((x) => x.stage).length,
      interviewed: rows.filter((x) => x.interviewed).length,
      selected: rows.filter((x) => x.stage === "selected").length,
    });
    return remove ? "Participation report withdrawn." : "Participation totals shared.";
  }

  const displayName =
    book.profileMeta?.name?.trim() ||
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "Student";
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  return (
    <section className="sp-panel sp-account-card" aria-labelledby="sp-account-heading">
      {!user ? (
        <div className="sp-account-guest">
          <div className="sp-account-guest-copy">
            <span className="sp-account-badge">
              <CloudIcon size={14} aria-hidden="true" />
              Account &amp; Cloud Backup
            </span>
            <h2 id="sp-account-heading">Sign in to remember your profile everywhere</h2>
            <p className="sp-muted">
              Use your Google account or email &amp; password so your eligibility details, document
              wallet, and saved checklists stay backed up and ready whenever you return.
            </p>
          </div>
          <div className="sp-account-guest-actions">
            <button
              type="button"
              className="sp-btn sp-btn-primary"
              onClick={() => onOpenAuth("signin")}
            >
              <LogIn size={16} />
              Sign In
            </button>
            <button
              type="button"
              className="sp-btn sp-btn-secondary"
              onClick={() => onOpenAuth("signup")}
            >
              <UserPlus size={16} />
              Create Account
            </button>
          </div>
        </div>
      ) : (
        <div className="sp-account-signedin">
          <div className="sp-account-user-row">
            <div className="sp-account-identity">
              <div className="sp-avatar" aria-hidden="true">
                {initials || <User size={18} />}
              </div>
              <div>
                <div className="sp-account-name-line">
                  <h2 id="sp-account-heading">{displayName}</h2>
                  <span className="sp-sync-pill">
                    <CheckCircle2 size={13} aria-hidden="true" />
                    {syncState === "saving"
                      ? "Saving..."
                      : syncState === "error"
                      ? "Sync issue"
                      : "Synced"}
                  </span>
                </div>
                <p className="sp-muted">{user.email}</p>
              </div>
            </div>

            <div className="sp-account-actions">
              <button
                type="button"
                className="sp-btn sp-btn-primary"
                disabled={busy}
                onClick={() => run(onSyncNow)}
              >
                <RefreshCw size={15} className={syncState === "saving" ? "sp-spin" : ""} />
                Save &amp; Sync Now
              </button>
              <button
                type="button"
                className="sp-btn sp-btn-outline"
                disabled={busy}
                onClick={() => run(load)}
              >
                Restore Saved Copy
              </button>
              <button
                type="button"
                className="sp-btn sp-btn-danger"
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    await auth.signOut();
                    return "Signed out. Your local checklist remains on this device.";
                  })
                }
              >
                <LogOut size={15} />
                Sign Out
              </button>
            </div>
          </div>

          <details className="sp-participation-details">
            <summary>Optional anonymous participation report</summary>
            <div className="sp-participation-body">
              <p className="sp-muted">
                Share your selected state and counts of matches shown, applications, interviews, and
                selections. You can update or withdraw your report anytime.
              </p>
              <div className="sp-participation-controls">
                <label className="sp-field-label">
                  Do you consider your area underserved?
                  <select value={area} onChange={(e) => setArea(e.target.value)}>
                    <option value="">Prefer not to say</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </label>
                <div className="sp-participation-btns">
                  <button
                    type="button"
                    className="sp-btn sp-btn-secondary"
                    disabled={busy}
                    onClick={() => run(() => report(false))}
                  >
                    Share Totals
                  </button>
                  <button
                    type="button"
                    className="sp-btn sp-btn-outline"
                    disabled={busy}
                    onClick={() => run(() => report(true))}
                  >
                    Withdraw Report
                  </button>
                </div>
              </div>
            </div>
          </details>
        </div>
      )}

      {message && (
        <p role="status" className="sp-account-feedback">
          {message}
        </p>
      )}
    </section>
  );
}
