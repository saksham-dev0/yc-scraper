"use client";

import { useState, type ReactNode } from "react";
import { Archive, Bell, Forward, Inbox, Pencil, Plus, Reply, Search, Send, Star, Trash, Triangle, User, Zap, Loader } from "lucide-react";

import {
  AISummary,
  Alert,
  AttachmentChip,
  Avatar,
  AvatarGroup,
  Badge,
  Breadcrumb,
  Button,
  CTABand,
  Card,
  CardLabel,
  CategoryTabs,
  Checkbox,
  CommandDialog,
  CommandPalette,
  Composer,
  CountBadge,
  Dialog,
  DialogPanel,
  DropdownMenu,
  EmailRow,
  EmptyState,
  Eyebrow,
  FeatureCard,
  Field,
  Footer,
  Hero,
  IconButton,
  Input,
  OptionChip,
  Pagination,
  Pill,
  ProgressBar,
  Radio,
  RadioGroup,
  RecipientChip,
  SearchInput,
  Select,
  SegmentedControl,
  SidebarItem,
  SidebarNav,
  Skeleton,
  Slider,
  Spinner,
  Switch,
  Table,
  Td,
  Textarea,
  Th,
  Toast,
  ToastProvider,
  Tooltip,
  TopNav,
  Tr,
  TwoToneHeading,
  UnderlineTabs,
  ZeroRoot,
  useToast,
  type CommandItem,
} from "@/components/zero";

/* Reproduces app/design-system/zero-design-system/reference.html with the real components,
   section for section, so the two can be compared side by side. Static previews (the dialog
   frame, the open menu, the tooltip, the toast) also have live versions next to them. */

export function Showcase() {
  return (
    <ZeroRoot className="zero-page w-full">
      <ToastProvider>
        <Page />
      </ToastProvider>
    </ZeroRoot>
  );
}

// ----------------------------------------------------------------- data

const NEUTRALS = [
  ["bg.base", "--bg-base", "#0A0A0A"],
  ["bg.surface", "--bg-surface", "#141414"],
  ["bg.raised", "--bg-raised", "#1C1C1C"],
  ["border", "--border", "#262626"],
  ["border.strong", "--border-strong", "#333333"],
  ["text.tertiary", "--text-tertiary", "#8A8A8A"],
  ["text.secondary", "--text-secondary", "#A1A1A1"],
  ["text.primary", "--text-primary", "#FAFAFA"],
] as const;

const ACCENTS = [
  ["accent.blue", "--accent-blue", "Primary action", "#1A66E0"],
  ["accent.violet", "--accent-violet", "AI", "#8B5CF6"],
  ["status.warning", "--warning", "Pinned", "#F5A524"],
  ["status.success", "--success", "Personal", "#22C55E"],
  ["status.danger", "--danger", "Delete", "#EF4444"],
] as const;

const TYPE: [string, ReactNode][] = [
  [
    "display · 64/1.05 · 500 · −3%",
    <TwoToneHeading key="d" as="h3" size="display" first="Speed is everything" second="Reply in seconds" />,
  ],
  ["h2 · 40/1.1 · 500 · −2.5%", <p key="h2" className="m-0 text-z-h2">Ask away</p>],
  ["h3 · 22/1.3 · 500", <p key="h3" className="m-0 text-z-h3">Lightning-fast interface</p>],
  [
    "body · 15/1.5 · 400",
    <p key="b" className="m-0 text-z-body text-z-fg-secondary">
      Email at the speed of thought. Navigate your entire inbox using just your keyboard.
    </p>,
  ],
  ["ui · 13/1.4 · 500", <p key="ui" className="m-0 text-z-ui font-medium">Inbox · Drafts · Sent · Archive</p>],
  ["caption · 12/1.4 · 400", <p key="c" className="m-0 text-z-caption text-z-fg-tertiary">March 25, 10:15 AM · To: Alex, Sarah</p>],
  ["mono · 12/1.4 · Geist Mono", <p key="m" className="m-0 font-z-mono text-z-caption text-z-fg-secondary">⌘K  ⌘Z  esc  ↑ ↓</p>],
];

