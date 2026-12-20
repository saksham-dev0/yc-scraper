import type { ComponentType, ReactNode, SVGProps } from "react";
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Box,
  Briefcase,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CornerDownLeft,
  Expand,
  Menu,
  PanelLeft,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tag,
  TriangleAlert,
  User,
  X,
  Zap,
} from "lucide-react";

import { cn } from "@/components/zero";

import { Logo } from "../components/logo";

/* ---------------------------------------------------------------------------
   Product pictures for the landing page, drawn to the measured layout of the
   reference (sizes in CSS px at a 1429px-wide viewport). They are pictures:
   hidden from assistive tech and inert, so nothing in them takes focus.
   Companies, people and addresses are made up (.example domains).
--------------------------------------------------------------------------- */

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

export function Mock({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div aria-hidden inert className={cn("pointer-events-none select-none", className)}>
      {children}
    </div>
  );
}

// ----------------------------------------------------------------- shared atoms

/** Logo-style avatar: dark disc with a coloured letter, like a brand mark. */
function Mark({ letter, color, size = 30, ring }: { letter: string; color: string; size?: number; ring?: boolean }) {
  return (
    <span
      className={cn("relative grid shrink-0 place-items-center rounded-full bg-[#262629] font-semibold", ring && "ring-1 ring-[#2E2E2E]")}
      style={{ width: size, height: size, color, fontSize: size * 0.46 }}
    >
      {letter}
    </span>
  );
}

/** Person avatar: filled disc with initials. */
function Person({ initials, bg, fg = "#0A0A0A", size = 30 }: { initials: string; bg: string; fg?: string; size?: number }) {
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full font-semibold"
      style={{ width: size, height: size, background: bg, color: fg, fontSize: size * 0.38 }}
    >
      {initials}
    </span>
  );
}

const GLYPH: Record<string, { icon: Icon; color: string }> = {
  person: { icon: User, color: "#22C55E" },
  bell: { icon: Bell, color: "#8B5CF6" },
  warn: { icon: TriangleAlert, color: "#F5A524" },
  tag: { icon: Tag, color: "#EF4444" },
};

function Glyphs({ list }: { list: (keyof typeof GLYPH)[] }) {
  return (
    <span className="flex shrink-0 items-center gap-[3px]">
      {list.map((g, i) => {
        const G = GLYPH[g];
        return <G.icon key={i} className="size-[11px]" style={{ color: G.color, fill: G.color }} strokeWidth={2} />;
      })}
    </span>
  );
}

type Row = { mark: ReactNode; name: string; count?: number; date: string; line: string; glyphs: (keyof typeof GLYPH)[] };

function ListRow({ r, selected, dim }: { r: Row; selected?: boolean; dim?: boolean }) {
  return (
    <div className={cn("flex h-[63px] items-center gap-[10px] rounded-[8px] px-[10px]", selected && "bg-[#232323]", dim && "opacity-100")}>
      {r.mark}
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2 text-[13px] leading-[22px]">
          <span className="truncate text-[#FAFAFA]">
            {r.name}
            {r.count ? <span className="text-[#8A8A8A]"> [{r.count}]</span> : null}
          </span>
          <span className="shrink-0 text-[13px] text-[#8A8A8A]">{r.date}</span>
        </div>
        <div className="flex items-center justify-between gap-2 text-[13px] leading-[22px] text-[#9A9A9A]">
          <span className="truncate">{r.line}</span>
          <Glyphs list={r.glyphs} />
        </div>
      </div>
    </div>
  );
}

const STARRED: Row[] = [
  { mark: <Person initials="NW" bg="#F5A524" />, name: "Northwind", count: 3, date: "S25", line: "Developer tools for data teams", glyphs: ["person"] },
  { mark: <Mark letter="L" color="#4ADE80" />, name: "Lumen Health", count: 2, date: "W25", line: "Clinical notes that write themselves", glyphs: ["person", "bell"] },
  { mark: <Mark letter="O" color="#FAFAFA" />, name: "Orbit Labs", count: 2, date: "S25", line: "Satellite data for insurers", glyphs: ["warn", "bell", "person"] },
];

