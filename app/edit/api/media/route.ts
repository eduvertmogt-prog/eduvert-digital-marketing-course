import { assertSameOrigin, errorResponse, HttpError, MAX_UPLOAD_BYTES, requireStaff, storeImage } from "@/ve/server"

/** Upload one image (multipart field "file"). Returns its /media/… address. */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const staff = await requireStaff(request)
    if (Number(request.headers.get("content-length") ?? 0) > MAX_UPLOAD_BYTES + 64 * 1024) throw new HttpError(413, "Images must be 5 MB or smaller.")
    const file = (await request.formData()).get("file")
    if (!(file instanceof File)) throw new HttpError(400, "Choose an image file.")
    return Response.json({ src: await storeImage(staff, file) })
  } catch (error) {
    return errorResponse(error)
  }
}
