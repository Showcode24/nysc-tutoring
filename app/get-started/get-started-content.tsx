"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  MailCheck,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { loginUser } from "@/app/firebase/loginService";
import { validatePassword } from "@/app/firebase/signupService";
import {
  continueWithGoogleAsLearner,
  homeForRole,
  registerLearner,
} from "@/app/firebase/learnerAuthService";
import { Slideshow, TUTOR_SLIDES } from "@/app/src/components/learner/slideshow";

type Tab = "login" | "register";

const inputClass =
  "mt-2 w-full rounded-xl border border-line bg-sand/40 px-4 py-3 text-[15px] text-ink placeholder:text-ink-soft/60 transition focus:border-terracotta/50 focus:bg-white focus:outline-none disabled:opacity-60";
const labelClass =
  "block text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft";

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="h-4 w-4" aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  );
}

function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
  disabled,
  autoComplete,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  disabled: boolean;
  autoComplete: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required
        disabled={disabled}
        autoComplete={autoComplete}
        className={`${inputClass} pr-11`}
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute bottom-0 right-0 grid h-[50px] w-11 place-items-center text-ink-soft transition hover:text-ink"
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export default function GetStartedContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { toast } = useToast();

  const [tab, setTab] = useState<Tab>(
    params.get("tab") === "register" ? "register" : "login",
  );
  const [busy, setBusy] = useState<null | "form" | "google">(null);
  const [error, setError] = useState("");
  const [accountNotFound, setAccountNotFound] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [emailFailed, setEmailFailed] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwErrors, setPwErrors] = useState<string[]>([]);

  const switchTab = (t: Tab) => {
    setTab(t);
    setError("");
    setAccountNotFound(false);
    setPassword("");
    setConfirm("");
    setPwErrors([]);
  };

  const onPasswordChange = async (v: string) => {
    setPassword(v);
    if (tab === "register") {
      setPwErrors(v ? (await validatePassword(v)).errors : []);
    }
  };

  const handleLogin = async () => {
    const result = await loginUser(email, password);
    if (result.accountNotFound) {
      setError("No account found with this email.");
      setAccountNotFound(true);
      return;
    }
    if (!result.success) {
      setError(result.error || "Login failed. Please try again.");
      return;
    }
    switch (result.state) {
      case "UNVERIFIED":
        toast({
          title: "Email verification required",
          description: "Please verify your email before continuing.",
          variant: "destructive",
        });
        router.push(`/verify-email?email=${encodeURIComponent(email)}&from=learner`);
        return;
      case "PROFILE_MISSING":
      case "PROFILE_INCOMPLETE":
        router.push("/register");
        return;
      default:
        toast({ title: "Welcome back!", description: "You're signed in." });
        router.push(homeForRole(result.role));
    }
  };

  const handleRegister = async () => {
    if (fullName.trim().split(/\s+/).length < 2) {
      setError("Please enter your full name (first and last name).");
      return;
    }
    const { errors } = await validatePassword(password);
    if (errors.length) {
      setPwErrors(errors);
      setError("Please choose a stronger password.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    const result = await registerLearner({ fullName, email, password });
    if (!result.success) {
      setError(result.message);
      return;
    }
    setEmailFailed(result.emailSent === false);
    setSentTo(email);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setAccountNotFound(false);
    setBusy("form");
    try {
      if (tab === "login") await handleLogin();
      else await handleRegister();
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  const onGoogle = async () => {
    setError("");
    setBusy("google");
    const result = await continueWithGoogleAsLearner();
    setBusy(null);
    if (!result.success) {
      setError(result.message || "Google sign-in failed.");
      return;
    }
    toast({ title: "Welcome!", description: "You're signed in." });
    router.push(homeForRole(result.role, result.registrationCompleted));
  };

  const disabled = busy !== null;

  return (
    <main className="min-h-dvh bg-cream text-ink">
      <div className="mx-auto grid min-h-dvh max-w-[1360px] gap-10 px-5 py-8 md:px-8 lg:grid-cols-2 lg:gap-14 lg:py-10">
        {/* Left — form */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/kopa360-logo.png"
                alt="Kopa360"
                width={200}
                height={30}
                className="h-8 w-auto"
                priority
              />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink"
            >
              <ArrowLeft className="h-4 w-4" /> Back home
            </Link>
          </div>

          <div className="animate-rise mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
            {sentTo ? (
              <div className="rounded-3xl border border-line bg-white p-8 text-center shadow-[0_20px_60px_-30px_rgba(20,15,10,0.25)]">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-terracotta-soft text-terracotta">
                  <MailCheck className="h-7 w-7" />
                </div>
                <h1 className="mt-5 font-display text-4xl">
                  {emailFailed ? "Account created" : "Check your email"}
                </h1>
                <p className="mt-3 text-[15px] text-ink-soft">
                  {emailFailed ? (
                    <>
                      We couldn&apos;t send the verification email to{" "}
                      <span className="font-medium text-ink">{sentTo}</span> just now.
                      Log in and you&apos;ll be able to resend it.
                    </>
                  ) : (
                    <>
                      We sent a verification link to{" "}
                      <span className="font-medium text-ink">{sentTo}</span>. Click it
                      to activate your account, then log in. Check your spam folder
                      too.
                    </>
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSentTo("");
                    switchTab("login");
                  }}
                  className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-cream transition hover:bg-terracotta"
                >
                  Go to login <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <Link
                  href={`/verify-email?email=${encodeURIComponent(sentTo)}&from=learner`}
                  className="mt-4 inline-block text-sm text-terracotta hover:underline"
                >
                  Didn&apos;t get it? Resend the email
                </Link>
              </div>
            ) : (
              <>
                <h1 className="font-display text-4xl leading-[1.05] md:text-5xl">
                  {tab === "login" ? (
                    <>
                      Welcome <span className="italic text-terracotta">back</span>
                    </>
                  ) : (
                    <>
                      Start <span className="italic text-terracotta">learning</span>
                    </>
                  )}
                </h1>
                <p className="mt-2 text-[15px] text-ink-soft">
                  {tab === "login"
                    ? "Login to your Kopa360 account and continue learning."
                    : "Create your Kopa360 account and find the right tutor for your child."}
                </p>

                <div className="mt-7 rounded-3xl border border-line bg-white p-6 shadow-[0_1px_0_rgba(20,15,10,0.04),0_20px_60px_-30px_rgba(20,15,10,0.25)] md:p-7">
                  <button
                    type="button"
                    onClick={onGoogle}
                    disabled={disabled}
                    className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-line bg-white px-5 py-3 text-sm font-medium text-ink transition hover:bg-sand/60 disabled:opacity-60"
                  >
                    {busy === "google" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <GoogleMark />
                    )}
                    Continue with Google
                  </button>

                  <div className="my-5 flex items-center gap-3 text-xs text-ink-soft">
                    <span className="h-px flex-1 bg-line" /> or{" "}
                    <span className="h-px flex-1 bg-line" />
                  </div>

                  <div
                    role="tablist"
                    aria-label="Login or register"
                    className="grid grid-cols-2 gap-1 rounded-full border border-line bg-sand/50 p-1"
                  >
                    {(["login", "register"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        role="tab"
                        aria-selected={tab === t}
                        onClick={() => switchTab(t)}
                        disabled={disabled}
                        className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                          tab === t
                            ? "bg-ink text-cream shadow-sm"
                            : "text-ink-soft hover:text-ink"
                        }`}
                      >
                        {t === "login" ? "Login" : "Register"}
                      </button>
                    ))}
                  </div>

                  <form onSubmit={onSubmit} className="mt-6 space-y-5">
                    {error && (
                      <div className="flex items-start gap-2 rounded-xl border border-terracotta/25 bg-terracotta/5 px-4 py-3">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                        <div className="text-sm text-terracotta">
                          {error}
                          {accountNotFound && (
                            <button
                              type="button"
                              onClick={() => switchTab("register")}
                              className="ml-1 font-medium underline"
                            >
                              Register instead
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {tab === "register" && (
                      <div>
                        <label htmlFor="fullName" className={labelClass}>
                          Full name
                        </label>
                        <input
                          id="fullName"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="e.g. Amina Okafor"
                          required
                          disabled={disabled}
                          autoComplete="name"
                          className={inputClass}
                        />
                      </div>
                    )}

                    <div>
                      <label htmlFor="email" className={labelClass}>
                        Email address
                      </label>
                      <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        required
                        disabled={disabled}
                        autoComplete="email"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="password" className={labelClass}>
                        Password
                      </label>
                      <PasswordInput
                        id="password"
                        value={password}
                        onChange={onPasswordChange}
                        placeholder={
                          tab === "login" ? "Enter your password" : "Create a strong password"
                        }
                        disabled={disabled}
                        autoComplete={
                          tab === "login" ? "current-password" : "new-password"
                        }
                      />
                      {tab === "login" ? (
                        <div className="mt-2 text-right">
                          <Link
                            href="/auth/forgot-password"
                            className="text-xs font-medium text-terracotta hover:underline"
                          >
                            Forgot password?
                          </Link>
                        </div>
                      ) : (
                        password && (
                          <ul className="mt-2 space-y-1 text-xs">
                            {pwErrors.length === 0 ? (
                              <li className="flex items-center gap-1.5 text-terracotta">
                                <Check className="h-3.5 w-3.5" /> Strong password
                              </li>
                            ) : (
                              pwErrors.map((e) => (
                                <li key={e} className="text-ink-soft">
                                  • {e.replace(/^Password must /, "Must ")}
                                </li>
                              ))
                            )}
                          </ul>
                        )
                      )}
                    </div>

                    {tab === "register" && (
                      <div>
                        <label htmlFor="confirm" className={labelClass}>
                          Confirm password
                        </label>
                        <PasswordInput
                          id="confirm"
                          value={confirm}
                          onChange={setConfirm}
                          placeholder="Re-enter your password"
                          disabled={disabled}
                          autoComplete="new-password"
                        />
                        {confirm && confirm !== password && (
                          <p className="mt-2 text-xs text-destructive">
                            Passwords don&apos;t match
                          </p>
                        )}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={disabled}
                      className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-cream transition hover:bg-terracotta disabled:opacity-60"
                    >
                      {busy === "form" ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          {tab === "login" ? "Sign in" : "Register"}
                          <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                        </>
                      )}
                    </button>
                  </form>
                </div>

                <p className="mt-6 text-center text-xs text-ink-soft">
                  By continuing, you agree to our{" "}
                  <Link href="/terms" className="underline hover:text-ink">
                    Terms
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" className="underline hover:text-ink">
                    Privacy Policy
                  </Link>
                  . Are you a tutor?{" "}
                  <Link href="/login" className="underline hover:text-ink">
                    Tutor login
                  </Link>
                </p>
              </>
            )}
          </div>
        </div>

        {/* Right — slide images (hidden on small screens to keep the form first) */}
        <div className="hidden lg:block">
          <Slideshow slides={TUTOR_SLIDES} className="sticky top-10 h-[calc(100dvh-5rem)] min-h-[560px]" />
        </div>
      </div>
    </main>
  );
}