function ListSearch() {
  return (
    <div className="flex h-[28px] items-center gap-2 rounded-[6px] bg-[#202020] px-[9px] text-[13px] text-[#8A8A8A]">
      <Search className="size-[13px]" />
      <span className="flex-1">Search</span>
      <span className="rounded-[4px] bg-[#2C2C2C] px-[5px] py-px font-z-mono text-[11px] text-[#A1A1A1]">⌘K</span>
    </div>
  );
}

// ----------------------------------------------------------------- "Speed is everything" composer

function ChipPerson({ initials, bg, name }: { initials: string; bg: string; name: string }) {
  return (
    <span className="flex h-[30px] items-center gap-[7px] rounded-full border border-[#2A2A2A] bg-[#1F1F1F] pr-[10px] pl-[4px] text-[14px] text-[#FAFAFA]">
      <Person initials={initials} bg={bg} size={22} />
      {name}
    </span>
  );
}

export function ComposerShot() {
  return (
    <Mock className="mx-auto w-[600px] max-w-full">
      <div className="overflow-hidden rounded-[16px] bg-[#1A1A1A]">
        <div className="flex h-[47.5px] items-center gap-[8px] px-[16px] text-[14px] text-[#FAFAFA]">
          Filters:
          <ChipPerson initials="S" bg="#F5A524" name="Summer 2025" />
          <ChipPerson initials="B" bg="#8B5CF6" name="B2B" />
        </div>
        <div className="flex h-[48px] items-center gap-[10px] border-t border-[#313135] px-[16px] text-[14px] text-[#FAFAFA]">
          <Clock className="size-[14px] text-[#8A8A8A]" style={{ fill: "#8A8A8A", color: "#1A1A1A" }} />
          Hiring, developer tools
        </div>
        <div className="flex h-[229px] flex-col rounded-[12px] bg-[#202020] px-[16px] pt-[14px] text-[14px] leading-[21px] text-[#FAFAFA]">
          <p className="m-0">What this run does,</p>
          <p className="m-0 mt-[12px]">
            Visits the website of every B2B company from Summer 2025 that is hiring and matches the keyword. Reads the homepage, the
            contact page and the about page, and keeps the best address it finds.
          </p>
          <p className="m-0 mt-[12px]">Rows stream into the table as each site finishes, and you can export whenever you like.</p>
          <div className="mt-auto mb-[12px] flex items-center gap-[10px]">
            <span className="flex h-[28px] items-center rounded-[6px] bg-white text-[14px] text-[#0A0A0A]">
              <span className="flex items-center gap-[6px] pr-[8px] pl-[9px]">
                Start scrape
                <span className="grid h-[18px] place-items-center rounded-[4px] bg-[#E5E5E5] px-[4px]">
                  <CornerDownLeft className="size-[12px]" />
                </span>
              </span>
              <span className="h-[16px] w-px bg-[#D4D4D4]" />
              <span className="px-[6px]">
                <ChevronDown className="size-[13px]" />
              </span>
            </span>
            <span className="flex h-[28px] items-center gap-[4px] rounded-[6px] bg-[#2A2A2A] px-[8px] text-[14px] text-[#FAFAFA]">
              <Plus className="size-[13px] text-[#A1A1A1]" /> Add filter
            </span>
            <span className="flex-1" />
            <span className="flex h-[28px] items-center gap-[6px] rounded-[6px] bg-[#2A2A2A] px-[8px] text-[14px] text-[#FAFAFA]">
              <Box className="size-[13px] text-[#A1A1A1]" style={{ fill: "#A1A1A1" }} /> Max 100
            </span>
            <span className="flex h-[28px] items-center gap-[6px] rounded-[6px] bg-[#2A2A2A] px-[8px] text-[14px] text-[#FAFAFA]">
              <Menu className="size-[13px] text-[#A1A1A1]" /> 5 at a time
            </span>
          </div>
        </div>
        <div className="grid h-[48px] grid-cols-2 text-[13px] text-[#8A8A8A]">
          <span className="flex items-center justify-center gap-[6px] border-r border-[#262626]">
            <span className="grid size-[18px] place-items-center rounded-[4px] bg-[#2A2A2A]">
              <ArrowDown className="size-[11px]" />
            </span>
            <span className="grid size-[18px] place-items-center rounded-[4px] bg-[#2A2A2A]">
              <ArrowUp className="size-[11px]" />
            </span>
            to navigate
          </span>
          <span className="flex items-center justify-center gap-[8px]">
            <span className="rounded-[4px] bg-[#2A2A2A] px-[5px] font-z-mono text-[11px] text-[#A1A1A1]">⌘K</span>
            search companies
          </span>
        </div>
      </div>
    </Mock>
  );
}

