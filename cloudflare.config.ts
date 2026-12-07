import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "eduvert-digital-course-website",
    // vinext behind the visitor page cache (worker.ts → ve/core/page-cache.ts).
    entrypoint: "./worker.ts",
    compatibilityDate: "2026-11-03",
    // global_fetch_strictly_public: calls to the CRM (enquiries, editor sign-in) go out like any internet request.
    // Without it, a fetch to another Worker on the same workers.dev subdomain never reaches that Worker.
    compatibilityFlags: ["nodejs_compat", "global_fetch_strictly_public"],
    // Workers Logs (free allowance), so errors and CPU use can be checked after a release.
    observability: { enabled: true, headSamplingRate: 1 },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      // Static files (images, fonts, scripts) are served without running the Worker: free and no CPU.
      runWorkerFirst: false,
    },
    env: {
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),
      DATABASE_URL: bindings.secret(),
      // EduVert CRM intake: where enquiries are sent, this site's signing secret, and the token the scheduled drain
      // must present. With CRM_INTAKE_URL unset, enquiries are still saved and wait in crm_outbox.
      CRM_INTAKE_URL: bindings.secret(),
      CRM_INTAKE_SECRET: bindings.secret(),
      CRM_OUTBOX_DRAIN_TOKEN: bindings.secret(),
      // Local testing only (a stand-in for Neon in front of a local Postgres). Leave unset when deployed.
      NEON_FETCH_ENDPOINT: bindings.secret(),
      // Visual editor: published page documents (read on every page view; no database).
      VE_PUBLISHED: bindings.kv(),
      // Uploaded images in KV (no R2: that needs a payment method on the account). The editor uses R2 instead if a
      // VE_MEDIA bucket is ever bound.
      VE_MEDIA_KV: bindings.kv(),
      // "1" turns the editor's own password sign-in on even with the CRM sign-in set up (local testing only).
      VE_LOCAL_SIGNIN: bindings.secret(),
      // Visual editor sign-in through the CRM: the CRM's address and this site's secret (same value as the CRM's
      // CMS_SITES entry). Without them the editor shows only its own sign-in.
      CRM_SSO_URL: bindings.secret(),
      CRM_SSO_SECRET: bindings.secret(),
    },
  }),
});
