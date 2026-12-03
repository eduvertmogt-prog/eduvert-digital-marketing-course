import { assertEditablePath, assertSameOrigin, canPublish, errorResponse, HttpError, requireStaff, restore } from "@/ve/server"

/** Copy an earlier version into the draft; publishers may also publish it in the same step. */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const staff = await requireStaff(request)
    const body = (await request.json()) as { path?: unknown; versionId?: unknown; rev?: unknown; publish?: unknown }
    const andPublish = body.publish === true
    if (andPublish && !canPublish(staff)) throw new HttpError(403, "Only a publisher can publish.")
    if (typeof body.versionId !== "string" || !/^\d{1,18}$/.test(body.versionId)) throw new HttpError(400, "Choose a version.")
    return Response.json(await restore(staff, assertEditablePath(body.path), body.versionId, Number(body.rev), andPublish))
  } catch (error) {
    return errorResponse(error)
  }
}
