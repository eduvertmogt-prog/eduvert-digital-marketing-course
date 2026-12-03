import {
  assertSameOrigin,
  clearedSessionCookie,
  errorResponse,
  HttpError,
  sessionCookie,
  signIn,
  signOut,
  staffForRequest,
  tokenForRequest,
} from "@/ve/server"

/** Visual editor sign-in. GET: who is signed in. POST: sign in. DELETE: sign out. */
export async function GET(request: Request) {
  try {
    const staff = await staffForRequest(request)
    return Response.json({ staff }, { headers: { "cache-control": "no-store" } })
  } catch (error) {
    return errorResponse(error)
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const body = (await request.json().catch(() => ({}))) as { email?: unknown; password?: unknown }
    if (typeof body.email !== "string" || typeof body.password !== "string" || !body.email || !body.password) {
      throw new HttpError(400, "Enter your email and password.")
    }
    const result = await signIn(body.email, body.password)
    if (!result) throw new HttpError(401, "That email and password don't match an active editor account. After 5 wrong tries the account waits 15 minutes.")
    const secure = new URL(request.url).protocol === "https:"
    return Response.json({ staff: result.staff }, { headers: { "set-cookie": sessionCookie(result.token, secure), "cache-control": "no-store" } })
  } catch (error) {
    return errorResponse(error)
  }
}

export async function DELETE(request: Request) {
  try {
    assertSameOrigin(request)
    await signOut(tokenForRequest(request))
    return Response.json({ ok: true }, { headers: { "set-cookie": clearedSessionCookie } })
  } catch (error) {
    return errorResponse(error)
  }
}