const SPACING = [
  ["space.1", 4],
  ["space.2", 8],
  ["space.3", 12],
  ["space.4", 16],
  ["space.6", 24],
  ["space.10", 40],
  ["space.24", 96],
] as const;

const PALETTE_ITEMS: CommandItem[] = [
  { id: "stripe", title: "Stripe", subtitle: "Payment confirmation #1234", avatar: { tone: "blue" } },
  { id: "dudu", title: "Dudu", count: 9, subtitle: "New design review", avatar: { tone: "success" } },
  { id: "netflix", title: "Netflix", subtitle: "New shows added to your list", avatar: { tone: "danger" } },
];

// ----------------------------------------------------------------- page

function Section({ id, eyebrow, title, intro, children }: { id?: string; eyebrow: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6 pt-24">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className={intro ? "m-0 mb-2 text-z-h2" : "m-0 mb-10 text-z-h2"}>{title}</h2>
      {intro ? <p className="m-0 mb-10 max-w-[640px] text-z-fg-secondary">{intro}</p> : null}
      {children}
    </section>
  );
}

function SubHeading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <h3 className="mt-[72px] mb-2 text-z-h3">{title}</h3>
      <p className="m-0 mb-6 text-z-fg-secondary">{children}</p>
    </>
  );
}

const grid = (min: number) => ({ gridTemplateColumns: `repeat(auto-fit, minmax(min(${min}px, 100%), 1fr))` });

