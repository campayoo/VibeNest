/** Une clases condicionales ignorando valores falsy. */
export const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')
