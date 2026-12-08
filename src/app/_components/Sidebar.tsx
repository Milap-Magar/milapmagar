"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, Clock, Mail, MapPin, MessageCircle, Share2 } from "lucide-react";
import { EMAIL, profile, socials } from "@/data/profile";
import { Avatar, Squiggle, TAG_TONES } from "./shared";
import { GithubIcon, InstagramIcon, LinkedinIcon } from "./BrandIcons";
import ThemeToggle from "./ThemeToggle";

const MINUTE = 60_000;

function subscribeToClock(onTick: () => void) {
  const id = window.setInterval(onTick, 15_000);
  return () => window.clearInterval(id);
}

/** The current minute as a timestamp, so the snapshot only changes when the displayed time does. */
const currentMinute = () => Math.floor(Date.now() / MINUTE) * MINUTE;
const noMinuteOnServer = () => null;

/** Live local time in Kathmandu, rendered client-side only to avoid hydration drift. */
function LocalTime() {
  const minute = useSyncExternalStore<number | null>(subscribeToClock, currentMinute, noMinuteOnServer);
  if (minute === null) return <span className="text-fg-3">—</span>;
  const now = new Date(minute);
  const time = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: profile.timeZone,
  }).format(now);
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", timeZone: profile.timeZone }).format(now));
  const mood = hour < 6 ? "probably asleep" : hour < 10 ? "morning chiya" : hour < 19 ? "at the desk" : "late-night shipping";
  return (
    <span>
      {time} here <span className="italic text-fg-3">· {mood}</span>
    </span>
  );
}

const TILTS = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2"];

const NAV = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Blog" },
  { href: "/experience", label: "Experience" },
];