function Page() {
  return (
    <>
      <div className="flex justify-center px-6 pt-5">
        <TopNav
          logo={
            <>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
                <rect x="4" y="4" width="16" height="16" rx="3" />
                <path d="M8 16 16 8M8 8h3M13 16h3" />
              </svg>
              Zero DS
            </>
          }
          links={[
            { label: "Tokens", href: "#tokens" },
            { label: "Type", href: "#type" },
            { label: "Components", href: "#components" },
          ]}
          badge={{ label: "v1.0", href: "#components", icon: <Star aria-hidden strokeWidth={2} /> }}
          cta={{ label: "Get Started", href: "#components" }}
        />
      </div>

      <div className="mx-auto box-border max-w-[1200px] px-8 pb-[120px]">
        <Hero
          eyebrow="Design system · derived from the Zero email interface"
          title="Quiet surfaces."
          subtitle="Fast decisions."
          badge={
            <Pill>
              Built on <span className="text-z-fg">Geist</span> · 8 neutrals · 5 accents
            </Pill>
          }
        >
          A near-black, monochrome system with hairline borders, tight radii and a few saturated accents reserved for status and AI.
        </Hero>

        {/* ------------------------------ 01 Color ------------------------------ */}
        <section id="tokens" className="scroll-mt-6 pt-[88px]">
          <Eyebrow>01 — Color</Eyebrow>
          <h2 className="m-0 mb-2 text-z-h2">Neutrals carry the UI</h2>
          <p className="m-0 mb-10 max-w-[640px] text-z-fg-secondary">
            Surfaces step up in lightness by small amounts; borders do the separating. Text uses three levels.
          </p>
          <div className="grid gap-4" style={grid(110)}>
            {NEUTRALS.map(([name, v, hex]) => (
              <Swatch key={name} name={name} bg={`var(${v})`} value={<span className="font-z-mono">{hex}</span>} />
            ))}
          </div>
          <h3 className="mt-14 mb-2 text-z-h3">Accents &amp; status</h3>
          <p className="m-0 mb-6 text-z-fg-secondary">Used sparingly: primary actions, AI, labels and alerts. Never as large fills.</p>
          <div className="grid gap-5" style={grid(160)}>
            {ACCENTS.map(([name, v, use, hex]) => (
              <Swatch key={name} name={name} bg={`var(${v})`} value={<>{use} · <span className="font-z-mono">{hex}</span></>} />
            ))}
            <Swatch name="gradient.dusk" bg="var(--gradient-dusk)" value="Hero band only" />
          </div>
        </section>

        {/* ------------------------------ 02 Type ------------------------------ */}
        <Section id="type" eyebrow="02 — Typography" title="Geist, tight tracking, two-tone headlines">
          <div className="flex flex-col border-t border-z-line">
            {TYPE.map(([spec, sample]) => (
              <div key={spec} className="grid items-baseline gap-6 border-b border-z-line py-5 sm:grid-cols-[200px_minmax(0,1fr)]">
                <p className="m-0 font-z-mono text-z-caption text-z-fg-tertiary">{spec}</p>
                <div className="min-w-0">{sample}</div>
              </div>
            ))}
          </div>
        </Section>

        {/* ------------------------------ 03 Shape ------------------------------ */}
        <Section eyebrow="03 — Shape & space" title="Spacing, radii, elevation">
          <div className="grid gap-5" style={grid(320)}>
            <Card>
              <CardLabel>Spacing · 4px base</CardLabel>
              <div className="flex flex-col gap-2.5">
                {SPACING.map(([name, px]) => (
                  <div key={name} className="flex items-center gap-3.5">
                    <span className="w-16 font-z-mono text-z-caption text-z-fg-tertiary">{name}</span>
                    <div className="h-3 rounded-[2px] bg-z-blue" style={{ width: px }} />
                    <span className="font-z-mono text-z-caption text-z-fg-secondary">{px === 96 ? "96 · sections" : px}</span>
                  </div>
                ))}
              </div>
            </Card>
            <Card>
              <CardLabel>Radius</CardLabel>
              <div className="grid grid-cols-3 gap-3.5">
                {[
                  ["sm · 4", "rounded-z-sm"],
                  ["md · 8", "rounded-z-md"],
                  ["lg · 12", "rounded-z-lg"],
                  ["xl · 16", "rounded-z-xl"],
                  ["full", "rounded-full"],
                ].map(([label, r]) => (
                  <div key={label}>
                    <div className={`h-16 border border-z-line-strong bg-z-raised ${r}`} />
                    <p className="m-0 mt-2 font-z-mono text-z-caption text-z-fg-tertiary">{label}</p>
                  </div>
                ))}
              </div>
            </Card>
            <Card>
              <CardLabel>Elevation</CardLabel>
              <div className="flex flex-col gap-3.5 text-z-ui">
                <div className="rounded-[10px] border border-z-line bg-z-surface p-3.5">e0 · border only</div>
                <div className="rounded-[10px] border border-z-line-strong bg-z-raised p-3.5">e1 · raised + strong border</div>
                <div className="rounded-[10px] border border-z-line-strong bg-z-raised p-3.5 shadow-[var(--shadow-e2),0_0_0_1px_rgba(255,255,255,.03)]">
                  e2 · popover / palette
                </div>
                <div className="rounded-[10px] border border-z-violet bg-z-raised p-3.5 shadow-z-focus">focus · violet ring</div>
              </div>
            </Card>
          </div>
        </Section>

        {/* ------------------------------ 04 Components ------------------------------ */}
        <Section id="components" eyebrow="04 — Components" title="Built from the tokens">
          <div className="grid gap-5" style={grid(340)}>
            <ButtonsCard />
            <InputsCard />
            <BadgesCard />
            <TabsSidebarCard />
            <EmailRowCard />
            <AISummaryCard />
          </div>

          <div className="mt-5 grid gap-5" style={grid(420)}>
            <Card>
              <CardLabel>Composer</CardLabel>
              <ComposerDemo />
            </Card>
            <PaletteCard />
          </div>

          <div className="mt-5 grid gap-5" style={grid(280)}>
            <FeatureCard icon={<Zap className="text-z-blue" strokeWidth={1.5} aria-hidden />} title="Lightning-Fast Interface">
              Feature card · media 160h, radius xl, title 17/500, body 13 secondary.
            </FeatureCard>
            <FeatureCard icon={<Loader className="text-z-violet" strokeWidth={1.5} aria-hidden />} title="AI-Powered Summaries">
              Violet is reserved for anything the AI produced.
            </FeatureCard>
            <FeatureCard icon={<Search className="text-z-fg" strokeWidth={1.5} aria-hidden />} title="Smart Search">
              Neutral icon on neutral surface for utility features.
            </FeatureCard>
          </div>

          <SubHeading title="Overlays & forms">
            Dialogs sit on a 60% black scrim at elevation e2. Forms stack label, control and helper text with an 8px rhythm.
          </SubHeading>
          <div className="grid gap-5" style={grid(460)}>
            <DialogCard />
            <FormCard />
          </div>

          <SubHeading title="Controls, menus & feedback">
            States shown left to right: off, on, disabled. Feedback colors follow the status tokens.
          </SubHeading>
          <div className="grid gap-5" style={grid(340)}>
            <SelectionCard />
            <MenuTooltipCard />
            <AlertsCard />
            <NavCard />
            <LoadingCard />
            <Card className="items-center justify-center text-center">
              <CardLabel className="self-start">Empty state</CardLabel>
              <EmptyState
                icon={<Inbox strokeWidth={1.8} aria-hidden />}
                title="Inbox zero"
                action={
                  <Button size="md" className="text-z-caption">
                    View archive
                  </Button>
                }
              >
                Nothing left to triage. New mail lands here.
              </EmptyState>
            </Card>
          </div>

          <Card className="mt-5">
            <CardLabel>Data table</CardLabel>
            <Table aria-label="Inbox rules">
              <thead>
                <tr>
                  <Th>Sender</Th>
                  <Th>Rule</Th>
                  <Th>Status</Th>
                  <Th numeric>Matched</Th>
                </tr>
              </thead>
              <tbody>
                <Tr>
                  <Td>stripe.com</Td>
                  <Td muted>Label as Receipts</Td>
                  <Td>
                    <Badge tone="success">Active</Badge>
                  </Td>
                  <Td numeric>1,284</Td>
                </Tr>
                <Tr selected>
                  <Td>linkedin.com</Td>
                  <Td muted>Archive immediately</Td>
                  <Td>
                    <Badge tone="warning">Paused</Badge>
                  </Td>
                  <Td numeric>312</Td>
                </Tr>
                <Tr>
                  <Td>github.com</Td>
                  <Td muted>Label as Dev</Td>
                  <Td>
                    <Badge>Draft</Badge>
                  </Td>
                  <Td numeric>0</Td>
                </Tr>
              </tbody>
            </Table>
          </Card>

          <CTABand className="mt-[72px]" eyebrow="CTA band · gradient.dusk" title={<>Experience the future<br />of email today</>} action={{ label: "Get Started", href: "#components" }}>
            Process your inbox in a fraction of the time.
          </CTABand>

          <Footer
            className="mt-5"
            label="Footer"
            socials={[
              { label: "X", href: "#components", glyph: "X" },
              { label: "LinkedIn", href: "#components", glyph: <span className="text-z-kbd">in</span> },
            ]}
            note="© 2026 All rights reserved"
            columns={[
              { title: "Resources", links: [{ label: "SOC2", href: "#components" }, { label: "Privacy Policy", href: "#components" }] },
              { title: "Product", links: [{ label: "Chat", href: "#components" }, { label: "Shortcuts", href: "#components" }] },
              { title: "Company", links: [{ label: "About", href: "#components" }, { label: "GitHub", href: "#components" }] },
            ]}
          />
        </Section>
      </div>
    </>
  );
}

