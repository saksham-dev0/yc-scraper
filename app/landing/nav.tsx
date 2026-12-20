"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sheet, Star } from "lucide-react";

import { DropdownMenu } from "@/components/zero";

import { PixelMark } from "./mocks";

/* Floating nav, measured from the reference: 864×61, #1E1E1E, radius 12, 24px from the top.
   The two menus are real dropdowns (Zero DropdownMenu) restyled as plain text triggers. */

const trigger =
  "h-auto gap-1 border-0 bg-transparent px-0 text-[15px] text-[#E5E5E5] hover:bg-transparent hover:text-white aria-expanded:bg-transparent aria-expanded:text-white";

export function LandingNav() {
  const router = useRouter();
  const go = (href: string) => () => {
    if (href.startsWith("#")) document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
    else router.push(href);
  };
  return (
    <div className="flex justify-center px-4 pt-[24px]">
      <nav
        aria-label="Main"
        className="flex h-[61px] w-full max-w-[864px] items-center rounded-[12px] border-t border-[#232324] bg-[#1E1E1E] pr-[24px] pl-[22px]"
      >
        <Link href="/" className="flex flex-col items-center text-white" aria-label="YC Scraper home">
          <PixelMark size={22} />
          <span className="mt-[2px] text-[10px] leading-none text-[#A1A1A1]">free</span>
        </Link>
        <div className="ml-[40px] hidden items-center gap-[36px] md:flex">
          <DropdownMenu
            label="Product"
            triggerClassName={trigger}
            items={[
              { label: "Dashboard", onSelect: go("/dashboard") },
              { label: "Features", onSelect: go("#features") },
              { label: "How it works", onSelect: go("#how") },
            ]}
          />
          <DropdownMenu
            label="Resources"
            triggerClassName={trigger}
            items={[
              { label: "Search", onSelect: go("#search") },
              { label: "Design system", onSelect: go("/design-system") },
            ]}
          />
          <Link href="#features" className="text-[15px] text-[#E5E5E5] hover:text-white">
            Features
          </Link>
          <Link href="#search" className="text-[15px] text-[#E5E5E5] hover:text-white">
            Search
          </Link>
        </div>
        <div className="ml-auto flex items-center gap-[16px]">
          <Link
            href="#how"
            className="hidden h-[32px] items-center gap-[8px] rounded-[8px] bg-black px-[10px] text-[15px] text-[#E5E5E5] hover:text-white sm:flex"
          >
            <Sheet className="size-[17px]" />
            Export
            <Star className="size-[13px] text-[#A1A1A1]" style={{ fill: "#A1A1A1" }} />
            CSV
          </Link>
          <Link
            href="/dashboard"
            className="flex h-[32px] items-center rounded-[8px] bg-white px-[16px] text-[15px] font-medium text-[#0A0A0A] hover:text-[#0A0A0A] hover:brightness-90"
          >
            Get Started
          </Link>
        </div>
      </nav>
    </div>
  );
}
