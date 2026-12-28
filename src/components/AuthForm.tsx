"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import styles from "./AuthForm.module.css";

interface AuthFormProps {
  mode: "login" | "signup";
  locale: Locale;
  dict: Dictionary;
  redirectTo?: string;
  dbConfigured: boolean;
}

export function AuthForm({
  mode,
  locale,
  dict,
  redirectTo,
  dbConfigured,
}: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const visibilityLabel = visible
    ? { ar: "إخفاء كلمة المرور", en: "Hide password", fr: "Masquer le mot de passe" }[locale]
    : { ar: "إظهار كلمة المرور", en: "Show password", fr: "Afficher le mot de passe" }[locale];
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isSignup = mode === "signup";
  const nextPath =
    redirectTo && redirectTo.startsWith("/") ? redirectTo : `/${locale}/account`;

  function authError(status: number, message?: string) {
    const ar = locale === "ar";
    if (status >= 500) return ar
      ? `تعذّر الاتصال بخدمة الحسابات (${status}). حاول لاحقاً.`
      : `Account service unavailable (${status}). Try again later.`;
    if (status === 429) return ar ? "محاولات كثيرة. انتظر قليلاً ثم حاول مجدداً." : "Too many attempts. Wait before trying again.";
    if (!isSignup && status === 401) return ar ? "البريد الإلكتروني أو كلمة المرور غير صحيحة." : locale === "fr" ? "Courriel ou mot de passe incorrect." : "Incorrect email or password.";
    return message || dict.errors.generic;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setVisible(false);
    setError(null);

    if (!dbConfigured) {
      setError(dict.errors.dbMissing);
      return;
    }

    setLoading(true);
    try {
      if (isSignup) {
        const res = await authClient.signUp.email({
          name: name.trim(),
          email: email.trim(),
          password,
        });
        if (res.error) {
          setError(authError(res.error.status, res.error.message));
          setLoading(false);
          return;
        }
      } else {
        const res = await authClient.signIn.email({
          email: email.trim(),
          password,
        });
        if (res.error) {
          setError(authError(res.error.status, res.error.message));
          setLoading(false);
          return;
        }
      }

      router.push(nextPath);
      router.refresh();
    } catch {
      setError(locale === "ar" ? "تعذر إكمال الطلب. تحقق من اتصالك وحاول مجدداً." : "Request failed. Check your connection and try again.");
      setLoading(false);
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <h1 className={styles.title}>
          {isSignup ? dict.auth.signupTitle : dict.auth.loginTitle}
        </h1>
        <p className={styles.subtitle}>
          {isSignup ? dict.auth.signupSub : dict.auth.loginSub}
        </p>
      </div>

      {!dbConfigured && (
        <div className="alert alert-warning" style={{ marginBottom: "var(--space-4)" }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{dict.errors.dbMissing}</span>
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: "var(--space-4)" }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.form}>
        {isSignup && (
          <div className="field">
            <label htmlFor="name" className="label">
              {dict.auth.nameLabel}
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              minLength={2}
              autoComplete="name"
              className="input"
              placeholder={dict.auth.namePlaceholder}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        )}

        <div className="field">
          <label htmlFor="email" className="label">
            {dict.auth.emailLabel}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="input"
            placeholder={dict.auth.emailPlaceholder}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="password" className="label">
            {dict.auth.passwordLabel}
          </label>
          <div className={styles.password}>
            <input
              id="password"
              name="password"
              type={visible ? "text" : "password"}
              required
              minLength={isSignup ? 8 : 1}
              autoComplete={isSignup ? "new-password" : "current-password"}
              autoCapitalize="none"
              spellCheck={false}
              className="input"
              placeholder={dict.auth.passwordPlaceholder}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              aria-label={visibilityLabel}
              title={visibilityLabel}
              aria-controls="password"
              disabled={loading}
              onClick={() => setVisible(value => !value)}
            >
              {visible ? <EyeOff aria-hidden size={20} /> : <Eye aria-hidden size={20} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-lg"
          disabled={loading}
          style={{ marginTop: "var(--space-2)", width: "100%" }}
        >
          {loading
            ? dict.auth.loading
            : isSignup
            ? dict.auth.signupBtn
            : dict.auth.loginBtn}
        </button>
      </form>

      <div className={styles.footer}>
        {isSignup ? dict.auth.hasAccount : dict.auth.noAccount}
        <Link
          href={`/${locale}/${isSignup ? "login" : "signup"}${redirectTo ? `?next=${encodeURIComponent(redirectTo)}` : ""}`}
          className={styles.link}
        >
          {isSignup ? dict.nav.login : dict.nav.signup}
        </Link>
      </div>
    </div>
  );
}
