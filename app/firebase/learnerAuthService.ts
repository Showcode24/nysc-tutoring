import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc, setDoc, Timestamp } from "firebase/firestore";
import { auth, db } from "./firebase";

// Learners (parents / students) are lighter-weight accounts than tutors:
// no multi-step profile, no documents, no admin approval. They're stored
// in the same `users` collection, distinguished by `role` / `userType` =
// "learner". Admin tutor queries filter on `role == "tutor"`, so learners
// never show up in tutor review lists.

export type UserRole = "tutor" | "learner" | "admin" | "super_admin";

function splitName(fullName: string) {
  const parts = fullName.trim().split(/\s+/);
  return {
    firstName: parts[0] ?? "",
    lastName: parts.slice(1).join(" "),
  };
}

function learnerErrorMessage(code: string): string {
  switch (code) {
    case "auth/email-already-in-use":
      return "This email is already registered. Please log in instead.";
    case "auth/weak-password":
      return "Password is too weak. Please choose a stronger one.";
    case "auth/invalid-email":
      return "The email address is not valid. Please check and try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a few minutes and try again.";
    case "auth/network-request-failed":
      return "Network error. Please check your internet connection and try again.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Google sign-in was cancelled. Please try again.";
    case "auth/popup-blocked":
      return "Pop-up was blocked by your browser. Please allow pop-ups and try again.";
    case "auth/account-exists-with-different-credential":
      return "An account already exists with this email using a different sign-in method.";
    default:
      return "Something went wrong. Please try again.";
  }
}

/**
 * Creates a learner account, writes the Firestore profile, sends the
 * verification email, then signs the user out until they verify — the
 * same contract as tutor signup, so loginUser() handles both.
 */
export async function registerLearner(data: {
  fullName: string;
  email: string;
  password: string;
}): Promise<{ success: boolean; message: string }> {
  try {
    const { user } = await createUserWithEmailAndPassword(
      auth,
      data.email,
      data.password,
    );
    const { firstName, lastName } = splitName(data.fullName);

    await updateProfile(user, { displayName: data.fullName.trim() });

    await setDoc(doc(db, "users", user.uid), {
      uid: user.uid,
      email: data.email,
      fullName: data.fullName.trim(),
      firstName,
      lastName,
      role: "learner",
      userType: "learner",
      accountType: "learner",
      verified: false,
      // Learners have no extra profile-setup step, so registration is
      // complete as soon as the account exists.
      registrationCompleted: true,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });

    try {
      const res = await fetch("/api/send-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email }),
      });
      if (!res.ok) {
        console.error(
          "[learnerAuth] Verification email failed:",
          await res.json().catch(() => ({})),
        );
      }
    } catch (err) {
      // Non-blocking — the user can request a resend from /verify-email.
      console.error("[learnerAuth] Verification email error:", err);
    }

    await auth.signOut();

    return {
      success: true,
      message:
        "Account created! Check your inbox to verify your email before logging in.",
    };
  } catch (error: any) {
    console.error("[learnerAuth] Register error:", error?.code, error?.message);
    return {
      success: false,
      message: error?.code
        ? learnerErrorMessage(error.code)
        : error?.message || "Failed to create account. Please try again.",
    };
  }
}

/**
 * Google sign-in for the learner "Get Started" page. Existing accounts
 * (of any role) are left untouched and their role is returned so the UI
 * can route them; brand-new accounts are created as learners.
 */
export async function continueWithGoogleAsLearner(): Promise<{
  success: boolean;
  role?: UserRole;
  registrationCompleted?: boolean;
  message?: string;
}> {
  try {
    const { user } = await signInWithPopup(auth, new GoogleAuthProvider());
    const userRef = doc(db, "users", user.uid);
    const snap = await getDoc(userRef);

    if (snap.exists()) {
      const data = snap.data();
      return {
        success: true,
        role: (data.userType as UserRole) ?? "tutor",
        registrationCompleted: Boolean(data.registrationCompleted),
      };
    }

    const fullName = user.displayName ?? "";
    const { firstName, lastName } = splitName(fullName);
    await setDoc(userRef, {
      uid: user.uid,
      email: user.email ?? "",
      fullName,
      firstName,
      lastName,
      profilePicture: user.photoURL ?? "",
      role: "learner",
      userType: "learner",
      accountType: "learner",
      verified: true,
      registrationCompleted: true,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });

    return { success: true, role: "learner", registrationCompleted: true };
  } catch (error: any) {
    console.error("[learnerAuth] Google error:", error?.code, error?.message);
    return {
      success: false,
      message: error?.code
        ? learnerErrorMessage(error.code)
        : error?.message || "Google sign-in failed. Please try again.",
    };
  }
}

/** Where a signed-in user should land, by role. */
export function homeForRole(
  role: UserRole | undefined,
  registrationCompleted = true,
): string {
  if (role === "admin" || role === "super_admin") return "/admin/dashboard";
  if (role === "learner") return "/";
  return registrationCompleted ? "/tutor/dashboard" : "/register";
}
