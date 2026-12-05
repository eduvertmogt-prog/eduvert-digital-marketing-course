"use client"

import { useEffect, useState } from "react"
import { fallbackIntake, intakeHasClosed, intakeMessage, type IntakeWording } from "@/components/intake-model"

/**
 * The next intake (components/intake-model.ts), shown until it closes. It is fixed in the code: the live CRM schedule
 * and /api/intake were removed on 2 Dec. The date is checked again in the browser, so a cached page never keeps
 * showing an intake that has closed.
 */
export function IntakeAnnouncement({ wording = "default" }: { wording?: IntakeWording }) {
  const [open, setOpen] = useState(() => !intakeHasClosed(fallbackIntake.closesOn))
  useEffect(() => setOpen(!intakeHasClosed(fallbackIntake.closesOn)), [])
  if (!open) return null
  return (
    <p className="w-fit rounded-eduvert-8 bg-eduvert-tint-yellow px-3 py-2 eduvert-support font-eduvert-700 text-eduvert-text-primary">
      {intakeMessage(fallbackIntake, wording)}
    </p>
  )
}
