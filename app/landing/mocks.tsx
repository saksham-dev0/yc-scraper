import type { ComponentType, ReactNode, SVGProps } from "react";
import {
  Archive,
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
  Copy,
  CornerDownLeft,
  Expand,
  FileText,
  Image as ImageIcon,
  Inbox,
  Mail,
  Menu,
  MoreHorizontal,
  PanelLeft,
  Pencil,
  Pin,
  Plus,
  Search,
  Send,
  Settings,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Star,
  Tag,
  Trash,
  TriangleAlert,
  User,
  X,
  Zap,
  Forward,
  Reply,
  MessageSquare,
  Ban,
} from "lucide-react";

import { cn } from "@/components/zero";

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

const ALL: Row[] = [
  { mark: <Mark letter="K" color="#8B7CF6" />, name: "Kestrel", date: "S25", line: "Payments for marketplaces", glyphs: ["warn", "bell"] },
  { mark: <Mark letter="B" color="#EF4444" />, name: "Brightwater", date: "W25", line: "Water quality sensors for cities", glyphs: ["bell", "tag"] },
  { mark: <Person initials="H" bg="#3A3A3A" fg="#FAFAFA" />, name: "Halcyon", date: "F24", line: "Sleep tracking for shift workers", glyphs: ["person"] },
  { mark: <Mark letter="J" color="#F87171" />, name: "Juniper", date: "X25", line: "Bookkeeping for small agencies", glyphs: ["bell"] },
  { mark: <Mark letter="F" color="#F5A524" />, name: "Fathom", count: 5, date: "S24", line: "Search for internal documents", glyphs: ["bell", "person"] },
  { mark: <Mark letter="D" color="#A3E635" />, name: "Dune Robotics", count: 2, date: "W24", line: "Warehouse picking robots", glyphs: ["warn", "bell"] },
  { mark: <Mark letter="C" color="#60A5FA" />, name: "Cobalt", date: "S24", line: "Fleet maintenance scheduling", glyphs: ["tag"] },
];

function ListHeader({ title = "Companies" }: { title?: string }) {
  return (
    <div className="flex h-[45.5px] items-center gap-2 border-b border-[#1F1F1F] px-[17px] text-[14px]">
      <PanelLeft className="size-[14px] text-[#A1A1A1]" />
      <span className="text-[#FAFAFA]">{title}</span>
      <span className="ml-auto flex items-center gap-1 text-[13px] text-[#A1A1A1]">
        <Check className="size-[13px]" /> Select
      </span>
      <SlidersHorizontal className="ml-4 size-[13px] text-[#A1A1A1]" />
    </div>
  );
}

function ListSearch() {
  return (
    <div className="flex h-[28px] items-center gap-2 rounded-[6px] bg-[#202020] px-[9px] text-[13px] text-[#8A8A8A]">
      <Search className="size-[13px]" />
      <span className="flex-1">Search</span>
      <span className="rounded-[4px] bg-[#2C2C2C] px-[5px] py-px font-z-mono text-[11px] text-[#A1A1A1]">⌘K</span>
    </div>
  );
}

function TabRow({ label, icon: I, color, rest }: { label: string; icon: Icon; color: string; rest: Icon[] }) {
  return (
    <div className="flex gap-[7px]">
      <span className="flex h-[28px] flex-1 items-center justify-center gap-[6px] rounded-[6px] text-[13px] font-medium text-white" style={{ background: color }}>
        <I className="size-[13px]" style={{ fill: "currentColor" }} /> {label}
      </span>
      {rest.map((R, i) => (
        <span key={i} className="grid size-[28px] place-items-center rounded-[6px] bg-[#2C2C2C] text-[#A1A1A1]">
          <R className="size-[13px]" style={{ fill: "currentColor" }} />
        </span>
      ))}
    </div>
  );
}

// ----------------------------------------------------------------- hero app window

function SideItem({ icon: I, label, count, active }: { icon: Icon; label: string; count?: number; active?: boolean }) {
  return (
    <div className={cn("flex h-[28px] items-center gap-[8px] rounded-[6px] px-[8px] text-[13.5px]", active ? "bg-[#1F1F1F] text-[#FAFAFA]" : "text-[#D4D4D4]")}>
      <I className="size-[14px] text-[#A1A1A1]" />
      <span className="flex-1">{label}</span>
      {count !== undefined ? <span className="text-[13px] text-[#8A8A8A]">{count}</span> : null}
    </div>
  );
}