function Swatch({ name, bg, value }: { name: string; bg: string; value: ReactNode }) {
  return (
    <div>
      <div className="h-[88px] rounded-[10px] border border-z-line" style={{ background: bg }} />
      <p className="m-0 mt-2.5 mb-0.5 text-z-ui font-medium">{name}</p>
      <p className="m-0 text-z-caption text-z-fg-tertiary">{value}</p>
    </div>
  );
}

// ----------------------------------------------------------------- cards

function ButtonsCard() {
  const toast = useToast();
  return (
    <Card>
      <CardLabel>Buttons</CardLabel>
      <div className="flex flex-wrap items-center gap-2.5">
        <Button variant="primary">Get Started</Button>
        <Button variant="accent" icon={<Plus aria-hidden strokeWidth={2} />}>
          New email
        </Button>
        <Button variant="secondary">Reply all</Button>
        <Button variant="ghost" className="px-3">
          Cancel
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <Button size="sm" icon={<Reply aria-hidden strokeWidth={2} />}>
          Reply
        </Button>
        <Button size="sm" icon={<Forward aria-hidden strokeWidth={2} />}>
          Forward
        </Button>
        <IconButton label="Archive" onClick={() => toast({ message: "Conversation archived" })}>
          <Archive aria-hidden strokeWidth={2} />
        </IconButton>
        <IconButton label="Delete" variant="destructive">
          <Trash aria-hidden strokeWidth={2} />
        </IconButton>
      </div>
    </Card>
  );
}

