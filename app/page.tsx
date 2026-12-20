import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUp, LayoutDashboard, Palette } from "lucide-react";

import { ZeroRoot } from "@/components/zero";

import {
  ComposerShot,
  FeatureListShot,
  FeaturePaletteShot,
  FeatureSummaryShot,
  SearchShot,
} from "./landing/mocks";
import { Logo } from "./components/logo";
import { DashboardFrame } from "./landing/dashboard-frame";
import { LandingNav } from "./landing/nav";
import { DITHER } from "./landing/texture";
import { Reveal, ScrollTilt } from "./landing/reveal";

/* ---------------------------------------------------------------------------
   Landing page in the Zero style. Layout, sizes, gaps and colours are
   measured from the reference capture (CSS px at a 1429px-wide viewport);
   the words and the product are YC Scraper's own. The dashboard keeps its
   own theme.
--------------------------------------------------------------------------- */

const PRODUCT = "YC Scraper";

/** Eyebrow + two-tone 60px heading used by each section. */
function SectionHeading({ eyebrow, first, second }: { eyebrow: string; first: string; second: string }) {
  return (
    <div className="text-center">
      <Reveal>
        <p className="m-0 text-[20px] leading-[28px] font-light text-[#6F6F6F]">{eyebrow}</p>
      </Reveal>
      <Reveal delay={0.1}>
        <h2 className="m-0 mt-[30px] text-[44px] leading-[1] font-medium tracking-[-0.01em] text-white sm:text-[60px] sm:leading-[60px]">
          {first}
          <br />
          <span className="text-[#6F6F6F]">{second}</span>
        </h2>
      </Reveal>
    </div>
  );
}

const FEATURES: { title: string; body: string; shot: ReactNode }[] = [
  {
    title: "Lightning-Fast Filtering",
    body: "Filter the whole directory at the speed of thought. Batch, industry, region, tags and hiring, with a live count before you scrape.",
    shot: <FeatureListShot />,
  },
  {
    title: "Live Scrape Results",
    body: "Every company lands in the table the moment its site is read, with the address it found and the page it came from.",
    shot: <FeatureSummaryShot />,
  },
  {
    title: "Smart Search",
    body: "Your list, your rules. Saved views for companies with an email, hiring companies and sites to retry, then export what you see.",
    shot: <FeaturePaletteShot />,
  },
];

const FOOTER: { title: string; links: [string, string][] }[] = [
  { title: "Resources", links: [["Design system", "/design-system"], ["Search", "#search"]] },
  { title: "Product", links: [["Dashboard", "/dashboard"], ["Features", "#features"], ["How it works", "#how"]] },
  { title: "Project", links: [["Get started", "/dashboard"], ["Export CSV", "#how"], ["Back to top", "#top"]] },
];

/** The CTA card's background: violet→pink→amber ramp with a dark glow rising behind the heading. */
const CTA_BG = [
  "radial-gradient(ellipse 46% 230px at 50% 480px, #1A1A1A 45%, rgba(26,26,26,0) 100%)",
  "linear-gradient(180deg, #6A4BB6 0px, #8362D1 40px, #9B79C2 100px, #B189A3 160px, #C1928B 200px, #D39A61 260px, #C99247 300px, #A77A39 340px, #735931 380px, #443928 420px, #262421 460px, #1A1A1A 520px)",
].join(", ");

