import { describe, expect, it } from 'vitest'
import { inUnit, roundStep, ticksFor, unitFor } from './scale'

describe('chart scale', () => {
  it('picks one unit that suits the largest amount', () => {
    expect(unitFor([1840000, 112460000]).name).toBe('₹ Cr')
    expect(unitFor([-2260000, 10230000]).name).toBe('₹ L')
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
  it('always draws a zero line and covers losses', () => {
    expect(ticksFor([11.246], 5)).toEqual([0, 3, 6, 9, 12])
    expect(ticksFor([-22.6, 102.3], 5)).toEqual([-50, 0, 50, 100, 150])
    expect(ticksFor([])).toEqual([0])
  })
})
