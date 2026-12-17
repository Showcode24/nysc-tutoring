"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Code2,
  CreditCard,
  GraduationCap,
  Handshake,
  Layers,
  LogOut,
  Menu,
  Palette,
  Rocket,
  Search,
  Star,
  UserCheck,
  Wrench,
  X,
} from "lucide-react";
import { Slideshow, TUTOR_SLIDES } from "@/app/src/components/learner/slideshow";
import { useCurrentUser, type CurrentUser } from "@/app/src/components/learner/use-current-user";
import { homeForRole } from "@/app/firebase/learnerAuthService";

/* ---------- Shared ---------- */

const REGISTER_HREF = "/get-started?tab=register";

/**
 * There is no public tutor-search page yet, so searches and category picks
 * send signed-out visitors to registration (they need an account to
 * subscribe to a tutor) and signed-in learners to the categories section.
 */
function useSearchNavigation(user: CurrentUser | null | undefined) {
  const router = useRouter();
  return (query?: string) => {
    if (user) {
      document.getElementById("tutors")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    const q = query?.trim();
    router.push(q ? `${REGISTER_HREF}&q=${encodeURIComponent(q)}` : REGISTER_HREF);
  };
}

function SectionHeading({
  title,
  sub,
  align = "center",
}: {
  title: React.ReactNode;
  sub: string;
  align?: "center" | "left";
}) {
  return (
    <div className={align === "center" ? "text-center" : ""}>
      <h2 className="font-display text-4xl leading-[1.05] md:text-5xl">{title}</h2>
      <p
        className={`mt-3 text-ink-soft ${align === "center" ? "mx-auto max-w-xl" : "max-w-xl"}`}
      >
        {sub}
      </p>
    </div>
  );
}

function SearchBar({
  placeholder,
  onSearch,
  size = "lg",
}: {
  placeholder: string;
  onSearch: (q: string) => void;
  size?: "sm" | "lg";
}) {
  const [q, setQ] = useState("");
  const small = size === "sm";
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(q);
      }}
      className={`flex w-full items-center gap-2 rounded-full border border-line bg-white ${
        small ? "p-1 pl-4" : "p-1.5 pl-5 shadow-[0_20px_60px_-30px_rgba(20,15,10,0.25)]"
      }`}
    >
      <Search className={`shrink-0 text-ink-soft ${small ? "h-4 w-4" : "h-5 w-5"}`} />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={`min-w-0 flex-1 bg-transparent text-ink placeholder:text-ink-soft/70 focus:outline-none ${
          small ? "text-sm" : "text-base"
        }`}
      />
      <button
        type="submit"
        className={`shrink-0 rounded-full bg-ink font-medium text-cream transition hover:bg-terracotta ${
          small ? "px-4 py-1.5 text-sm" : "px-6 py-3 text-sm"
        }`}
      >
        Search
      </button>
    </form>
  );
}

/* ---------- Nav ---------- */