// ----------------------------------------------------------------- feature card pictures

/** Card 1: the list with the green "Hiring" category open. */
export function FeatureListShot() {
  return (
    <Mock className="absolute top-[34px] right-[47px] left-[48px] h-[400px] overflow-hidden rounded-t-[10px] border border-[#2A2A2A] bg-[#1A1A1A]">
      <div className="flex h-[40px] items-center gap-2 border-b border-[#252525] px-[16px] text-[13px]">
        <PanelLeft className="size-[13px] text-[#A1A1A1]" />
        <span>Companies</span>
        <span className="ml-auto flex items-center gap-1 text-[#A1A1A1]">
          <Check className="size-[12px]" /> Select
        </span>
        <SlidersHorizontal className="ml-3 size-[12px] text-[#A1A1A1]" />
      </div>
      <div className="flex flex-col gap-[10px] px-[16px] pt-[16px]">
        <ListSearch />
        <div className="flex gap-[6px]">
          {[Zap, TriangleAlert].map((I, i) => (
            <span key={i} className="grid size-[26px] place-items-center rounded-[6px] bg-[#2C2C2C] text-[#A1A1A1]">
              <I className="size-[12px]" style={{ fill: "currentColor" }} />
            </span>
          ))}
          <span className="flex h-[26px] flex-1 items-center justify-center gap-[6px] rounded-[6px] bg-[#16A34A] text-[13px] font-medium text-white">
            <Briefcase className="size-[12px]" /> Hiring
          </span>
          {[Bell, Tag].map((I, i) => (
            <span key={i} className="grid size-[26px] place-items-center rounded-[6px] bg-[#2C2C2C] text-[#A1A1A1]">
              <I className="size-[12px]" style={{ fill: "currentColor" }} />
            </span>
          ))}
        </div>
        <div className="rounded-[6px] bg-[#14341F] px-[10px] py-[9px] text-[12px] leading-[16px]">
          <div className="text-[#4ADE80]">Hiring, Open Roles, and Recent Batches</div>
          <div className="mt-[6px] text-[#E5E5E5]">Companies with open roles on their YC profile, newest batches first.</div>
        </div>
      </div>
      <div className="px-[16px] pt-[22px] pb-[4px] text-[12.5px] text-[#8A8A8A]">Starred [3]</div>
      <div className="px-[6px]">
        <ListRow r={{ ...STARRED[0], line: "Developer tools for data teams" }} />
        <ListRow r={STARRED[1]} />
      </div>
    </Mock>
  );
}

