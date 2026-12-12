export interface ProgramFee {
  base: string
  gst: string
  total: string
  totalPaise: number
  note: string
  caption: string
  line: string
  detail: string
  emiLabel: string | null
}

export const programFees = {
  flagship: formatFee(44000, 9999),
  seo: formatFee(16000),
  sem: formatFee(16000),
  smm: formatFee(16000),
  data: formatFee(20000),
}

export const programFeeSummary =
  `Professional Digital Marketing Program: ${programFees.flagship.detail} SEO, SEM / Google Ads, and SMM / Meta Ads: ${programFees.seo.detail} Data Analytics with Python & Excel: ${programFees.data.detail}`

function formatFee(baseAmount: number, emiMonthlyAmount?: number): ProgramFee {
  const gstAmount = Math.round(baseAmount * 0.18)
  const totalAmount = baseAmount + gstAmount
  const base = inr(baseAmount)
  const gst = inr(gstAmount)
  const total = inr(totalAmount)
  const emiLabel = emiMonthlyAmount === undefined ? null : `EMI available from ${inr(emiMonthlyAmount)}/month`
  // Visitors see the GST-inclusive price only, never "price + GST" (EduVert, 12 Dec).
  const caption = emiLabel ? `${total} incl. GST · ${emiLabel}` : `${total} incl. GST`
  const detail = emiLabel ? `${total} incl. GST. ${emiLabel}.` : `${total} incl. GST.`

  return {
    base,
    gst,
    total,
    totalPaise: totalAmount * 100,
    note: "incl. GST",
    caption,
    line: "incl. GST",
    detail,
    emiLabel,
  }
}

export function feeForSlug(slug: string) {
  switch (slug) {
    case "digital-marketing":
      return programFees.flagship
    case "seo-course-in-navi-mumbai":
      return programFees.seo
    case "sem-course":
      return programFees.sem
    case "smm-course":
      return programFees.smm
    case "data-analytics-python":
      return programFees.data
    default:
      return null
  }
}

export function feeForCourseId(id: string) {
  switch (id) {
    case "flagship":
      return programFees.flagship
    case "seo":
      return programFees.seo
    case "sem":
      return programFees.sem
    case "smm":
      return programFees.smm
    case "data-analytics":
      return programFees.data
    default:
      return null
  }
}

function inr(amount: number) {
  return `₹${new Intl.NumberFormat("en-IN").format(amount)}`
}
