import type { Metadata } from "next";

import { Dashboard } from "../dashboard";
import { PREVIEW } from "../preview-data";

/* The real dashboard with a finished sample run, always dark. The landing page
   shows this route in its product frame. */

export const metadata: Metadata = {
  title: "Dashboard preview",
  robots: { index: false, follow: false },
};

export default function DashboardPreviewPage() {
  return <Dashboard preview={PREVIEW} />;
}