/** Card 2: a dimmed company page with the violet summary card on top, running off the right edge. */
export function FeatureSummaryShot() {
  return (
    <Mock className="absolute inset-0 overflow-hidden">
      <div className="absolute top-[34px] right-0 left-[48px] h-[400px] rounded-tl-[10px] border-t border-l border-[#2A2A2A] bg-[#1E1E1E] px-[22px] pt-[14px] opacity-40">
        <div className="flex items-center gap-[14px] text-[#A1A1A1]">
          <X className="size-[13px]" />
          <ChevronLeft className="size-[13px]" />
          <ChevronRight className="-ml-2 size-[13px]" />
        </div>
        <div className="mt-[22px] text-[13px] text-[#FAFAFA]">Northwind · Developer tools [3]</div>
        <div className="mt-[2px] flex items-center gap-[6px] text-[11px] text-[#8A8A8A]">
          <Calendar className="size-[10px]" /> Summer 2025 · San Francisco
        </div>
        <div className="mt-[148px] text-[11px] text-[#8A8A8A]">Emails found [3]</div>
        <div className="mt-[8px] flex gap-[8px] text-[10px] text-[#A1A1A1]">
          <span className="rounded-[4px] bg-[#2A2A2A] px-[6px] py-[2px]">founders@ · home</span>
          <span className="rounded-[4px] bg-[#2A2A2A] px-[6px] py-[2px]">hello@ · contact</span>
          <span className="rounded-[4px] bg-[#2A2A2A] px-[6px] py-[2px]">press@</span>
        </div>
        <div className="mt-[30px] flex items-center gap-[10px] text-[11px] text-[#8A8A8A]">
          <Person initials="H" bg="#71717A" size={22} />
          northwind.example/team
        </div>
      </div>
      <div className="absolute top-[120px] -right-[40px] left-[44px] rounded-[16px] border border-[#7C5CF0] bg-[#2A1E48] px-[24px] pt-[18px] pb-[22px] shadow-[0_24px_48px_rgba(0,0,0,.45)]">
        <div className="flex items-center gap-[6px] text-[12px] text-[#C4B5FD]">
          <Sparkles className="size-[14px] text-[#A78BFA]" style={{ fill: "#A78BFA" }} /> Scrape result <ChevronDown className="size-[12px]" />
        </div>
        <p className="m-0 mt-[12px] text-[16px] leading-[22px] whitespace-nowrap text-[#FAFAFA]">
          Found 3 addresses on northwind.example.
          <br />
          Best match from the <span className="text-[#A78BFA]">homepage footer</span>, plus
          <br />
          two more on the contact and team pages.
        </p>
      </div>
    </Mock>
  );
}

