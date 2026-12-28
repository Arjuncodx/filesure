import { describe, expect, it } from 'vitest'
import { inUnit, roundStep, unitFor } from './scale'

describe('chart scale', () => {
  it('picks one unit that suits the largest amount', () => {
    expect(unitFor([1840000, 112460000]).name).toBe('₹ crore')
    expect(unitFor([-2260000, 10230000]).name).toBe('₹ lakh')
    expect(unitFor([500]).name).toBe('₹')
    expect(unitFor([]).name).toBe('₹')
  })
  it('keeps amounts true to the filing', () => {
    expect(inUnit(112460000, { name: '', size: 1e7 })).toBe('11.25')
    expect(inUnit(-2260000, { name: '', size: 1e5 })).toBe('−22.6')
    expect(inUnit(77000, { name: '', size: 1e5 })).toBe('0.77')
  })
  it('never prints a tiny amount as zero', () => {
    expect(inUnit(2000, { name: '', size: 1e7 })).toBe('<0.01')
    expect(inUnit(0, { name: '', size: 1e7 })).toBe('0')
  })
  it('uses round steps', () => {
    expect(roundStep(11.246, 4)).toBe(3)
    expect(roundStep(0, 4)).toBe(1)
    expect(roundStep(124.9, 3)).toBe(50)
  })
})