function InputsCard() {
  return (
    <Card>
      <CardLabel>Inputs</CardLabel>
      <SearchInput focusShortcut={false} />
      <Field label="Subject">
        {/* Shown in its focus state, as in the reference. */}
        <Input defaultValue="Re: Code review feedback" className="border-z-violet bg-z-surface shadow-z-focus" />
      </Field>
      <div className="flex flex-wrap items-center gap-2 text-z-ui text-z-fg-tertiary">
        To:
        <RecipientChip name="Adam" tone="warning" />
        <RecipientChip name="Ryan" tone="violet" />
      </div>
    </Card>
  );
}

function BadgesCard() {
  const [length, setLength] = useState(false);
  return (
    <Card>
      <CardLabel>Badges, labels &amp; chips</CardLabel>
      <div className="flex flex-wrap gap-2">
        <Badge tone="blue">Primary</Badge>
        <Badge tone="success">Personal</Badge>
        <Badge tone="warning">Pinned</Badge>
        <Badge tone="violet">AI</Badge>
        <Badge tone="danger">Urgent</Badge>
        <CountBadge>281</CountBadge>
      </div>
      <div className="flex flex-wrap gap-2">
        <OptionChip dot="var(--text-secondary)">Neutral</OptionChip>
        <OptionChip selected={length} onClick={() => setLength((v) => !v)}>
          ≡ Medium-length
        </OptionChip>
        <Pill className="h-7 px-2.5 py-0 text-z-caption">
          Backed by
          <span className="inline-flex size-3.5 items-center justify-center rounded-[3px] bg-z-warning text-[10px] font-semibold text-z-inverse-fg">Y</span>
          <span className="text-z-fg">Combinator</span>
        </Pill>
      </div>
      <div className="flex flex-wrap gap-2">
        <AttachmentChip name="cmd.center.fig" size="21 MB" />
        <AttachmentChip name="requirements.pdf" size="1.5 MB" />
      </div>
    </Card>
  );
}

function TabsSidebarCard() {
  const [active, setActive] = useState("inbox");
  const items = [
    { id: "inbox", label: "Inbox", icon: <Inbox aria-hidden strokeWidth={2} />, count: 281 },
    { id: "favorites", label: "Favorites", icon: <Star aria-hidden strokeWidth={2} /> },
    { id: "drafts", label: "Drafts", icon: <Pencil aria-hidden strokeWidth={2} />, count: 13 },
    { id: "sent", label: "Sent", icon: <Send aria-hidden strokeWidth={2} /> },
  ];
  return (
    <Card>
      <CardLabel>Category tabs &amp; sidebar</CardLabel>
      <CategoryTabs
        label="Inbox categories"
        items={[
          { value: "primary", label: "Primary", icon: <Star aria-hidden strokeWidth={2} /> },
          { value: "important", label: "Important", icon: <Triangle aria-hidden strokeWidth={2} /> },
          { value: "personal", label: "Personal", icon: <User aria-hidden strokeWidth={2} /> },
          { value: "updates", label: "Updates", icon: <Bell aria-hidden strokeWidth={2} /> },
        ]}
      />
      <SidebarNav label="Mailbox">
        {items.map((it) => (
          <SidebarItem
            key={it.id}
            href="#components"
            icon={it.icon}
            count={it.count}
            active={active === it.id}
            onClick={(e) => {
              e.preventDefault();
              setActive(it.id);
            }}
          >
            {it.label}
          </SidebarItem>
        ))}
      </SidebarNav>
    </Card>
  );
}