/** Card 3: the command palette, running off the right and bottom edges. */
export function FeaturePaletteShot() {
  const rows: [ReactNode, string, string, boolean?][] = [
    [<Mark key="n" letter="N" color="#F5A524" size={32} />, "Northwind", "founders@northwind.example"],
    [<Mark key="l" letter="L" color="#4ADE80" size={32} />, "Lumen Health", "team@lumen.example"],
    [<Person key="h" initials="H" bg="#60A5FA" size={32} />, "Halcyon [9]", "hello@halcyon.example", true],
    [<Mark key="o" letter="O" color="#F472B6" size={32} />, "Orbit Labs [5]", "hi@orbit.example"],
  ];
  return (
    <Mock className="absolute top-[34px] -right-px left-[34px] h-[400px] overflow-hidden rounded-tl-[10px] border-t border-l border-[#2A2A2A] bg-[#1A1A1A]">
      <div className="flex h-[47px] items-center gap-[8px] border-b border-[#262626] px-[16px] text-[14px] text-[#A1A1A1]">
        <span className="flex h-[24px] items-center gap-[3px] rounded-[5px] bg-[#2A2A2A] px-[6px] text-[13px]">
          <X className="size-[12px]" /> esc
        </span>
        <span className="h-[16px] w-px bg-[#A1A1A1]" />
        Search by company, email or batch…
      </div>
      <div className="px-[20px] pt-[14px] pb-[6px] text-[13.5px] text-[#A1A1A1]">Recently scraped</div>
      <div className="flex flex-col">
        {rows.map(([mark, name, mail, on]) => (
          <div key={name} className={cn("flex h-[70px] items-center gap-[12px] px-[20px]", on && "bg-[#232323]")}>
            {mark}
            <div className="text-[14px] leading-[24px] text-[#FAFAFA]">
              {name.includes("[") ? (
                <>
                  {name.split(" [")[0]} <span className="text-[#8A8A8A]">[{name.split(" [")[1]}</span>
                </>
              ) : (
                name
              )}
              <div className="text-[14px] text-[#A1A1A1]">{mail}</div>
            </div>
          </div>
        ))}
      </div>
    </Mock>
  );
}

// ----------------------------------------------------------------- "Find anyone" search panel

export function SearchShot() {
  const chips = [
    ["…ent B2B companies", "Hiring in SF", "Find fintech fro…"],
    ["…dule a re-scrape", "Which batches have no email", "…"],
  ];
  return (
    <Mock className="relative mx-auto h-[620px] w-full max-w-[890px]">
      {/* faded list behind */}
      <div className="absolute inset-x-0 top-[318px] h-[300px] rounded-[16px] bg-[#141414] px-[20px] pt-[26px] opacity-60 [mask-image:linear-gradient(to_bottom,black_30%,transparent)]">
        <div className="text-[14px] text-[#5A5A5A]">Starred [3]</div>
        {[
          [<Person key="a" initials="N" bg="#7C6A54" size={32} />, "Northwind", "3", "Developer tools for data teams", "Mar 29"],
          [<Mark key="b" letter="L" color="#666" size={32} />, "Lumen Health", "2", "Clinical notes that write themselves", "Mar 28"],
          [<Mark key="c" letter="O" color="#777" size={32} />, "Orbit Labs", "2", "Satellite data for insurers", "Mar 28"],
        ].map(([m, n, c, l, d]) => (
          <div key={n as string} className="mt-[14px] flex items-center gap-[14px] py-[4px]">
            {m}
            <div className="flex-1 text-[14px] leading-[24px]">
              <span className="text-[#5E5E5E]">
                {n} <span className="text-[#444]">[{c}]</span>
              </span>
              <div className="text-[#4A4A4A]">{l}</div>
            </div>
            <span className="self-start pt-[2px] text-[14px] text-[#444]">{d}</span>
          </div>
        ))}
      </div>

      {/* the panel */}
      <div className="absolute top-0 left-1/2 flex h-[500px] w-[384px] max-w-full -translate-x-1/2 flex-col rounded-[14px] bg-[#262626] shadow-[0_30px_60px_rgba(0,0,0,.55)]">
        <div className="flex h-[52px] items-center gap-[10px] border-b border-[#303030] px-[20px] text-[14px] text-[#FAFAFA]">
          <X className="size-[14px] text-[#A1A1A1]" /> New search
          <span className="ml-auto flex items-center gap-[14px] text-[#A1A1A1]">
            <Plus className="size-[14px]" />
            <PanelLeft className="size-[13px]" />
            <Expand className="size-[12px]" />
          </span>
        </div>
        <div className="flex justify-center pt-[16px]">
          <Logo size={36} variant="dark" />
        </div>
        <div className="mt-[72px] text-center text-[14px] text-[#FAFAFA]">Search every company you’ve scraped</div>
        <div className="mt-[6px] text-center text-[14px] text-[#A1A1A1]">Filter by batch, industry, hiring or email status</div>
        <div className="mt-[76px] flex flex-col gap-[10px] overflow-hidden">
          {chips.map((row, i) => (
            <div key={i} className={cn("flex gap-[8px] whitespace-nowrap", i === 0 ? "-ml-[10px]" : "-ml-[16px]")}>
              {row.map((c) => (
                <span key={c} className="rounded-[6px] bg-[#333333] px-[10px] py-[5px] text-[14px] text-[#A1A1A1]">
                  {c}
                </span>
              ))}
            </div>
          ))}
        </div>
        <div className="mx-[16px] mt-auto mb-[16px] flex h-[32px] items-center gap-[8px] rounded-[8px] bg-[#1A1A1A] px-[10px] text-[14px] text-[#8A8A8A]">
          <span className="h-[15px] w-px bg-[#FAFAFA]" />
          Search companies, emails, batches…
          <span className="ml-auto grid h-[22px] w-[26px] place-items-center rounded-[5px] bg-[#333333] text-[#FAFAFA]">
            <CornerDownLeft className="size-[13px]" />
          </span>
        </div>
      </div>
    </Mock>
  );
}
