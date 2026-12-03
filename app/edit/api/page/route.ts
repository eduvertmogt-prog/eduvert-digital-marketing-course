import { assertEditablePath, assertSameOrigin, errorResponse, pageState, requireStaff, saveDraft } from "@/ve/server"

/** GET ?path=…: the page's saved draft and publish state. PUT: save a draft. */
export async function GET(request: Request) {
  try {
    await requireStaff(request)
    const path = assertEditablePath(new URL(request.url).searchParams.get("path"))
    return Response.json(await pageState(path), { headers: { "cache-control": "no-store" } })
  } catch (error) {
    return errorResponse(error)
  }
}

export async function PUT(request: Request) {
  try {
    assertSameOrigin(request)
    const staff = await requireStaff(request)
    const body = (await request.json()) as { path?: unknown; doc?: unknown; rev?: unknown }
    const path = assertEditablePath(body.path)
    return Response.json(await saveDraft(staff, path, body.doc, Number(body.rev)))
  } catch (error) {
    return errorResponse(error)
  }
}
