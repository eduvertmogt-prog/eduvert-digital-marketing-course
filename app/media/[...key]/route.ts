import { mediaResponse } from "@/ve/core/server"

/** Uploaded images (R2), served with long-lived cache headers. */
export async function GET(_request: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const { key } = await params
  return mediaResponse(key.join("/"))
}
