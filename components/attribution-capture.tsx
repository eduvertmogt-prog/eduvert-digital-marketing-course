"use client"

import { useEffect } from "react"
import { rememberAttribution } from "@/lib/enquiry-context"

/** Notes how the visitor arrived, once per page load. Renders nothing. */
export function AttributionCapture() {
  useEffect(() => {
    rememberAttribution()
  }, [])
  return null
}
