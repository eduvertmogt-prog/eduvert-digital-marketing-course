import type { Metadata } from "next"
import { EditorApp } from "@/ve/core/editor/editor-app"

/** The staff page editor. Everything it can do is behind the editor sign-in; this page itself holds no data. */
export const metadata: Metadata = {
  title: "Page editor · EduVert",
  robots: { index: false, follow: false },
}

export default function EditPage() {
  return <EditorApp />
}
