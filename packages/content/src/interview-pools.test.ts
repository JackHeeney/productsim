import { describe, expect, it } from 'vitest'
import { drawInterviewQuestions, getPack, validatePack } from './index'

describe('interview pools', () => {
  it('draws different questions by industry for the same seed family', () => {
    const b2b = drawInterviewQuestions('IND-B2B', 42)
    const con = drawInterviewQuestions('IND-CON', 42)
    const mkt = drawInterviewQuestions('IND-MKT', 42)
    expect(b2b.company).toBe('Harborline')
    expect(con.company).toBe('Brightloop')
    expect(mkt.company).toBe('Stallion Gate')
    expect(b2b.pl.body).not.toEqual(con.pl.body)
  })

  it('is deterministic for a seed', () => {
    const a = drawInterviewQuestions('IND-B2B', 99)
    const b = drawInterviewQuestions('IND-B2B', 99)
    expect(a.pl.id).toBe(b.pl.id)
    expect(a.cpo.id).toBe(b.cpo.id)
  })

  it('builds valid packs for each industry', () => {
    for (const id of ['IND-B2B', 'IND-CON', 'IND-MKT'] as const) {
      const pack = getPack(id, 7)
      expect(() => validatePack(pack)).not.toThrow()
      expect(pack.scenes.some((s) => s.id === 'intro_amira')).toBe(true)
      expect(pack.decisions.find((d) => d.id === 'dec_pl_start')?.options.length).toBeGreaterThanOrEqual(2)
    }
  })
})
