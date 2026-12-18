import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import { imagesOptimizer } from "@vinext/cloudflare/images/images-optimizer";
import { veAutoPlugin } from "./ve/core/vite-plugin";

const root = fileURLToPath(new URL(".", import.meta.url));

/** Components whose elements the visual editor prepares automatically (see ve/core/vite-plugin.ts). */
const VE_EXCLUDE = [
  // The enquiry form sends to the CRM (app/api/demo → crm_outbox): its fields, wording and validation stay in code.
  "components/enquiry-form.tsx",
  "components/enquiry-scroll.tsx",
  // Animation mechanics stay in code (scroll reveals, counting numbers).
  "components/motion.tsx",
  "components/count-up.tsx",
  "components/attribution-capture.tsx",
  // Analytics and ad tracking tags (Google Tag Manager, GA4, Clarity, Meta Pixel).
  "components/tracking.tsx",
  // Landing page: lead buttons scroll to the enquiry form instead of opening the pop-up.
  "components/landing-flagship/scroll-to-enquiry.tsx",
  // Both landing pages: "Download syllabus" asks for the enquiry form first.
  "components/syllabus-gate.tsx",
  // The header's Programs menu: the course list comes from code (components/site-nav.ts programNavigation).
  "components/programs-menu.tsx",
  // The enquiry form sends to the CRM: its fields, wording and validation stay in code.
  "components/contact/contact-form.tsx",
];

/** Parts every page shows: edited once, in the editor's "Header and footer" document (ve/site.ts SHARED). */
const VE_SHARED = ["components/site-header-content.tsx", "components/site-footer.tsx", "components/mobile-menu.tsx", "components/site-contact-actions.tsx"];

export default defineConfig({
  // Part of the visitor page cache key (ve/core/page-cache.ts): a new deploy never serves an older build's pages.
  define: { __VE_BUILD__: JSON.stringify(Date.now().toString(36)) },
  plugins: [
    veAutoPlugin({
      root,
      include: (file) =>
        (file.startsWith("components/") || (file.startsWith("app/") && file.endsWith("page.tsx"))) &&
        !file.startsWith("app/edit/") &&
        !VE_EXCLUDE.includes(file),
      shared: (file) => VE_SHARED.includes(file),
      runtimeServer: fileURLToPath(new URL("./ve/core/runtime-server.ts", import.meta.url)),
      runtimeClient: fileURLToPath(new URL("./ve/core/runtime-client.tsx", import.meta.url)),
    }),
    vinext({
      images: { optimizer: imagesOptimizer() },
    }),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
});
