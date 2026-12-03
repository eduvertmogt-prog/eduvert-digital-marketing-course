import { assertEditablePath, assertSameOrigin, errorResponse, requireStaff, unpublish } from "@/ve/server"

/** Take the page's edits off the live site (publishers only). The draft is kept. */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const staff = await requireStaff(request, true)
    const body = (await request.json()) as { path?: unknown }
    return Response.json(await unpublish(staff, assertEditablePath(body.path)))
  } catch (error) {
    return errorResponse(error)
  }
}
