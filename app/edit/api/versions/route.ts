import { assertEditablePath, errorResponse, requireStaff, versions } from "@/ve/server"

/** GET ?path=…: the page's history, newest first. */
export async function GET(request: Request) {
  try {
    await requireStaff(request)
    const path = assertEditablePath(new URL(request.url).searchParams.get("path"))
    return Response.json({ versions: await versions(path) }, { headers: { "cache-control": "no-store" } })
  } catch (error) {
    return errorResponse(error)
  }
}
