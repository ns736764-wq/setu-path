import React, { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import ThemeSelect from "./ThemeSelect";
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
const L = (lang, en, hi, mr) => ({ en, hi, mr }[lang] || en);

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
  const mode = db ? "supabase" : import.meta.env.DEV ? "local" : "offline";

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

    if (mode !== "local") {
      setLoading(false);
      return;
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
  }, [mode]);

  const signInWithPassword = useCallback(async ({ email, password }) => {
    if (db) {
      const { data, error } = await db.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
      return data.user;
    }
    if (mode !== "local") throw new Error("Cloud account backup is not configured on this deployment.");
    const data = await localFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    window.localStorage.setItem(LOCAL_TOKEN_KEY, data.token);
    setUser(data.user);
    return data.user;
  }, [mode]);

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
    if (mode !== "local") throw new Error("Cloud account backup is not configured on this deployment.");
    const data = await localFetch("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, password, name }),
    });
    window.localStorage.setItem(LOCAL_TOKEN_KEY, data.token);
    setUser(data.user);
    return { user: data.user, needsConfirmation: false };
  }, [mode]);

  const signInWithGoogle = useCallback(async (localGoogleInfo) => {
    if (db) {
      const { error } = await db.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin },
      });
      if (error) throw error;
      return null;
    }
    if (mode !== "local") throw new Error("Cloud account backup is not configured on this deployment.");
    const data = await localFetch("/api/auth/google", {
      method: "POST",
      body: JSON.stringify(localGoogleInfo || {}),
    });
    window.localStorage.setItem(LOCAL_TOKEN_KEY, data.token);
    setUser(data.user);
    return data.user;
  }, [mode]);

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

