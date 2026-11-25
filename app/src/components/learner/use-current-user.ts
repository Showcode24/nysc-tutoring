"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/app/firebase/firebase";
import type { UserRole } from "@/app/firebase/learnerAuthService";

export type CurrentUser = {
  uid: string;
  name: string;
  role: UserRole;
  registrationCompleted: boolean;
};

/**
 * Signed-in user for public pages. `undefined` while Firebase is still
 * resolving the session, `null` when signed out (or signed in but not
 * yet email-verified, which the app treats as signed out).
 */
export function useCurrentUser() {
  const [user, setUser] = useState<CurrentUser | null | undefined>(undefined);

  useEffect(() => {
    return onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        return;
      }
      try {
        const snap = await getDoc(doc(db, "users", fbUser.uid));
        if (!snap.exists()) {
          setUser(null);
          return;
        }
        const d = snap.data();
        const role = (d.userType as UserRole) ?? "tutor";
        const isAdmin = role === "admin" || role === "super_admin";
        if (!isAdmin && !fbUser.emailVerified) {
          setUser(null);
          return;
        }
        setUser({
          uid: fbUser.uid,
          name:
            d.fullName ||
            [d.firstName, d.lastName].filter(Boolean).join(" ") ||
            fbUser.displayName ||
            fbUser.email ||
            "there",
          role,
          registrationCompleted: Boolean(d.registrationCompleted),
        });
      } catch {
        setUser(null);
      }
    });
  }, []);

  return { user, signOut: () => signOut(auth) };
}
