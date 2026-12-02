const root = new URL("../", import.meta.url)

export async function resolve(specifier, context, next) {
  let target = specifier
  if (target.startsWith("@/")) target = new URL(target.slice(2), root).href
  const local = target.startsWith(".") || target.startsWith("/") || target.startsWith("file:")
  if (local && !/\.[cm]?[jt]sx?$|\.json$/.test(target)) {
    for (const extension of [".ts", "/index.ts"]) {
      try {
        return await next(target + extension, context)
      } catch {
        // try the next form
      }
    }
  }
  return next(target, context)
}
