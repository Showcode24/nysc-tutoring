import { Suspense } from "react";
import VerifyEmailContent from "./verify-email-content";

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-cream">
          <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-terracotta"></div>
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
