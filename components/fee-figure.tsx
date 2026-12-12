import type { ProgramFee } from "@/components/program-fees"

/**
 * A course fee: the GST-inclusive price only, never "price + GST" (EduVert, 12 Dec), and the EMI offer if any.
 * Fee amounts come from the fee table the CRM also uses: `data-ve-fixed` keeps them out of the visual editor.
 */
export function FeeFigure({ fee, prominent = false, headingId }: FeeFigureProps) {
  const amountClass = prominent ? "eduvert-h2" : "eduvert-h3"
  const amount = (
    <>
      <span data-ve-fixed="fee">{fee.total}</span>{" "}
      <span className="eduvert-body font-eduvert-600 tracking-normal text-eduvert-text-secondary">incl. GST</span>
    </>
  )

  return (
    <div className="flex w-full max-w-[320px] flex-col gap-1.5 tabular-nums">
      {headingId ? (
        <h2 id={headingId} className={`${amountClass} tracking-[-0.025em] text-eduvert-text-primary`}>{amount}</h2>
      ) : (
        <p className={`${amountClass} tracking-[-0.025em] text-eduvert-text-primary`}>{amount}</p>
      )}
      {fee.emiLabel ? <p className="eduvert-support font-eduvert-600 text-eduvert-action-primary" data-ve-fixed="fee">{fee.emiLabel}</p> : null}
    </div>
  )
}

interface FeeFigureProps {
  fee: ProgramFee
  prominent?: boolean
  headingId?: string
}