export default function Sidebar({
  onShare,
  onChat,
  projectCount,
}: {
  onShare: () => void;
  onChat: () => void;
  projectCount: number;
}) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  // The name is the page's <h1> only on the home page; subpages have their own.
  const Name = isHome ? "h1" : "p";
  const details = [
    { icon: Briefcase, content: profile.role },
    {
      icon: Mail,
      content: (
        <a href={`mailto:${EMAIL}`} className="underline decoration-line-strong underline-offset-4 hover:decoration-accent">
          {EMAIL}
        </a>
      ),
    },
    { icon: MapPin, content: profile.location },
    { icon: Clock, content: <LocalTime /> },
  ];

  /* The sidebar never scrolls on its own. Three shapes:
     - phones: one compact column above the page, with the name beside the photo;
     - small tablets (sm–lg): the two halves below sit side by side, so it is about half as tall;
     - desktop (lg+): a fixed full-height column that sheds detail as the window gets shorter —
       the h920…h480 variants in globals.css (hNNN = viewport under NNN px tall). */
  return (
    <aside className="flex flex-col sm:max-lg:grid sm:max-lg:grid-cols-2 sm:max-lg:items-start sm:max-lg:gap-x-8 lg:h-dvh lg:py-8 lg:pr-2 h920:py-6 h700:py-4">
      {/* who I am */}
      <div>
        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 sm:grid-cols-[1fr_auto] sm:items-start sm:gap-x-0">
          <div className="relative w-fit">
            <Avatar
              size={150}
              className="max-sm:!size-[84px] sm:max-lg:!size-28 h920:!size-[120px] h810:!size-[104px] h700:!size-[88px]"
            />
            {/* shipped-count stamp, pressed on a little crooked */}
            <span
              title={`${projectCount} products shipped`}
              className="absolute -bottom-1 -right-2 flex size-16 rotate-[-12deg] flex-col items-center justify-center rounded-full border-2 border-dashed border-accent bg-card text-accent max-sm:size-12 h700:size-13"
            >
              <span className="font-display text-2xl leading-none max-sm:text-xl h700:text-xl">{projectCount}</span>
              <span className="text-[0.6rem] uppercase tracking-[0.12em] max-sm:text-[0.5rem] h700:text-[0.5rem]">shipped</span>
            </span>
          </div>
          {/* On phones the two buttons stack in the third column and Share drops its label. */}
          <div className="flex items-center gap-2 max-sm:col-start-3 max-sm:row-start-1 max-sm:flex-col max-sm:gap-1.5 sm:mt-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={onShare}
              className="flex items-center justify-center gap-1.5 rounded-full border border-line-strong px-3 py-1.5 text-sm text-fg-2 transition-colors hover:border-accent hover:text-accent max-sm:size-[34px] max-sm:p-0"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span className="max-sm:sr-only">Share</span>
            </button>
          </div>
          <div className="min-w-0 max-sm:col-start-2 max-sm:row-start-1 sm:col-span-2">
            <p className="italic text-fg-3 sm:max-lg:mt-3 lg:mt-4 h920:mt-3 h620:hidden">hi, I&apos;m</p>
            <Name className="relative w-fit font-display text-[2.7rem] leading-[1.05] text-fg max-sm:text-[2rem] h920:text-[2.4rem] h620:mt-3">
              <Link href="/" className="hover:text-fg">
                {profile.name}
              </Link>
              <Squiggle className="absolute -bottom-2 left-0 h-3 w-full text-accent" />
            </Name>
          </div>
        </div>

        <nav aria-label="Primary" className="mt-5 h920:mt-4 flex w-fit flex-wrap items-center gap-1 rounded-xl border border-line-strong bg-card p-1">
          {NAV.map(({ href, label }) => {
            const active = href === "/" ? isHome : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-3 py-1 font-display text-[1.05rem] transition-colors ${
                  active ? "bg-paper-2 text-fg shadow-[2px_2px_0_var(--shadow-hard)]" : "text-fg-2 hover:bg-paper-2 hover:text-accent"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <ul className="mt-4 space-y-1 text-[0.95rem] text-fg-2 h810:mt-3 h480:hidden">
          {details.map(({ icon: Icon, content }, i) => (
            <li key={i} className="flex items-center gap-3">
              <Icon className="h-4 w-4 shrink-0 text-fg-3" strokeWidth={1.6} />
              <span className="truncate">{content}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* what I do, and how to reach me */}
      <div>
        <button
          type="button"
          onClick={onChat}
          className="mt-5 max-sm:mt-4 sm:max-lg:mt-0 h920:mt-4 flex h-12 max-sm:h-11 h700:h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent font-display text-xl text-on-accent shadow-[3px_4px_0_var(--accent-shadow)] transition-all hover:bg-accent-hover active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        >
          <MessageCircle className="h-5 w-5" strokeWidth={1.75} />
          Chat
        </button>
        <p className="mt-1.5 pl-1 text-sm italic text-fg-3 max-sm:hidden h700:hidden">↳ I usually reply within a day.</p>

        <div className="mt-4 flex flex-wrap gap-2 max-sm:gap-1.5 h920:gap-1.5 h620:hidden">
          {profile.tags.map((t, i) => (
            <span
              key={t.label}
              className={`rounded-md px-3 py-1 text-sm max-sm:px-2 max-sm:text-xs h920:px-2 h920:text-xs ${TAG_TONES[t.tone]} ${TILTS[i % TILTS.length]} transition-transform hover:rotate-0`}
            >
              {t.label}
            </span>
          ))}
        </div>

        <div className="mt-5 space-y-3 text-[0.95rem] leading-relaxed text-fg-2 max-sm:mt-4 h920:mt-4 h620:hidden">
          <p className="font-display text-[1.25rem] leading-snug text-fg">{profile.tagline}</p>
          {profile.bio.map((p) => (
            <p key={p} className="max-sm:hidden h810:hidden">
              {p}
            </p>
          ))}
        </div>

        <p className="mt-4 text-sm italic text-fg-3 max-sm:hidden h810:mt-3 h700:hidden">made by hand in Kathmandu · {new Date().getFullYear()}</p>
      </div>

      <div className="mt-6 max-sm:mt-5 flex w-fit items-center gap-1 rounded-xl border border-line-strong bg-card p-1 lg:mt-auto">
        <a
          href={`mailto:${EMAIL}`}
          className="rounded-lg bg-paper-2 px-3.5 py-1.5 font-display text-lg text-fg transition-colors hover:bg-butter"
        >
          Hire me
        </a>
        {[
          { href: socials.github, label: "GitHub", Icon: GithubIcon },
          { href: socials.linkedin, label: "LinkedIn", Icon: LinkedinIcon },
          { href: socials.instagram, label: "Instagram", Icon: InstagramIcon },
        ].map(({ href, label, Icon }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={label}
            className="rounded-lg p-2 text-fg-3 transition-colors hover:bg-paper-2 hover:text-accent"
          >
            <Icon className="h-4 w-4" />
          </a>
        ))}
      </div>
    </aside>
  );
}
