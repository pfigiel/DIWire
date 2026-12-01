const locale = 'pl-PL'

const centimeters = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 })

const degrees = new Intl.NumberFormat(locale, {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

const spans = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 })

const counts = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 })

const lists = new Intl.ListFormat(locale, { type: 'conjunction' })

/** A length in centimetres as a bare number, for a plan where every figure is in centimetres. */
export const spanLabelOf = (length: number) => spans.format(length)

export const centimetersLabelOf = (length: number) => `${centimeters.format(length)} cm`

export const degreesLabelOf = (angle: number) => `${degrees.format(angle)}°`

/** How many of one fitting a box holds, as the plan writes it beside the symbol. */
export const quantityLabelOf = (count: number) => `×${counts.format(count)}`

export const listLabelOf = (items: string[]) => lists.format(items)
