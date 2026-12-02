/**
 * Lets `node --test` load the site's TypeScript the way the bundler does: "@/…" from the project root, and imports
 * written without an extension resolved to the .ts file. Node strips the types itself (Node 24).
 */
import { register } from "node:module"

register("./resolve-ts.mjs", import.meta.url)