function Nav({
  user,
  onSignOut,
  onSearch,
}: {
  user: CurrentUser | null | undefined;
  onSignOut: () => void;
  onSearch: (q: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const firstName = user?.name.split(" ")[0];

  const account =
    user === undefined ? (
      <span className="h-9 w-28 animate-pulse rounded-full bg-sand" aria-hidden />
    ) : user ? (
      <div className="flex items-center gap-2">
        {user.role === "learner" ? (
          <span className="text-sm text-ink-soft">
            Hi, <span className="font-medium text-ink">{firstName}</span>
          </span>
        ) : (
          <Link
            href={homeForRole(user.role, user.registrationCompleted)}
            className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-cream hover:bg-terracotta"
          >
            Dashboard
          </Link>
        )}
        <button
          type="button"
          onClick={onSignOut}
          aria-label="Sign out"
          className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-ink-soft hover:text-ink"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    ) : (
      <Link
        href="/get-started"
        className="inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2 text-sm font-medium text-cream transition hover:bg-terracotta"
      >
        Get Started
      </Link>
    );

  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-cream/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center gap-6 px-5 md:px-8">
        <Link href="/" className="shrink-0">
          <Image
            src="/kopa360-logo.png"
            alt="Kopa360"
            width={200}
            height={30}
            className="h-8 w-auto"
            priority
          />
        </Link>

        <a href="#tutors" className="hidden text-sm text-ink-soft hover:text-ink md:inline">
          Explore
        </a>

        <div className="hidden max-w-md flex-1 md:block">
          <SearchBar size="sm" placeholder="Search for a tutor" onSearch={onSearch} />
        </div>

        <div className="ml-auto hidden items-center gap-3 md:flex">
          <Link
            href="/tutors"
            className="whitespace-nowrap rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-ink transition hover:border-terracotta/40 hover:text-terracotta"
          >
            Become a tutor
          </Link>
          {account}
        </div>

        <Link
          href="/tutors"
          className="ml-auto whitespace-nowrap text-sm font-medium text-terracotta md:hidden"
        >
          Become a tutor
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-ink md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <div
        className={`overflow-hidden border-t border-line/60 bg-cream/95 transition-[max-height] duration-300 md:hidden ${
          open ? "max-h-96" : "max-h-0 border-t-0"
        }`}
      >
        <div className="flex flex-col gap-4 px-5 py-4">
          <SearchBar
            size="sm"
            placeholder="Search for a tutor"
            onSearch={(q) => {
              setOpen(false);
              onSearch(q);
            }}
          />
          <a href="#tutors" onClick={() => setOpen(false)} className="text-sm text-ink">
            Explore tutors
          </a>
          <a href="#how" onClick={() => setOpen(false)} className="text-sm text-ink">
            How it works
          </a>
          <Link href="/tutors" className="text-sm text-ink">
            Become a tutor
          </Link>
          <Link href="/login" className="text-sm text-ink">
            Tutor login
          </Link>
          <div>{account}</div>
        </div>
      </div>
    </header>
  );
}

/* ---------- Hero ---------- */

function Hero({ onSearch }: { onSearch: (q: string) => void }) {
  return (
    <section className="border-b border-line">
      <div className="mx-auto grid max-w-[1360px] gap-10 px-5 pb-14 pt-10 md:grid-cols-12 md:gap-10 md:px-8 md:pb-20 md:pt-16">
        <div className="animate-rise flex flex-col justify-center md:col-span-6">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-white/70 px-3 py-1 text-xs font-medium text-ink-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
            No. 1 Leading Learning Platform In Africa
          </span>

          <h1 className="mt-6 font-display text-[44px] leading-[1] text-ink sm:text-[56px] lg:text-[68px]">
            Unlock your full potential through{" "}
            <span className="italic text-terracotta">dynamic learning</span> experiences
            designed to inspire creativity, build skills, and empower your kids&apos;
            future.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
            With lots of expert tutors and flexible, durable teaching methods — both
            physical and virtual. Ready to embark on a journey of growth?
          </p>

          <div className="mt-8 max-w-xl">
            <SearchBar placeholder="What do you want to learn today?" onSearch={onSearch} />
          </div>
        </div>

        <div className="md:col-span-6">
          <Slideshow
            slides={TUTOR_SLIDES}
            className="aspect-[4/5] w-full md:aspect-auto md:h-full md:min-h-[560px]"
          />
        </div>
      </div>
    </section>
  );
}

/* ---------- Categories ---------- */

const CATEGORIES = [
  {
    icon: GraduationCap,
    title: "Academic Skills Tutors",
    sub: "Maths, sciences, English, WAEC & JAMB prep",
  },
  {
    icon: Palette,
    title: "Creative Skills Tutors",
    sub: "Art, music, writing & public speaking",
  },
  {
    icon: Code2,
    title: "Technology & Digital Skills Tutors",
    sub: "Coding, design, data & robotics",
  },
  {
    icon: Wrench,
    title: "Vocational & Hands-On Skills Tutors",
    sub: "Practical, real-world trades & crafts",
  },
];

function Categories({ onPick }: { onPick: (q: string) => void }) {
  return (
    <section id="tutors" className="scroll-mt-20 border-b border-line">
      <div className="mx-auto max-w-[1360px] px-5 py-16 md:px-8 md:py-24">
        <div
          className="rounded-3xl border border-line bg-sand/50 p-6 md:p-10"
          style={{
            backgroundImage:
              "radial-gradient(color-mix(in oklch, var(--ink) 9%, transparent) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        >
          <SectionHeading
            align="left"
            title={
              <>
                Browse our top <span className="italic text-terracotta">verified</span>{" "}
                tutors
              </>
            }
            sub="Choose from a variety of tutors and learning paths."
          />
          <div className="mt-10 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((c) => (
              <button
                key={c.title}
                type="button"
                onClick={() => onPick(c.title)}
                className="group relative flex flex-col items-center rounded-2xl border border-line bg-white px-5 pb-6 pt-10 text-center transition hover:-translate-y-1 hover:border-terracotta/40 hover:shadow-[0_20px_40px_-25px_rgba(20,15,10,0.3)]"
              >
                <span className="absolute -top-6 grid h-12 w-12 place-items-center rounded-full border border-line bg-terracotta-soft text-terracotta transition group-hover:bg-terracotta group-hover:text-cream">
                  <c.icon className="h-5 w-5" />
                </span>
                <span className="font-display text-2xl leading-tight">{c.title}</span>
                <span className="mt-2 text-sm text-ink-soft">{c.sub}</span>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-terracotta">
                  Explore <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Tutor bundle ---------- */

function TutorBundle({ onTry }: { onTry: () => void }) {
  return (
    <section className="border-b border-line">
      <div className="mx-auto max-w-[1360px] px-5 py-16 md:px-8 md:py-24">
        <div className="grid items-center gap-8 rounded-3xl border border-line bg-white p-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:p-10">
          <div className="relative grid aspect-[16/10] place-items-center overflow-hidden rounded-2xl bg-ink text-cream">
            <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-terracotta/50 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-12 -left-10 h-48 w-48 rounded-full bg-ochre/30 blur-3xl" />
            <div className="relative flex -space-x-4">
              {["/kopa-1.jpg", "/kopa-2.jpg", "/kopa-3.jpg", "/kopa-4.jpg"].map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={src}
                  src={src}
                  alt=""
                  className="h-16 w-16 rounded-full border-2 border-ink object-cover md:h-20 md:w-20"
                />
              ))}
            </div>
            <Layers className="absolute bottom-4 right-4 h-6 w-6 text-ochre" />
          </div>

          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-terracotta">
              Exclusive Tutor Bundle
            </span>
            <h3 className="mt-3 font-display text-3xl leading-tight md:text-4xl">
              Create a perfect tutor collection for kids
            </h3>
            <p className="mt-3 text-ink-soft">
              Design, Analysis, Programming, Accounting, Biology, Public Speaking and
              much more — combine the tutors your child needs into one subscription.
            </p>
            <button
              type="button"
              onClick={onTry}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-cream transition hover:bg-terracotta"
            >
              Try it Out <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- How it works ---------- */

const STEPS = [
  {
    icon: UserCheck,
    title: "Select a Tutor or Tutor Bundle",
    body: "Choose a tutor or tutor bundle that fits your needs, add it to your cart, and proceed to subscribe.",
  },
  {
    icon: CreditCard,
    title: "Pay Subscription and Connect with Tutor",
    body: "Pay using bank transfer or card. After confirmation, access your tutors via your profile.",
  },
  {
    icon: Handshake,
    title: "Access and Negotiate with Tutor",
    body: "Access and negotiate with tutors. If you face any challenges, we're here to support you.",
  },
  {
    icon: Rocket,
    title: "Begin your Learning Journey",
    body: "Begin your skill journey and gain knowledge to prove and showcase your new skill.",
  },
];

function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-20 border-b border-line bg-sand/40">
      <div className="mx-auto max-w-[1360px] px-5 py-16 md:px-8 md:py-24">
        <SectionHeading
          title="How it works"
          sub="A streamlined process from tutor selection to successful completion."
        />
        <ol className="mt-14 grid grid-cols-1 gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              className="relative flex flex-col items-center rounded-2xl border border-line bg-white px-5 pb-7 pt-10 text-center"
            >
              <span className="absolute -top-6 grid h-12 w-12 place-items-center rounded-full bg-ink text-cream">
                <s.icon className="h-5 w-5" />
              </span>
              <span className="font-mono text-xs text-terracotta">0{i + 1}</span>
              <h3 className="mt-2 font-display text-2xl leading-tight">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Logo strips ---------- */

// Placeholder wordmarks — swap each entry for { name, logo: "/logos/x.png" }
// once you have permission to show the organisation's real logo.
const WORKPLACES: { name: string; logo?: string }[] = [
  { name: "Federal Government College" },
  { name: "Word of Faith Group" },
  { name: "Idia College" },
  { name: "University Prep. School" },
  { name: "Presentation National High" },
  { name: "Adolo College" },
];

// "Featured in the news" stays hidden until this has real entries, e.g.
// { name: "Outlet name", logo: "/logos/outlet.png" }.
const PRESS: { name: string; logo?: string }[] = [];

function LogoStrip({
  id,
  title,
  items,
}: {
  id: string;
  title: string;
  items: { name: string; logo?: string }[];
}) {
  if (items.length === 0) return null;
  return (
    <section id={id} className="border-b border-line">
      <div className="mx-auto max-w-[1360px] px-5 py-14 md:px-8 md:py-20">
        <h2 className="text-center font-display text-3xl md:text-4xl">{title}</h2>
        <div className="mx-auto mt-8 grid max-w-5xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3 lg:flex">
          {items.map((it, i) => (
            <div
              key={`${it.name}-${i}`}
              className="grid min-h-24 place-items-center bg-white px-4 py-6 text-center lg:flex-1"
            >
              {it.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={it.logo}
                  alt={it.name}
                  className="max-h-10 w-auto opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0"
                />
              ) : (
                <span className="font-display text-lg leading-tight text-ink/55">
                  {it.name}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Testimonials ---------- */

const FEEDBACK = [
  {
    quote:
      "My daughter went from 42% in Maths to 78% in one term. The tutor didn't just teach — she rebuilt her confidence.",
    name: "Mrs. Osaghae",
    role: "Parent · SS2",
    img: "/kopa-3.jpg",
  },
  {
    quote:
      "I'm the one who dreaded Physics. Now I actually enjoy problem sets. My tutor explains things like a big brother.",
    name: "Daniel, 15",
    role: "Student",
    img: "/kopa-2.jpg",
  },
  {
    quote:
      "Vetting is real. The tutor we got had a police report on file, a demo lesson, and referees I could call. Rare.",
    name: "Engr. Uwagboe",
    role: "Parent · Primary 5",
    img: "/kopa-1.jpg",
  },
];

function Testimonials() {
  return (
    <section className="border-b border-line">
      <div className="mx-auto max-w-[1360px] px-5 py-16 md:px-8 md:py-24">
        <SectionHeading
          align="left"
          title={
            <>
              Explore feedback from <span className="italic text-terracotta">parents</span>{" "}
              and students
            </>
          }
          sub="Empower and fuel your child's creativity and passion for learning — read testimonials."
        />
        <div className="mt-14 grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2 lg:mx-auto lg:max-w-5xl">
          {FEEDBACK.map((t, i) => (
            <figure
              key={t.name}
              className={`relative rounded-2xl border border-line bg-white p-7 pt-10 ${
                i === 2 ? "md:col-span-2 md:mx-auto md:w-1/2 md:min-w-[320px]" : ""
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={t.img}
                alt=""
                className="absolute -top-6 left-6 h-12 w-12 rounded-full border-2 border-cream object-cover"
              />
              <div className="flex gap-0.5 text-ochre">
                {[0, 1, 2, 3, 4].map((s) => (
                  <Star key={s} className="h-3.5 w-3.5 fill-current" />
                ))}
              </div>
              <blockquote className="mt-3 font-display text-xl leading-snug text-ink md:text-2xl">
                &ldquo;{t.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-5 text-sm">
                <span className="font-semibold text-ink">{t.name}</span>
                <span className="text-ink-soft"> · {t.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Teach on Kopa360 ---------- */

function TeachWithUs() {
  const perks = [
    "Set your own rate and schedule",
    "Teach physically or online",
    "We bring the students to you",
  ];
  return (
    <section id="teach" className="scroll-mt-20 border-b border-line">
      <div className="mx-auto max-w-[1360px] px-5 py-16 md:px-8 md:py-24">
        <div className="relative grid items-center gap-10 overflow-hidden rounded-3xl bg-ink p-7 text-cream md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] md:p-12">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-terracotta/40 blur-3xl" />
          <div className="relative">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ochre">
              For tutors
            </span>
            <h2 className="mt-3 font-display text-4xl leading-[1.05] md:text-5xl">
              Teach on Kopa360. <span className="italic text-ochre">Get paid</span> for
              the skills you already have.
            </h2>
            <ul className="mt-6 space-y-2 text-cream/80">
              {perks.map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 shrink-0 text-ochre" /> {p}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-full bg-cream px-6 py-3 text-sm font-medium text-ink transition hover:bg-ochre"
              >
                Apply as a tutor <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/tutors"
                className="inline-flex items-center gap-2 rounded-full border border-cream/25 px-6 py-3 text-sm font-medium text-cream hover:bg-cream/10"
              >
                Learn more
              </Link>
              <Link href="/login" className="text-sm text-cream/70 underline hover:text-cream">
                Already a tutor? Log in
              </Link>
            </div>
          </div>
          <div className="relative hidden aspect-[4/5] overflow-hidden rounded-2xl md:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/posters/bridge-the-gap.jpg"
              alt="Kopa360: we bridge the gap. Corpers crossing to life-changing opportunities"
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Footer ---------- */

function Footer() {
  const cols = [
    {
      h: "Learners",
      l: [
        { t: "Get started", href: "/get-started" },
        { t: "Explore tutors", href: "#tutors" },
        { t: "How it works", href: "#how" },
      ],
    },
    {
      h: "Tutors",
      l: [
        { t: "Teach on Kopa360", href: "/tutors" },
        { t: "Apply as a tutor", href: "/signup" },
        { t: "Tutor login", href: "/login" },
      ],
    },
    {
      h: "Company",
      l: [
        { t: "About", href: "/about" },
        { t: "Terms", href: "/terms" },
        { t: "Privacy", href: "/privacy" },
        { t: "Cookies", href: "/cookies" },
      ],
    },
  ];
  return (
    <footer className="bg-cream">
      <div className="mx-auto max-w-[1360px] px-5 py-14 md:px-8 md:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Image
              src="/kopa360-logo.png"
              alt="Kopa360"
              width={200}
              height={30}
              className="h-8 w-auto"
            />
            <p className="mt-5 max-w-sm text-ink-soft">
              Verified tutors for academic, creative, technology and vocational skills —
              physical and virtual.
            </p>
            <div className="mt-5 inline-flex items-center gap-1.5 text-sm text-ink-soft">
              <BadgeCheck className="h-4 w-4 text-terracotta" /> Every tutor is vetted
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            {cols.map((c) => (
              <div key={c.h}>
                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-soft">
                  {c.h}
                </div>
                <ul className="mt-4 space-y-3 text-sm">
                  {c.l.map((i) => (
                    <li key={i.t}>
                      <Link href={i.href} className="text-ink hover:text-terracotta">
                        {i.t}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-12 border-t border-line pt-6 text-xs text-ink-soft">
          © {new Date().getFullYear()} Kopa360.
        </div>
      </div>
    </footer>
  );
}

/* ---------- Page ---------- */

export default function Home() {
  const { user, signOut } = useCurrentUser();
  const search = useSearchNavigation(user);

  return (
    <main className="min-h-dvh overflow-x-clip bg-cream text-ink">
      <Nav user={user} onSignOut={signOut} onSearch={search} />
      <Hero onSearch={search} />
      <Categories onPick={search} />
      <TutorBundle onTry={() => search("Tutor bundle")} />
      <HowItWorks />
      <LogoStrip id="workplaces" title="Where our tutors work" items={WORKPLACES} />
      <LogoStrip id="press" title="Featured in the news" items={PRESS} />
      <Testimonials />
      <TeachWithUs />
      <Footer />
    </main>
  );
}
