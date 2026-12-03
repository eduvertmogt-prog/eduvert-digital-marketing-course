import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import { imagesOptimizer } from "@vinext/cloudflare/images/images-optimizer";
import { veAutoPlugin } from "./ve/core/vite-plugin";

const root = fileURLToPath(new URL(".", import.meta.url));

/** Components whose elements the visual editor prepares automatically (see ve/core/vite-plugin.ts). */
const VE_EXCLUDE = [
  // Site-wide pieces belong to a site-wide document, not to each page: not editable yet.
  "components/site-header.tsx",
  "components/site-footer.tsx",
  "components/mobile-menu.tsx",
  "components/demo-dialog.tsx",
  "components/attribution-capture.tsx",
  // The enquiry form sends to the CRM: its fields, wording and validation stay in code.
  "components/contact/contact-form.tsx",
];

export default defineConfig({
  plugins: [
    veAutoPlugin({
      root,
      include: (file) =>
        (file.startsWith("components/") || (file.startsWith("app/") && file.endsWith("page.tsx"))) &&
        !file.startsWith("app/edit/") &&
        !VE_EXCLUDE.includes(file),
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
