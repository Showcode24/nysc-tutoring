"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { applyActionCode, signOut, type User } from "firebase/auth";
import { AlertCircle, CheckCircle2, Loader2, MailCheck } from "lucide-react";
import { auth } from "@/app/firebase/firebase";
import { syncVerificationToFirestore } from "@/app/firebase/signupService";
import { sendVerificationEmail } from "@/app/firebase/verificationEmail";

type View =
  | { kind: "loading" }
  | { kind: "verified" }
  | { kind: "pending"; email: string; signedIn: boolean }
  | { kind: "error"; message: string };

const RESEND_COOLDOWN_S = 60;

export default function VerifyEmailContent() {
  const router = useRouter();
  const params = useSearchParams();
  const fromLearner = params.get("from") === "learner";
  const loginPath = fromLearner ? "/get-started" : "/login";

  const [view, setView] = useState<View>({ kind: "loading" });
  const [user, setUser] = useState<User | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState<null | "resend" | "check">(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(id);
  }, [cooldown]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const oobCode = params.get("oobCode");
      const mode = params.get("mode");
      try {
        // Only reached if the Firebase action URL points at this page.
        if (oobCode && mode === "verifyEmail") {
          await applyActionCode(auth, oobCode);
        }

        // Wait for Firebase to restore any saved session — reading
        // auth.currentUser straight away is null after a page refresh.
        await auth.authStateReady();
        const current = auth.currentUser;
        if (cancelled) return;
        setUser(current);

        if (current) {
          await current.reload();
          if (current.emailVerified) {
            await syncVerificationToFirestore(current.uid);
            if (!cancelled) setView({ kind: "verified" });
            return;
          }
          if (!cancelled)
            setView({ kind: "pending", email: current.email ?? "", signedIn: true });
          return;
        }

        if (oobCode) {
          setView({ kind: "verified" });
          return;
        }
        setView({ kind: "pending", email: params.get("email") ?? "", signedIn: false });
      } catch (error: any) {
        console.error("[Verify] Error:", error);
        if (cancelled) return;
        setView({
          kind: "error",
          message:
            error?.code === "auth/invalid-action-code" ||
            error?.code === "auth/expired-action-code"
              ? "This link has expired or has already been used. Log in to get a new one."
              : "Something went wrong while verifying. Please try again.",
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params]);

  const resend = useCallback(
    async (email: string) => {
      if (!email) {
        setNotice({ ok: false, text: "Log in first so we know where to send the email." });
        return;
      }
      setBusy("resend");
      setNotice(null);
      const result = await sendVerificationEmail(email, {
        user,
        returnPath: fromLearner ? "/get-started" : "/login",
      });
      setBusy(null);
      if (result.success) {
        setCooldown(RESEND_COOLDOWN_S);
        setNotice({
          ok: true,
          text: `Sent! Check ${email} — and your spam or promotions folder.`,
        });
      } else {
        setNotice({
          ok: false,
          text: user
            ? result.message ?? "Couldn't send the email. Please try again."
            : "Couldn't send the email. Log in and try again from there.",
        });
      }
    },
    [user, fromLearner],
  );

  const checkAgain = async () => {
    if (!user) return;
    setBusy("check");
    setNotice(null);
    try {
      await user.reload();
      if (user.emailVerified) {
        await syncVerificationToFirestore(user.uid);
        setView({ kind: "verified" });
      } else {
        setNotice({
          ok: false,
          text: "Not verified yet. Click the link in the email, then try again.",
        });
      }
    } finally {
      setBusy(null);
    }
  };

  const useAnotherAccount = async () => {
    await signOut(auth);
    router.push(loginPath);
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-cream px-5 py-16 text-ink">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/kopa360-logo.png" alt="Kopa360" className="h-8 w-auto" />
        </Link>

        <div className="rounded-3xl border border-line bg-white p-7 text-center shadow-[0_20px_60px_-30px_rgba(20,15,10,0.25)] md:p-8">
          {view.kind === "loading" && (
            <div className="flex flex-col items-center gap-4 py-6">
              <Loader2 className="h-8 w-8 animate-spin text-terracotta" />
              <p className="text-ink-soft">Checking your verification status…</p>
            </div>
          )}

          {view.kind === "verified" && (
            <>
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-terracotta-soft text-terracotta">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h1 className="mt-5 font-display text-4xl">Email verified</h1>
              <p className="mt-3 text-[15px] text-ink-soft">
                Your account is active. Log in to continue.
              </p>
              <button
                type="button"
                onClick={() => router.push(loginPath)}
                className="mt-7 w-full rounded-full bg-ink px-5 py-3 text-sm font-medium text-cream transition hover:bg-terracotta"
              >
                Continue to log in
              </button>
            </>
          )}

          {view.kind === "pending" && (
            <>
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-terracotta-soft text-terracotta">
                <MailCheck className="h-7 w-7" />
              </div>
              <h1 className="mt-5 font-display text-4xl">Verify your email</h1>
              <p className="mt-3 text-[15px] text-ink-soft">
                {view.email ? (
                  <>
                    We sent a verification link to{" "}
                    <span className="font-medium text-ink">{view.email}</span>. Click it
                    to activate your account.
                  </>
                ) : (
                  "Click the link in the verification email we sent to activate your account."
                )}
              </p>

              {notice && (
                <div
                  className={`mt-5 flex items-start gap-2 rounded-xl border px-4 py-3 text-left text-sm ${
                    notice.ok
                      ? "border-terracotta/25 bg-terracotta-soft/60 text-ink"
                      : "border-destructive/25 bg-destructive/5 text-destructive"
                  }`}
                >
                  {notice.ok ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  {notice.text}
                </div>
              )}

              <div className="mt-7 flex flex-col gap-3">
                {view.signedIn && (
                  <button
                    type="button"
                    onClick={checkAgain}
                    disabled={busy !== null}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-cream transition hover:bg-terracotta disabled:opacity-60"
                  >
                    {busy === "check" && <Loader2 className="h-4 w-4 animate-spin" />}
                    I&apos;ve verified — continue
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => resend(view.email)}
                  disabled={busy !== null || cooldown > 0}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-sm font-medium text-ink transition hover:bg-sand/60 disabled:opacity-60"
                >
                  {busy === "resend" && <Loader2 className="h-4 w-4 animate-spin" />}
                  {cooldown > 0
                    ? `Resend available in ${cooldown}s`
                    : "Resend verification email"}
                </button>
                {view.signedIn ? (
                  <button
                    type="button"
                    onClick={useAnotherAccount}
                    className="text-sm text-ink-soft underline hover:text-ink"
                  >
                    Use a different account
                  </button>
                ) : (
                  <Link
                    href={loginPath}
                    className="text-sm text-ink-soft underline hover:text-ink"
                  >
                    Already verified? Log in
                  </Link>
                )}
              </div>
            </>
          )}

          {view.kind === "error" && (
            <>
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-destructive/10 text-destructive">
                <AlertCircle className="h-7 w-7" />
              </div>
              <h1 className="mt-5 font-display text-4xl">Link problem</h1>
              <p className="mt-3 text-[15px] text-ink-soft">{view.message}</p>
              <button
                type="button"
                onClick={() => router.push(loginPath)}
                className="mt-7 w-full rounded-full bg-ink px-5 py-3 text-sm font-medium text-cream transition hover:bg-terracotta"
              >
                Go to log in
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