export function AuthModal({ open, onClose, auth, initialTab = "signin", lang = "en" }) {
  const t = (en, hi, mr) => L(lang, en, hi, mr);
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
            text: t(
              "Account created! Check your inbox to confirm your email, then sign in.",
              "खाता बन गया! ईमेल की पुष्टि के लिए अपना इनबॉक्स देखें, फिर साइन इन करें।",
              "खाते तयार झाले! ईमेल पुष्टीसाठी इनबॉक्स तपासा, नंतर साइन इन करा."
            ),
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
      setStatus({ type: "error", text: t("Enter your email address first to reset your password.", "पासवर्ड रीसेट करने के लिए पहले अपना ईमेल दर्ज करें।", "पासवर्ड रीसेट करण्यासाठी आधी ईमेल टाका.") });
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
            <span className="sp-auth-kicker">{t("SetuPath Account", "सेतुपाथ खाता", "सेतुपाथ खाते")}</span>
            <h2 id="sp-auth-title">
              {modeTab === "signin"
                ? t("Sign in to your account", "अपने खाते में साइन इन करें", "तुमच्या खात्यात साइन इन करा")
                : t("Create your student account", "अपना विद्यार्थी खाता बनाएँ", "तुमचे विद्यार्थी खाते तयार करा")}
            </h2>
            <p className="sp-muted">
              {t(
                "Save your eligibility profile, document wallet, and checklists across devices.",
                "अपनी पात्रता प्रोफ़ाइल, दस्तावेज़ वॉलेट और सूचियाँ सभी डिवाइस पर सहेजें।",
                "तुमची पात्रता प्रोफाइल, कागदपत्र वॉलेट आणि याद्या सर्व डिव्हाइसवर जतन करा."
              )}
            </p>
          </div>
          <button
            type="button"
            className="sp-btn sp-btn-ghost sp-icon-btn"
            onClick={onClose}
            aria-label={t("Close sign in dialog", "साइन इन संवाद बंद करें", "साइन इन संवाद बंद करा")}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="sp-auth-body">
          <button
            type="button"
            className="sp-btn sp-btn-google sp-btn-lg"
            onClick={handleGoogleClick}
            disabled={busy || auth.mode === "offline"}
          >
            <GoogleIcon />
            <span>{t("Continue with Google", "Google से जारी रखें", "Google ने पुढे जा")}</span>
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
            <span>{t("or use email & password", "या ईमेल और पासवर्ड का उपयोग करें", "किंवा ईमेल आणि पासवर्ड वापरा")}</span>
          </div>

          <div className="sp-auth-tabs" role="tablist" aria-label={t("Authentication mode", "प्रमाणीकरण प्रकार", "प्रमाणीकरण प्रकार")}>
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
              <LogIn size={15} aria-hidden="true" />
              {t("Sign In", "साइन इन करें", "साइन इन करा")}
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
              <UserPlus size={15} aria-hidden="true" />
              {t("Create Account", "खाता बनाएँ", "खाते तयार करा")}
            </button>
          </div>

          <form className="sp-auth-form" onSubmit={handleSubmit}>
            {modeTab === "signup" && (
              <label className="sp-field-label">
                {t("Full Name", "पूरा नाम", "पूर्ण नाव")}
                <div className="sp-input-wrap">
                  <User size={16} className="sp-input-icon" aria-hidden="true" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t("e.g. Aarav Sharma", "जैसे: आरव शर्मा", "उदा. आरव शर्मा")}
                    autoComplete="name"
                    maxLength={120}
                  />
                </div>
              </label>
            )}

            <label className="sp-field-label">
              {t("Email Address", "ईमेल पता", "ईमेल पत्ता")}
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
                <label htmlFor="sp-auth-password" className="sp-field-label">{t("Password", "पासवर्ड", "पासवर्ड")}</label>
                {modeTab === "signin" && (
                  <button
                    type="button"
                    className="sp-link-btn"
                    onClick={handleForgotPassword}
                    disabled={busy}
                  >
                    {t("Forgot password?", "पासवर्ड भूल गए?", "पासवर्ड विसरलात?")}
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
                  placeholder={modeTab === "signup" ? t("Minimum 6 characters", "कम से कम 6 अक्षर", "किमान ६ अक्षरे") : t("Enter your password", "अपना पासवर्ड दर्ज करें", "तुमचा पासवर्ड टाका")}
                  autoComplete={modeTab === "signin" ? "current-password" : "new-password"}
                />
                <button
                  type="button"
                  className="sp-eye-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? t("Hide password", "पासवर्ड छिपाएँ", "पासवर्ड लपवा") : t("Show password", "पासवर्ड दिखाएँ", "पासवर्ड दाखवा")}
                >
                  {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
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

            <button type="submit" className="sp-btn sp-btn-primary sp-btn-lg" disabled={busy || auth.mode === "offline"}>
              {busy
                ? t("Please wait...", "कृपया प्रतीक्षा करें...", "कृपया प्रतीक्षा करा...")
                : modeTab === "signin"
                ? t("Sign In with Password", "पासवर्ड से साइन इन करें", "पासवर्डने साइन इन करा")
                : t("Create Account", "खाता बनाएँ", "खाते तयार करा")}
            </button>
          </form>

          <p className="sp-auth-privacy">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>{t("Your profile and checklists automatically sync when signed in.", "साइन इन होने पर आपकी प्रोफ़ाइल और सूचियाँ स्वतः सिंक हो जाती हैं।", "साइन इन केल्यावर तुमची प्रोफाइल आणि याद्या आपोआप सिंक होतात.")}</span>
          </p>
        </div>
      </div>
    </dialog>
  );
}

export function Cloud({ auth, book, restore, syncState, onSyncNow, onOpenAuth, lang = "en", lite = false }) {
  const { user } = auth;
  const t = (en, hi, mr) => L(lang, en, hi, mr);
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
      setMessage(e?.message || t("Something went wrong.", "कुछ गड़बड़ हुई।", "काहीतरी चूक झाली."));
    } finally {
      setBusy(false);
    }
  }

  async function load() {
    const res = await auth.loadProfile();
    if (!res?.notebook) return t("No saved profile in your account yet.", "आपके खाते में अभी कोई सहेजी गई प्रोफ़ाइल नहीं है।", "तुमच्या खात्यात अद्याप कोणतीही जतन केलेली प्रोफाइल नाही.");
    restore(res.notebook);
    return t("Saved profile restored to this device.", "सहेजी गई प्रोफ़ाइल इस डिवाइस पर वापस आ गई।", "जतन केलेली प्रोफाइल या डिव्हाइसवर परत आली.");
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
    return remove
      ? t("Participation report withdrawn.", "सहभागिता रिपोर्ट वापस ले ली गई।", "सहभाग अहवाल मागे घेतला.")
      : t("Participation totals shared.", "सहभागिता आंकड़े साझा किए गए।", "सहभाग आकडेवारी शेअर केली.");
  }

  const displayName =
    book.profileMeta?.name?.trim() ||
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    t("Student", "विद्यार्थी", "विद्यार्थी");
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
              {t("Account & Cloud Backup", "खाता और क्लाउड बैकअप", "खाते व क्लाउड बॅकअप")}
            </span>
            <h2 id="sp-account-heading">
              {auth.mode === "offline"
                ? t("Saved safely on this browser", "इस ब्राउज़र में सुरक्षित सहेजा गया", "या ब्राउझरमध्ये सुरक्षित जतन केले")
                : t("Sign in to remember your profile everywhere", "हर जगह अपनी प्रोफ़ाइल याद रखने के लिए साइन इन करें", "तुमची प्रोफाइल सर्वत्र लक्षात ठेवण्यासाठी साइन इन करा")}
            </h2>
            <p className="sp-muted">
              {auth.mode === "offline"
                ? t(
                    "Your eligibility profile, document wallet, and checklists stay stored locally on this device.",
                    "आपकी पात्रता प्रोफ़ाइल, दस्तावेज़ वॉलेट और सूचियाँ इसी डिवाइस पर सुरक्षित रहती हैं।",
                    "तुमची पात्रता प्रोफाइल, कागदपत्र वॉलेट आणि याद्या याच डिव्हाइसवर सुरक्षित राहतात."
                  )
                : t(
                    "Use your Google account or email & password so your eligibility details, document wallet, and saved checklists stay backed up and ready whenever you return.",
                    "Google खाते या ईमेल-पासवर्ड से साइन इन करें ताकि आपकी पात्रता जानकारी, दस्तावेज़ वॉलेट और सहेजी सूचियाँ हमेशा सुरक्षित रहें।",
                    "Google खाते किंवा ईमेल-पासवर्ड वापरून साइन इन करा, जेणेकरून तुमची पात्रता माहिती, कागदपत्र वॉलेट आणि जतन याद्या सुरक्षित राहतील."
                  )}
            </p>
          </div>
          {auth.mode !== "offline" && (
            <div className="sp-account-guest-actions">
              <button
                type="button"
                className="sp-btn sp-btn-primary"
                onClick={() => onOpenAuth("signin")}
              >
                <LogIn size={16} aria-hidden="true" />
                {t("Sign In", "साइन इन करें", "साइन इन करा")}
              </button>
              <button
                type="button"
                className="sp-btn sp-btn-secondary"
                onClick={() => onOpenAuth("signup")}
              >
                <UserPlus size={16} aria-hidden="true" />
                {t("Create Account", "खाता बनाएँ", "खाते तयार करा")}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="sp-account-signedin">
          <div className="sp-account-user-row">
            <div className="sp-account-identity">
              <div className="sp-avatar" aria-hidden="true">
                {initials || <User size={18} aria-hidden="true" />}
              </div>
              <div>
                <div className="sp-account-name-line">
                  <h2 id="sp-account-heading">{displayName}</h2>
                  <span className="sp-sync-pill">
                    <CheckCircle2 size={13} aria-hidden="true" />
                    {syncState === "saving"
                      ? t("Saving...", "सहेजा जा रहा है...", "जतन करत आहे...")
                      : syncState === "error"
                      ? t("Sync issue", "सिंक समस्या", "सिंक अडचण")
                      : t("Synced", "सिंक हो गया", "सिंक झाले")}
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
                <RefreshCw size={15} className={syncState === "saving" ? "sp-spin" : ""} aria-hidden="true" />
                {t("Save & Sync Now", "अभी सहेजें और सिंक करें", "आता जतन आणि सिंक करा")}
              </button>
              <button
                type="button"
                className="sp-btn sp-btn-outline"
                disabled={busy}
                onClick={() => run(load)}
              >
                {t("Restore Saved Copy", "सहेजी गई प्रति वापस लाएँ", "जतन केलेली प्रत परत आणा")}
              </button>
              <button
                type="button"
                className="sp-btn sp-btn-danger"
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    await auth.signOut();
                    return t(
                      "Signed out. Your local checklist remains on this device.",
                      "साइन आउट हो गया। आपकी स्थानीय सूची इस डिवाइस पर सुरक्षित है।",
                      "साइन आउट झाले. तुमची स्थानिक यादी या डिव्हाइसवर कायम राहील."
                    );
                  })
                }
              >
                <LogOut size={15} aria-hidden="true" />
                {t("Sign Out", "साइन आउट करें", "साइन आउट करा")}
              </button>
            </div>
          </div>

          <details className="sp-participation-details">
            <summary>{t("Optional anonymous participation report", "वैकल्पिक अनाम सहभागिता रिपोर्ट", "ऐच्छिक निनावी सहभाग अहवाल")}</summary>
            <div className="sp-participation-body">
              <p className="sp-muted">
                {t(
                  "Share your selected state and counts of matches shown, applications, interviews, and selections. You can update or withdraw your report anytime.",
                  "अपना चुना गया राज्य और दिखाए गए अवसर, आवेदन, साक्षात्कार तथा चयन की संख्या साझा करें। आप इसे कभी भी बदल या हटा सकते हैं।",
                  "तुमचे निवडलेले राज्य आणि दाखवलेल्या संधी, अर्ज, मुलाखती व निवडींची संख्या शेअर करा. हा अहवाल कधीही बदलता किंवा मागे घेता येतो."
                )}
              </p>
              <div className="sp-participation-controls">
                <ThemeSelect
                  label={t("Do you consider your area underserved?", "क्या आपके क्षेत्र में सुविधाओं की कमी है?", "तुमचा परिसर सोयीसुविधांपासून वंचित आहे असे वाटते का?")}
                  value={area}
                  accent={area !== ""}
                  lite={lite}
                  options={[
                    { value: "", label: t("Prefer not to say", "बताना नहीं चाहते", "सांगणे पसंत नाही") },
                    { value: "yes", label: t("Yes", "हाँ", "होय") },
                    { value: "no", label: t("No", "नहीं", "नाही") },
                  ]}
                  onChange={setArea}
                />
                <div className="sp-participation-btns">
                  <button
                    type="button"
                    className="sp-btn sp-btn-secondary"
                    disabled={busy}
                    onClick={() => run(() => report(false))}
                  >
                    {t("Share Totals", "आंकड़े साझा करें", "आकडेवारी शेअर करा")}
                  </button>
                  <button
                    type="button"
                    className="sp-btn sp-btn-outline"
                    disabled={busy}
                    onClick={() => run(() => report(true))}
                  >
                    {t("Withdraw Report", "रिपोर्ट वापस लें", "अहवाल मागे घ्या")}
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
