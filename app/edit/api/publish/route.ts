import { assertEditablePath, assertSameOrigin, errorResponse, publish, requireStaff } from "@/ve/server"

/** Publish the saved draft (publishers only). */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const staff = await requireStaff(request, true)
    const body = (await request.json()) as { path?: unknown; rev?: unknown }
    return Response.json(await publish(staff, assertEditablePath(body.path), Number(body.rev)))
  } catch (error) {
    return errorResponse(error)
  }
}
