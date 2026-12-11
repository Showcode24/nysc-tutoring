import { sendEmailVerification, type User } from "firebase/auth";

/** Where the link in the email should send the user back to. */
export type VerifyReturnPath = "/login" | "/get-started";

export interface VerificationSendResult {
  success: boolean;
  /** Which mailer delivered it — useful for logs and debugging. */
  via?: "resend" | "firebase";
  message?: string;
}

async function sendViaFirebase(user: User, returnPath: VerifyReturnPath) {
  try {
    await sendEmailVerification(user, {
      url: `${window.location.origin}${returnPath}`,
    });
  } catch (err: any) {
    // The continue URL's domain must be in Firebase Auth's authorized
    // domains. If it isn't, still send the email — just without the
    // "continue" button back to the site.
    if (err?.code === "auth/unauthorized-continue-uri") {
      await sendEmailVerification(user);
      return;
    }
    throw err;
  }
}

/**
 * Sends the verification email. Tries the branded Resend email first
 * (/api/send-verification); if that fails and a signed-in, unverified
 * Firebase user is available, falls back to Firebase's own mailer so the
 * user is never left without a way to verify.
 */
export async function sendVerificationEmail(
  email: string,
  options: { user?: User | null; returnPath?: VerifyReturnPath } = {},
): Promise<VerificationSendResult> {
  const returnPath = options.returnPath ?? "/login";

  try {
    const res = await fetch("/api/send-verification", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, returnPath }),
    });
    if (res.ok) return { success: true, via: "resend" };
    const body = await res.json().catch(() => ({}));
    console.error("[verificationEmail] Branded email failed:", body);
  } catch (err) {
    console.error("[verificationEmail] Branded email request errored:", err);
  }

  const user = options.user;
  if (user && !user.emailVerified) {
    try {
      await sendViaFirebase(user, returnPath);
      return { success: true, via: "firebase" };
    } catch (err: any) {
      console.error("[verificationEmail] Firebase fallback failed:", err);
      if (err?.code === "auth/too-many-requests") {
        return {
          success: false,
          message:
            "Too many emails requested. Please wait a few minutes and try again.",
        };
      }
    }
  }

  return {
    success: false,
    message:
      "We couldn't send the verification email. Please try again in a moment.",
  };
}