function EmailRowCard() {
  const [selected, setSelected] = useState("ali");
  return (
    <Card className="p-3">
      <CardLabel className="px-3 pt-3">Email row</CardLabel>
      <div className="flex flex-col">
        <EmailRow
          name="Ali from Baked"
          count={8}
          date="Mar 29"
          preview="New design review"
          avatar={{ initials: "AB", tone: "warning" }}
          unread
          selected={selected === "ali"}
          onClick={() => setSelected("ali")}
        />
        <EmailRow
          name="Stripe"
          date="Mar 29"
          preview="Payment confirmation #1234"
          badge={<Badge tone="warning" size="sm">Pinned</Badge>}
          selected={selected === "stripe"}
          onClick={() => setSelected("stripe")}
        />
        <EmailRow
          name="Figma"
          count={5}
          date="Mar 26"
          preview="Comments on “Landing Page v2”"
          avatar={{ tone: "violet" }}
          selected={selected === "figma"}
          onClick={() => setSelected("figma")}
        />
      </div>
    </Card>
  );
}

function AISummaryCard() {
  return (
    <Card>
      <CardLabel>AI summary</CardLabel>
      <AISummary>
        Design review of new email client features. Team discussed command center improvements and category system. General positive
        feedback, with suggestions for quick actions placement.
      </AISummary>
      <div className="flex gap-3 pt-1">
        <Avatar name="Sarah" tone="success" size={28} />
        <div className="flex min-w-0 flex-col gap-1">
          <div className="text-z-ui font-medium">
            Sarah <span className="text-z-caption font-normal text-z-fg-tertiary">· March 25, 2:30 PM</span>
          </div>
          <p className="m-0 text-z-ui text-z-fg-secondary">The command center is definitely moving in the right direction.</p>
        </div>
      </div>
    </Card>
  );
}

function ComposerDemo() {
  const toast = useToast();
  return (
    <Composer
      subject="Re: Code review feedback"
      defaultBody={"Hey team,\n\nI took a look at the code review feedback. Really like the keyboard navigation — it makes everything much faster to access."}
      onSend={() => toast({ message: "Message sent", action: { label: "Undo", onClick: () => toast({ message: "Send undone" }) } })}
      hint={
        <>
          <span className="font-z-mono">⌘Z</span> return generation
        </>
      }
    />
  );
}

function PaletteCard() {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const items = PALETTE_ITEMS.map((it) => ({ ...it, onSelect: () => toast({ message: `Opened ${it.title}` }) }));
  return (
    <Card>
      <CardLabel>Command palette</CardLabel>
      <CommandPalette groups={[{ label: "Recently interacted", items }]} defaultActiveId="dudu" />
      <CommandDialog open={open} onOpenChange={setOpen} groups={[{ label: "Recently interacted", items }]} />
    </Card>
  );
}