function FoundChip({ color, icon: I, name, size }: { color: string; icon: Icon; name: string; size: string }) {
  return (
    <span className="inline-flex h-[24px] items-center gap-[6px] rounded-[6px] bg-[#262626] px-[8px] text-[13px] text-[#FAFAFA]">
      <I className="size-[12px]" style={{ color }} strokeWidth={2.4} />
      {name}
      <span className="text-[#8A8A8A]">{size}</span>
    </span>
  );
}

function SmallButton({ icon: I, children }: { icon: Icon; children: ReactNode }) {
  return (
    <span className="inline-flex h-[24px] items-center gap-[6px] rounded-[6px] bg-[#2A2A2A] px-[8px] text-[13px] text-[#FAFAFA]">
      <I className="size-[13px] text-[#A1A1A1]" />
      {children}
    </span>
  );
}

function Reactions() {
  return (
    <span className="flex h-[24px] items-center gap-[6px] rounded-full border border-dashed border-[#3A3A3A] px-[8px] text-[#A1A1A1]">
      <Smile className="size-[13px]" />
      <Plus className="size-[12px]" />
    </span>
  );
}

function Source({
  mark,
  title,
  to,
  date,
  children,
  extra,
  last,
}: {
  mark: ReactNode;
  title: string;
  to: string;
  date: string;
  children?: ReactNode;
  extra?: ReactNode;
  last?: boolean;
}) {
  return (
    <div className={cn("px-[18px] pt-[20px] pb-[18px]", !last && "border-b border-[#232323]")}>
      <div className="flex gap-[12px]">
        {mark}
        <div className="min-w-0 flex-1">
          <div className="flex justify-between text-[13px] leading-[22px]">
            <span className="text-[#FAFAFA]">{title}</span>
            <span className="text-[#8A8A8A]">{date}</span>
          </div>
          <div className="text-[13px] leading-[22px] text-[#8A8A8A]">{to}</div>
        </div>
      </div>
      {children ? <div className="mt-[18px] text-[13px] leading-[21px] text-[#E5E5E5]">{children}</div> : null}
      {extra}
      {children ? (
        <div className="mt-[18px] flex items-center gap-[10px]">
          <SmallButton icon={Copy}>Copy</SmallButton>
          <SmallButton icon={Forward}>Open page</SmallButton>
          <span className="flex-1" />
          <Reactions />
        </div>
      ) : null}
    </div>
  );
}

