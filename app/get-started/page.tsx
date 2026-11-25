import { Suspense } from "react";
import type { Metadata } from "next";
import GetStartedContent from "./get-started-content";

export const metadata: Metadata = {
  title: "Get Started · Kopa360",
  description:
    "Log in or create your Kopa360 learner account and continue learning.",
};

export default function GetStartedPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-cream" />}>
      <GetStartedContent />
    </Suspense>
  );
}
