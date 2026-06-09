import { resolveRowLimit } from '@/common/rowLimit'

describe('resolveRowLimit', () => {
  const FALLBACK = 100

  it('returns the parsed value for a valid positive integer string', () => {
    expect(resolveRowLimit('25', FALLBACK)).toBe(25)
  })

  it('returns the parsed value for a numeric input', () => {
    expect(resolveRowLimit(250, FALLBACK)).toBe(250)
  })

  it('parses leading integers from a mixed string', () => {
    expect(resolveRowLimit('30rows', FALLBACK)).toBe(30)
  })

  it.each([
    ['empty string', ''],
    ['whitespace', '   '],
    ['non-numeric', 'abc'],
    ['undefined', undefined],
    ['null', null],
    ['zero', '0'],
    ['negative', '-5'],
  ])('falls back to the default for %s', (_label, input) => {
    expect(resolveRowLimit(input, FALLBACK)).toBe(FALLBACK)
  })
})