export default function Landing() {
  return (
    <ZeroRoot className="w-full overflow-x-clip bg-[#0F0F0F] text-white">
      <div id="top" className="relative">
        {/* dither texture: across the hero, fading out by ~380px, and down the gutters beside the app frame */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[1335px]"
          style={{
            backgroundImage: DITHER,
            maskImage:
              "linear-gradient(to bottom, black 0px, rgba(0,0,0,.55) 200px, transparent 380px), linear-gradient(to right, transparent 8px, black 75px, transparent 75px, transparent calc(100% - 75px), black calc(100% - 75px), transparent calc(100% - 8px))",
            WebkitMaskImage:
              "linear-gradient(to bottom, black 0px, rgba(0,0,0,.55) 200px, transparent 380px), linear-gradient(to right, transparent 8px, black 75px, transparent 75px, transparent calc(100% - 75px), black calc(100% - 75px), transparent calc(100% - 8px))",
          }}
        />

        <div className="relative">
          <LandingNav />

          {/* ------------------------------ Hero ------------------------------ */}
          <section className="px-4 pt-[43px] text-center">
            <Reveal y={20}>
              <h1 className="m-0 text-[40px] leading-[1.05] font-medium tracking-[-0.01em] text-white sm:text-[60px] sm:leading-[60px]">
                YC Founder Emails,
                <br />
                Found While You Wait
              </h1>
            </Reveal>
            <Reveal y={20} delay={0.12}>
              <p className="m-0 mt-[13px] text-[18px] leading-[27px] text-[#B7B7B7]">
                {PRODUCT} is a scraper for the YC directory that finds contact emails, so you don’t have to.
              </p>
              <p className="m-0 mt-[18px] text-[12px] leading-[16px] text-[#757575]">No sign-up required.</p>
            </Reveal>
            <Reveal y={20} delay={0.24}>
              <div className="mt-[16px] inline-flex h-[29px] items-center gap-[8px] rounded-full border border-[#232324] bg-[#1E1E1E] px-[18px] text-[14.5px] text-[#E5E5E5]">
                Built on the public <span className="text-white">YC directory</span>
              </div>
            </Reveal>
          </section>

          <ScrollTilt className="mt-[56px]">
            <DashboardFrame />
          </ScrollTilt>
        </div>
      </div>

      <main>
        {/* ------------------------------ Speed ------------------------------ */}
        <section id="how" className="scroll-mt-8 px-4 pt-[223px]">
          <SectionHeading eyebrow="Designed for people who value their time" first="Speed Is Everything" second="Emails in seconds" />
          <Reveal className="mt-[41px]" delay={0.2} y={40}>
            <ComposerShot />
          </Reveal>
        </section>

        {/* ------------------------------ Features ------------------------------ */}
        <section id="features" className="mx-auto grid max-w-[1250px] scroll-mt-8 gap-[49px] px-4 pt-[220px] md:grid-cols-3 md:px-0">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.12} y={40} amount={0.2}>
              <article>
                <div className="relative h-[384px] overflow-hidden rounded-[16px] bg-[#262626]">{f.shot}</div>
                <h3 className="m-0 mt-[24px] text-[18px] leading-[26px] font-normal text-white">{f.title}</h3>
                <p className="m-0 mt-[10px] max-w-[360px] text-[14px] leading-[20px] text-[#979797]">{f.body}</p>
              </article>
            </Reveal>
          ))}
        </section>

        {/* ------------------------------ Search ------------------------------ */}
        <section id="search" className="scroll-mt-8 px-4 pt-[213px]">
          <SectionHeading eyebrow="Every company you’ve scraped, one search away" first="Find Anyone" second="Get their email" />
          <Reveal className="mt-[16px]" delay={0.2} y={40}>
            <SearchShot />
          </Reveal>
        </section>

        {/* ------------------------------ CTA + footer card ------------------------------ */}
        <section className="px-[24px] pt-[495px] pb-[16px]">
          <div className="flex min-h-[1362px] flex-col rounded-[12px] px-6" style={{ backgroundImage: CTA_BG, backgroundColor: "#1A1A1A" }}>
            <Reveal className="pt-[353px] text-center" y={40}>
              <h2
                className="m-0 bg-clip-text text-[48px] leading-[1.1] font-bold tracking-[-0.02em] text-transparent sm:text-[86px] sm:leading-[100px]"
                style={{ backgroundImage: "linear-gradient(to bottom, #85878D 0%, #85878D 50%, #6B6D71 58%, #1F1F1F 100%)" }}
              >
                Turn the YC Directory into
                <br />
                Your Outreach List
              </h2>
              <p className="m-0 mt-[16px] text-[20px] leading-[28px] text-white">
                Get started and see how {PRODUCT} finds founder emails in a fraction of the time.
              </p>
              <Link
                href="/dashboard"
                className="mt-[15px] inline-flex h-[32px] items-center rounded-[8px] bg-white px-[18px] text-[14px] font-medium text-[#0A0A0A] hover:text-[#0A0A0A] hover:brightness-90"
              >
                Get Started
              </Link>
            </Reveal>

            <footer className="mx-auto mt-auto w-full max-w-[900px] pb-[46px]">
              <div className="flex flex-wrap justify-between gap-10">
                <div>
                  <Logo size={34} variant="dark" alt={PRODUCT} />
                  <div className="mt-[16px] flex gap-[10px]">
                    {[
                      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
                      { label: "Design system", href: "/design-system", icon: Palette },
                      { label: "Back to top", href: "#top", icon: ArrowUp },
                    ].map(({ label, href, icon: I }) => (
                      <Link key={label} href={href} aria-label={label} className="grid size-[26px] place-items-center rounded-full bg-[#2A2A2A] text-white hover:text-white">
                        <I className="size-[13px]" aria-hidden />
                      </Link>
                    ))}
                  </div>
                  <p className="m-0 mt-[14px] text-[14px] text-[#E5E5E5]">Not affiliated with Y Combinator</p>
                </div>
                <div className="flex gap-[54px] sm:gap-[60px]">
                  {FOOTER.map((c) => (
                    <nav key={c.title} aria-label={c.title} className="flex flex-col gap-[12px]">
                      <span className="text-[13px] text-[#8A8A8A]">{c.title}</span>
                      {c.links.map(([label, href]) => (
                        <Link key={label} href={href} className="text-[14px] text-white hover:text-[#A1A1A1]">
                          {label}
                        </Link>
                      ))}
                    </nav>
                  ))}
                </div>
              </div>
              <div className="mt-[40px] h-px bg-[#3A3A3A]" />
              <div className="mt-[44px] flex flex-wrap items-center justify-between gap-4 text-[13px]">
                <span className="text-white">© 2026 {PRODUCT}. Use found emails responsibly.</span>
                <nav aria-label="More" className="flex items-center text-[#A1A1A1]">
                  <Link href="/dashboard" className="px-[14px] hover:text-white">
                    Dashboard
                  </Link>
                  <span className="h-[22px] w-px bg-[#3A3A3A]" />
                  <Link href="/design-system" className="px-[14px] hover:text-white">
                    Design System
                  </Link>
                  <span className="h-[22px] w-px bg-[#3A3A3A]" />
                  <Link href="#top" className="pl-[14px] hover:text-white">
                    Back to Top
                  </Link>
                </nav>
              </div>
            </footer>
          </div>
        </section>
      </main>
    </ZeroRoot>
  );
}