function DialogCard() {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const panel = {
    icon: <Trash aria-hidden strokeWidth={2} />,
    intent: "danger" as const,
    title: "Delete 12 conversations?",
    description: "They move to Bin and are removed for good after 30 days. You can undo this right away.",
  };
  const body = <Checkbox className="text-z-fg-secondary">Don’t ask again</Checkbox>;
  return (
    <Card>
      <CardLabel>Dialog</CardLabel>
      <div className="relative flex justify-center overflow-hidden rounded-z-lg border border-z-line bg-z-base px-6 py-12">
        <div aria-hidden className="absolute inset-0 flex flex-col gap-2.5 p-5 opacity-50">
          {["40%", "70%", "55%", "65%"].map((w) => (
            <div key={w} className="h-3.5 rounded-z-sm bg-z-raised" style={{ width: w }} />
          ))}
        </div>
        <div aria-hidden className="absolute inset-0 bg-[var(--scrim)]" />
        <div className="relative w-full max-w-[400px]" aria-label="Dialog preview" role="group">
          <DialogPanel
            {...panel}
            onClose={() => {}}
            footer={
              <>
                <Button shortcut="esc" className="h-[34px]">
                  Cancel
                </Button>
                <Button variant="destructive" className="h-[34px]" onClick={() => setOpen(true)}>
                  Delete
                </Button>
              </>
            }
          >
            {body}
          </DialogPanel>
        </div>
      </div>
      <p className="m-0 text-z-caption text-z-fg-tertiary">
        Width 400 · radius 14 · header / body / footer on bg.surface · destructive action is the only red fill.
      </p>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        {...panel}
        footer={
          <>
            <Button shortcut="esc" className="h-[34px]" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="h-[34px]"
              onClick={() => {
                setOpen(false);
                toast({ message: "12 conversations deleted", action: { label: "Undo", onClick: () => toast({ message: "Restored 12 conversations" }) } });
              }}
            >
              Delete
            </Button>
          </>
        }
      >
        {body}
      </Dialog>
    </Card>
  );
}

function FormCard() {
  const toast = useToast();
  const [match, setMatch] = useState("@stripe");
  const invalid = !/^[\w.-]+\.[a-z]{2,}$/i.test(match.replace(/^.*@/, ""));
  return (
    <form
      aria-labelledby="frm-t"
      onSubmit={(e) => {
        e.preventDefault();
        if (!invalid) toast({ message: "Rule created and applied" });
      }}
      className="flex flex-col gap-[18px] rounded-z-dialog border border-z-line bg-z-surface p-6"
    >
      <CardLabel>Form</CardLabel>
      <div>
        <h4 id="frm-t" className="m-0 text-z-title">
          New inbox rule
        </h4>
        <p className="m-0 mt-1 text-z-ui text-z-fg-secondary">Sort incoming mail automatically.</p>
      </div>
      <div className="grid gap-3.5" style={grid(180)}>
        <Field label="Rule name">
          <Input defaultValue="Receipts" />
        </Field>
        <Field label="When">
          <Select defaultValue="sender">
            <option value="sender">Sender contains</option>
            <option value="subject">Subject contains</option>
          </Select>
        </Field>
      </div>
      <Field label="Matches" error={invalid ? "Enter a full address or domain, like stripe.com" : undefined}>
        <Input value={match} onChange={(e) => setMatch(e.target.value)} />
      </Field>
      <Field label="Note" optional>
        <Textarea defaultValue="Keep for tax season" />
      </Field>
      <RadioGroup legend="Then" defaultValue="label">
        <Radio value="label">Label as Receipts</Radio>
        <Radio value="archive">Archive immediately</Radio>
      </RadioGroup>
      <div className="flex items-center justify-between gap-3 rounded-[10px] border border-z-line p-3">
        <div>
          <div className="text-z-ui" id="apply-label">
            Apply to existing mail
          </div>
          <div className="text-z-caption text-z-fg-tertiary">Runs once on 1,284 messages</div>
        </div>
        <Switch defaultChecked aria-labelledby="apply-label" />
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="ghost">Cancel</Button>
        <Button variant="primary" type="submit">
          Create rule
        </Button>
      </div>
    </form>
  );
}

function SelectionCard() {
  return (
    <Card>
      <CardLabel>Checkbox · radio · switch · slider</CardLabel>
      <div className="flex flex-wrap items-center gap-[18px]">
        <Checkbox aria-label="Checkbox, off" />
        <Checkbox aria-label="Checkbox, on" defaultChecked />
        <Checkbox aria-label="Checkbox, indeterminate" indeterminate />
        <Checkbox aria-label="Checkbox, disabled" disabled />
        <span aria-hidden className="h-[18px] w-px bg-z-line" />
        <Radio name="demo-radio" value="off" aria-label="Radio, off" />
        <Radio name="demo-radio" value="on" aria-label="Radio, on" defaultChecked />
        <Radio name="demo-radio-disabled" value="x" aria-label="Radio, disabled" disabled />
      </div>
      <div className="flex items-center gap-3.5">
        <Switch label="Switch, off" />
        <Switch label="Switch, on" defaultChecked />
        <Switch label="Switch, disabled" disabled />
      </div>
      <Slider label="Summary length" defaultValue={60} />
      <SegmentedControl
        label="Tone"
        defaultValue="neutral"
        options={[
          { value: "formal", label: "Formal" },
          { value: "neutral", label: "Neutral" },
          { value: "casual", label: "Casual" },
        ]}
      />
    </Card>
  );
}