/** The full-width product shot under the hero. */
export function AppWindow() {
  return (
    <Mock className="relative">
      {/* hairlines across the page, 8px in from each edge */}
      <div className="absolute inset-x-2 top-0 h-px bg-[#313135]" />
      <div className="absolute inset-x-2 bottom-0 h-px bg-[#313135]" />
      <div className="mx-auto h-[913px] max-w-[1280px] border-x border-[#313135] bg-[#141414] px-px py-px">
        <div className="flex h-full gap-[4px] pt-[5px] pr-[3px] pb-[3px]">
          {/* sidebar */}
          <aside className="hidden w-[248px] shrink-0 flex-col px-[14px] pt-[22px] pb-[18px] lg:flex">
            <div className="flex items-center gap-[6px]">
              <span className="relative grid size-[22px] place-items-center rounded-[6px] border border-[#1A66E0] bg-[#1C1C1C] text-[12px] font-medium">
                Y
                <span className="absolute -right-1 -bottom-1 grid size-[11px] place-items-center rounded-full bg-[#1A66E0]">
                  <Check className="size-[7px] text-white" strokeWidth={4} />
                </span>
              </span>
              <span className="grid size-[22px] place-items-center rounded-[6px] bg-[#262626] text-[12px] font-medium">L</span>
              <span className="grid size-[22px] place-items-center rounded-[6px] bg-[#262626] text-[#A1A1A1]">
                <Plus className="size-[12px]" />
              </span>
              <MoreHorizontal className="ml-auto size-[15px] text-[#A1A1A1]" />
            </div>
            <div className="mt-[16px] text-[13px] leading-[22px] text-[#FAFAFA]">Outreach Lists</div>
            <div className="text-[13px] leading-[22px] text-[#8A8A8A]">you@local.workspace</div>
            <div className="mt-[12px] flex h-[28px] items-center justify-center gap-[6px] rounded-[6px] bg-[#2A2A2A] text-[13px] text-[#FAFAFA]">
              <Pencil className="size-[13px]" /> New scrape
            </div>
            <div className="mt-[28px] px-[8px] text-[13px] text-[#8A8A8A]">Core</div>
            <div className="mt-[10px] flex flex-col gap-[11px]">
              <SideItem icon={Inbox} label="Companies" count={312} active />
              <SideItem icon={Star} label="Starred" />
              <SideItem icon={Pencil} label="Drafts" count={13} />
              <SideItem icon={Send} label="Exports" />
            </div>
            <div className="mt-[30px] flex items-center gap-1 px-[8px] text-[13px] text-[#8A8A8A]">
              Management <ChevronDown className="size-[12px]" />
            </div>
            <div className="mt-[10px] flex flex-col gap-[11px]">
              <SideItem icon={Archive} label="Archive" />
              <SideItem icon={Ban} label="Failed" count={24} />
              <SideItem icon={Trash} label="Removed" />
            </div>
            <div className="mt-auto flex flex-col gap-[11px]">
              <SideItem icon={Settings} label="Settings" />
              <SideItem icon={MessageSquare} label="Support" />
            </div>
          </aside>

          {/* company list */}
          <section className="flex w-full shrink-0 flex-col overflow-hidden rounded-[10px] border border-[#202020] bg-[#1A1A1A] md:w-[337px]">
            <ListHeader />
            <div className="flex flex-col gap-[14px] px-[17px] pt-[18px]">
              <ListSearch />
              <TabRow label="With email" icon={Zap} color="#1A66E0" rest={[TriangleAlert, User, Bell, Tag]} />
            </div>
            <div className="px-[17px] pt-[24px] pb-[6px] text-[13px] text-[#8A8A8A]">Starred [3]</div>
            <div className="flex flex-col px-[7px]">
              <ListRow r={STARRED[0]} />
              <ListRow r={STARRED[1]} selected />
              <ListRow r={STARRED[2]} />
            </div>
            <div className="px-[17px] pt-[16px] pb-[6px] text-[13px] text-[#8A8A8A]">All [309]</div>
            <div className="flex flex-col px-[7px]">
              {ALL.map((r) => (
                <ListRow key={r.name} r={r} />
              ))}
            </div>
          </section>

          {/* company detail */}
          <section className="hidden min-w-0 flex-1 flex-col overflow-hidden rounded-[10px] border border-[#202020] bg-[#1A1A1A] md:flex">
            <div className="flex h-[45.5px] shrink-0 items-center gap-[12px] border-b border-[#1F1F1F] px-[18px] text-[#A1A1A1]">
              <X className="size-[14px]" />
              <span className="h-[14px] w-px bg-[#2A2A2A]" />
              <ChevronLeft className="size-[14px]" />
              <ChevronRight className="-ml-1 size-[14px]" />
              <span className="flex-1" />
              <span className="grid size-[26px] place-items-center rounded-[6px] bg-[#2A2A2A]">
                <Pin className="size-[13px] text-[#F5A524]" style={{ fill: "#F5A524" }} />
              </span>
              <span className="flex h-[26px] items-center gap-[6px] rounded-[6px] bg-[#2A2A2A] px-[9px] text-[13px] text-[#FAFAFA]">
                <Reply className="size-[13px] text-[#A1A1A1]" /> Copy all
              </span>
              {[Star, Archive, MoreHorizontal].map((I, i) => (
                <span key={i} className="grid size-[26px] place-items-center rounded-[6px] bg-[#2A2A2A]">
                  <I className="size-[13px]" style={i === 0 ? { fill: "currentColor" } : undefined} />
                </span>
              ))}
              <span className="grid size-[26px] place-items-center rounded-[6px] bg-[#3A1616] text-[#F87171]">
                <Trash className="size-[13px]" />
              </span>
            </div>

            <div className="px-[18px] pt-[18px]">
              <div className="text-[15px] leading-[24px] text-[#FAFAFA]">
                Northwind · Developer tools for data teams <span className="text-[#8A8A8A]">[3]</span>
              </div>
              <div className="mt-[2px] flex items-center gap-[6px] text-[13px] text-[#8A8A8A]">
                <Calendar className="size-[12px]" /> Summer 2025 · San Francisco
              </div>
              <div className="mt-[16px] flex items-center gap-[8px]">
                <span className="flex">
                  <span className="grid size-[24px] place-items-center rounded-l-[6px] bg-[#16A34A]">
                    <User className="size-[13px] text-white" style={{ fill: "white" }} />
                  </span>
                  <span className="grid size-[24px] place-items-center rounded-r-[6px] bg-[#8B5CF6]">
                    <Bell className="size-[13px] text-white" style={{ fill: "white" }} />
                  </span>
                </span>
                <ChevronDown className="size-[13px] text-[#8A8A8A]" />
                <span className="mx-[6px] h-[18px] w-px bg-[#2A2A2A]" />
                {[
                  ["MA", "Maya", "#F5A524"],
                  ["LE", "Leo", "#A1A1A1"],
                  ["PR", "Priya", "#C084FC"],
                ].map(([i, n, c]) => (
                  <span key={n} className="flex h-[24px] items-center gap-[6px] rounded-full bg-[#202020] pr-[9px] pl-[3px] text-[13px] text-[#FAFAFA]">
                    <Person initials={i} bg={c} size={18} />
                    {n}
                  </span>
                ))}
              </div>

              <div className="mt-[18px] rounded-[10px] border border-[#6D4FD8] bg-[#232325] px-[14px] py-[12px]">
                <div className="flex items-center gap-1 text-[12px] text-[#A1A1A1]">
                  Summary <ChevronDown className="size-[12px]" />
                </div>
                <p className="m-0 mt-[8px] text-[13px] leading-[21px] text-[#FAFAFA]">
                  Developer tools for data teams. Three addresses found across the homepage, the contact page and the team page. The
                  founders’ address is kept as the best match.
                </p>
              </div>

              <div className="mt-[22px] flex items-center gap-1 text-[13px] text-[#FAFAFA]">
                Emails found <span className="text-[#8A8A8A]">[3]</span> <ChevronDown className="size-[12px] text-[#8A8A8A]" />
              </div>
              <div className="mt-[12px] flex flex-wrap gap-[10px]">
                <FoundChip icon={Mail} color="#F87171" name="founders@northwind" size="home" />
                <FoundChip icon={FileText} color="#3B82F6" name="hello@northwind" size="contact" />
                <FoundChip icon={ImageIcon} color="#A855F7" name="press@northwind" size="about" />
                <FoundChip icon={Mail} color="#EC4899" name="team@northwind" size="team" />
              </div>
            </div>

            <div className="mt-[14px] border-t border-[#232323]">
              <Source mark={<Person initials="H" bg="#F5A524" />} title="northwind.example" to="Homepage · footer" date="March 25, 10:15 AM">
                Found founders@northwind.example in the page footer, next to the company address. Kept as the best match because it
                reaches the founders directly.
              </Source>
              <Source
                mark={<Person initials="C" bg="#A78BFA" />}
                title="northwind.example/contact"
                to="Contact page"
                date="March 25, 2:30 PM"
              >
                Found hello@northwind.example next to the contact form, and a phone number that was left out of the export. The page
                also links to a careers page that was checked next.
                <br />
                <br />
                Both addresses are in the CSV, with the page they came from.
              </Source>
              <Source mark={<Person initials="T" bg="#71717A" fg="#FAFAFA" />} title="northwind.example/team" to="Team page" date="March 25, 3:45 PM" last />
            </div>
          </section>
        </div>
      </div>
    </Mock>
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
          <PixelMark size={28} />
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

// ----------------------------------------------------------------- logo

/** Pixel-art mark: an "@" drawn on a 7×7 grid. */
export function PixelMark({ size = 22, className }: { size?: number; className?: string }) {
  const rows = ["0111110", "1000001", "1011101", "1010101", "1011111", "1000000", "0111110"];
  return (
    <svg width={size} height={size} viewBox="0 0 7 7" shapeRendering="crispEdges" aria-hidden className={className}>
      {rows.flatMap((r, y) => [...r].map((c, x) => (c === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="currentColor" /> : null)))}
    </svg>
  );
}

