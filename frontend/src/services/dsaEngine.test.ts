import { describe, it, expect } from 'vitest'
import { DsaEngine } from './dsaEngine'

describe('DsaEngine - Deterministic DSA Algorithms', () => {
  describe('Bubble Sort', () => {
    it('sorts an unsorted array correctly and produces expected events', () => {
      const input = [5, 2, 8, 1, 3]
      const steps = DsaEngine.generateSteps('BUBBLE_SORT', input)

      expect(steps.length).toBeGreaterThan(1)
      const lastStep = steps[steps.length - 1]
      expect(lastStep.array).toEqual([1, 2, 3, 5, 8])
      expect(lastStep.eventType).toBe('SORTED')

      const compareSteps = steps.filter((s) => s.eventType === 'COMPARE')
      const swapSteps = steps.filter((s) => s.eventType === 'SWAP')
      expect(compareSteps.length).toBeGreaterThan(0)
      expect(swapSteps.length).toBeGreaterThan(0)
    })

    it('handles already-sorted array with minimal swaps', () => {
      const input = [1, 2, 3, 4]
      const steps = DsaEngine.generateSteps('BUBBLE_SORT', input)
      const lastStep = steps[steps.length - 1]
      expect(lastStep.array).toEqual([1, 2, 3, 4])
      const swapSteps = steps.filter((s) => s.eventType === 'SWAP')
      expect(swapSteps.length).toBe(0)
    })

    it('handles duplicate elements', () => {
      const input = [4, 2, 4, 1, 2]
      const steps = DsaEngine.generateSteps('BUBBLE_SORT', input)
      expect(steps[steps.length - 1].array).toEqual([1, 2, 2, 4, 4])
    })

    it('handles single-element array', () => {
      const input = [42]
      const steps = DsaEngine.generateSteps('BUBBLE_SORT', input)
      expect(steps[steps.length - 1].array).toEqual([42])
    })

    it('handles empty array gracefully', () => {
      const steps = DsaEngine.generateSteps('BUBBLE_SORT', [])
      expect(steps[steps.length - 1].eventType).toBe('NOT_FOUND')
    })
  })

  describe('Selection Sort', () => {
    it('sorts reverse-sorted array correctly', () => {
      const input = [9, 7, 5, 3, 1]
      const steps = DsaEngine.generateSteps('SELECTION_SORT', input)
      expect(steps[steps.length - 1].array).toEqual([1, 3, 5, 7, 9])
    })

    it('handles duplicate values', () => {
      const input = [3, 1, 3, 2]
      const steps = DsaEngine.generateSteps('SELECTION_SORT', input)
      expect(steps[steps.length - 1].array).toEqual([1, 2, 3, 3])
    })
  })

  describe('Insertion Sort', () => {
    it('sorts an arbitrary array correctly', () => {
      const input = [12, 11, 13, 5, 6]
      const steps = DsaEngine.generateSteps('INSERTION_SORT', input)
      expect(steps[steps.length - 1].array).toEqual([5, 6, 11, 12, 13])
    })

    it('handles single-element array', () => {
      const input = [7]
      const steps = DsaEngine.generateSteps('INSERTION_SORT', input)
      expect(steps[steps.length - 1].array).toEqual([7])
    })
  })

  describe('Binary Search', () => {
    it('finds target at start of array', () => {
      const input = [10, 20, 30, 40, 50]
      const steps = DsaEngine.generateSteps('BINARY_SEARCH', input, 10)
      const foundStep = steps.find((s) => s.eventType === 'FOUND')
      expect(foundStep).toBeDefined()
      expect(foundStep?.foundIndex).toBe(0)
    })

    it('finds target at end of array', () => {
      const input = [10, 20, 30, 40, 50]
      const steps = DsaEngine.generateSteps('BINARY_SEARCH', input, 50)
      const foundStep = steps.find((s) => s.eventType === 'FOUND')
      expect(foundStep).toBeDefined()
      expect(foundStep?.foundIndex).toBe(4)
    })

    it('finds target in middle of array', () => {
      const input = [10, 20, 30, 40, 50]
      const steps = DsaEngine.generateSteps('BINARY_SEARCH', input, 30)
      const foundStep = steps.find((s) => s.eventType === 'FOUND')
      expect(foundStep).toBeDefined()
      expect(foundStep?.foundIndex).toBe(2)
    })

    it('returns NOT_FOUND when element does not exist', () => {
      const input = [10, 20, 30, 40, 50]
      const steps = DsaEngine.generateSteps('BINARY_SEARCH', input, 99)
      const notFoundStep = steps.find((s) => s.eventType === 'NOT_FOUND')
      expect(notFoundStep).toBeDefined()
      expect(steps.some((s) => s.eventType === 'FOUND')).toBe(false)
    })

    it('auto-sorts unsorted input for binary search', () => {
      const input = [50, 10, 40, 20, 30]
      const steps = DsaEngine.generateSteps('BINARY_SEARCH', input, 20)
      const foundStep = steps.find((s) => s.eventType === 'FOUND')
      expect(foundStep).toBeDefined()
      expect(foundStep?.foundIndex).toBe(1)
    })
  })
})
