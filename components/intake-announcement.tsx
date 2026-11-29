"use client"

import { useEffect, useState } from "react"
import { intakeHasClosed, intakeMessage, type IntakeWording, type PublicIntake } from "@/components/intake-model"

/** Only what the CRM's batches support: a real close date and counted seats. Nothing is shown otherwise. */
function current(intake: PublicIntake | null) {
  return intake && intake.seatsRemaining > 0 && !intakeHasClosed(intake.closesOn) ? intake : null
}

export function IntakeAnnouncement({ wording = "default" }: { wording?: IntakeWording }) {
  const [intake, setIntake] = useState<PublicIntake | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch("/api/intake", { cache: "no-store", signal: controller.signal })
      .then(async response => {
        if (!response.ok) return
        const data: { intake: PublicIntake | null } = await response.json()
        if (!controller.signal.aborted) setIntake(current(data.intake))
      })
      .catch(() => { /* Booking remains available when the announcement cannot load. */ })
    return () => controller.abort()
  }, [])

  if (!intake) return null
  return (
    <p className="w-fit rounded-eduvert-8 bg-eduvert-tint-yellow px-3 py-2 eduvert-support font-eduvert-700 text-eduvert-text-primary">
      {intakeMessage(intake, wording)}
    </p>
  )
}