function MenuTooltipCard() {
  const toast = useToast();
  const say = (m: string) => () => toast({ message: m });
  return (
    <Card>
      <CardLabel>Dropdown menu · tooltip</CardLabel>
      <div className="flex min-h-[196px] flex-wrap items-start gap-4">
        <DropdownMenu
          label="More"
          defaultOpen
          items={[
            { label: "Mark as unread", shortcut: "U", onSelect: say("Marked as unread") },
            { label: "Snooze", shortcut: "H", onSelect: say("Snoozed until tomorrow") },
            { label: "Add label", shortcut: "L", onSelect: say("Label added") },
            "separator",
            { label: "Delete", shortcut: "#", destructive: true, onSelect: say("Conversation deleted") },
          ]}
        />
        <div className="flex flex-col items-center gap-1.5 pt-10">
          <Tooltip content="Archive" shortcut="E" open>
            <IconButton label="Archive" size="md" className="text-z-fg">
              <Archive aria-hidden strokeWidth={2} />
            </IconButton>
          </Tooltip>
        </div>
      </div>
    </Card>
  );
}

function AlertsCard() {
  const toast = useToast();
  return (
    <Card>
      <CardLabel>Alerts · toast</CardLabel>
      <Alert tone="info">Sync paused while you’re offline.</Alert>
      <Alert tone="success">Rule created and applied to 1,284 emails.</Alert>
      <Alert tone="warning">Storage is 92% full.</Alert>
      <Alert tone="danger">Couldn’t send. Check the recipient address.</Alert>
      <Toast action={{ label: "Undo", onClick: () => toast({ message: "Restored 12 conversations" }) }}>12 conversations deleted</Toast>
    </Card>
  );
}

function NavCard() {
  const [page, setPage] = useState(1);
  return (
    <Card>
      <CardLabel>Tabs · breadcrumb · pagination</CardLabel>
      <UnderlineTabs
        label="Settings"
        items={[
          { value: "general", label: "General" },
          { value: "shortcuts", label: "Shortcuts" },
          { value: "labels", label: "Labels" },
          { value: "billing", label: "Billing" },
        ]}
      />
      <Breadcrumb items={[{ label: "Settings", href: "#components" }, { label: "Labels", href: "#components" }, { label: "Receipts" }]} />
      <Pagination page={page} count={12} onPageChange={setPage} />
      <div className="flex items-center gap-2.5">
        <AvatarGroup
          people={[
            { name: "Adam", tone: "warning" },
            { name: "Ryan", tone: "violet" },
            { name: "Sarah", tone: "success" },
            { name: "Dana" },
            { name: "Eli" },
            { name: "Fay" },
            { name: "Gus" },
          ]}
        />
        <span className="text-z-caption text-z-fg-tertiary">Avatar group</span>
      </div>
    </Card>
  );
}

function LoadingCard() {
  return (
    <Card>
      <CardLabel>Progress · spinner · skeleton</CardLabel>
      <ProgressBar label="Importing mailbox" value={68} />
      <Spinner label="Generating reply…" />
      <div aria-hidden className="flex gap-3 rounded-[10px] border border-z-line p-3">
        <Skeleton className="size-8 shrink-0 rounded-full" />
        <div className="flex flex-1 flex-col gap-2 pt-1">
          <Skeleton strong className="h-2.5 w-[45%]" />
          <Skeleton className="h-2.5 w-[80%]" />
        </div>
      </div>
    </Card>
  );
}
