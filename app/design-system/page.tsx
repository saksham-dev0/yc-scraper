import type { Metadata } from "next";

import { Showcase } from "./showcase";

export const metadata: Metadata = {
  title: "Zero design system",
  description: "Every Zero design system component, built from the tokens. Compare with zero-design-system/reference.html.",
};

export default function DesignSystemPage() {
  return <Showcase />;
}
