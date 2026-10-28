import type { DsaAlgorithmType, DsaStep } from '../types'

/**
 * Deterministic DSA algorithm trace generator for Bubble Sort, Selection Sort,
 * Insertion Sort, and Binary Search.
 */
export class DsaEngine {
  /**
   * Generates step-by-step deterministic animation frames for the selected algorithm.
   */
  public static generateSteps(
    algorithm: DsaAlgorithmType,
    initialArray: number[],
    targetValue?: number
  ): DsaStep[] {
    const steps: DsaStep[] = []
    const arr = [...initialArray]

    // Initial state step
    steps.push({
      stepNumber: 0,
      array: [...arr],
      eventType: 'RESET',
      indices: [],
      description: `Initial array: [${arr.join(', ')}]`,
      target: targetValue,
    })

    if (arr.length === 0) {
      steps.push({
        stepNumber: 1,
        array: [],
        eventType: 'NOT_FOUND',
        indices: [],
        description: 'Array is empty. No operations performed.',
        target: targetValue,
      })
      return steps
    }

    switch (algorithm) {
      case 'BUBBLE_SORT':
        this.runBubbleSort(arr, steps)
        break
      case 'SELECTION_SORT':
        this.runSelectionSort(arr, steps)
        break
      case 'INSERTION_SORT':
        this.runInsertionSort(arr, steps)
        break
      case 'BINARY_SEARCH':
        this.runBinarySearch(arr, steps, targetValue ?? (arr[0] || 0))
        break
    }

    return steps
  }

  private static runBubbleSort(arr: number[], steps: DsaStep[]): void {
    const n = arr.length
    let stepCount = steps.length

    for (let i = 0; i < n - 1; i++) {
      let swapped = false
      for (let j = 0; j < n - i - 1; j++) {
        // COMPARE event
        steps.push({
          stepNumber: stepCount++,
          array: [...arr],
          eventType: 'COMPARE',
          indices: [j, j + 1],
          description: `Comparing elements at index ${j} (${arr[j]}) and index ${j + 1} (${arr[j + 1]}).`,
        })

        if (arr[j] > arr[j + 1]) {
          const temp = arr[j]
          arr[j] = arr[j + 1]
          arr[j + 1] = temp
          swapped = true

          // SWAP event
          steps.push({
            stepNumber: stepCount++,
            array: [...arr],
            eventType: 'SWAP',
            indices: [j, j + 1],
            description: `Swapped elements ${arr[j]} and ${arr[j + 1]} because ${temp} > ${arr[j]}.`,
          })
        }
      }

      // Mark the end element as sorted
      steps.push({
        stepNumber: stepCount++,
        array: [...arr],
        eventType: 'SORTED',
        indices: [n - i - 1],
        description: `Element ${arr[n - i - 1]} at index ${n - i - 1} is now in its sorted position.`,
      })

      if (!swapped) {
        break
      }
    }

    // Final completion step
    steps.push({
      stepNumber: stepCount++,
      array: [...arr],
      eventType: 'SORTED',
      indices: Array.from({ length: n }, (_, i) => i),
      description: `Sorting complete! All ${n} elements are sorted: [${arr.join(', ')}].`,
    })
  }

  private static runSelectionSort(arr: number[], steps: DsaStep[]): void {
    const n = arr.length
    let stepCount = steps.length

    for (let i = 0; i < n; i++) {
      let minIdx = i

      steps.push({
        stepNumber: stepCount++,
        array: [...arr],
        eventType: 'VISIT',
        indices: [i],
        description: `Starting pass ${i + 1}. Current assumed minimum is index ${i} (${arr[i]}).`,
      })

      for (let j = i + 1; j < n; j++) {
        steps.push({
          stepNumber: stepCount++,
          array: [...arr],
          eventType: 'COMPARE',
          indices: [j, minIdx],
          description: `Comparing candidate index ${j} (${arr[j]}) with current min index ${minIdx} (${arr[minIdx]}).`,
        })

        if (arr[j] < arr[minIdx]) {
          minIdx = j
          steps.push({
            stepNumber: stepCount++,
            array: [...arr],
            eventType: 'VISIT',
            indices: [minIdx],
            description: `New minimum found at index ${minIdx} (${arr[minIdx]}).`,
          })
        }
      }

      if (minIdx !== i) {
        const temp = arr[i]
        arr[i] = arr[minIdx]
        arr[minIdx] = temp

        steps.push({
          stepNumber: stepCount++,
          array: [...arr],
          eventType: 'SWAP',
          indices: [i, minIdx],
          description: `Swapped index ${i} (${temp}) with minimum index ${minIdx} (${arr[i]}).`,
        })
      }

      steps.push({
        stepNumber: stepCount++,
        array: [...arr],
        eventType: 'SORTED',
        indices: [i],
        description: `Element ${arr[i]} at index ${i} is now sorted.`,
      })
    }

    steps.push({
      stepNumber: stepCount++,
      array: [...arr],
      eventType: 'SORTED',
      indices: Array.from({ length: n }, (_, i) => i),
      description: `Selection sort complete: [${arr.join(', ')}].`,
    })
  }

  private static runInsertionSort(arr: number[], steps: DsaStep[]): void {
    const n = arr.length
    let stepCount = steps.length

    for (let i = 1; i < n; i++) {
      const key = arr[i]
      let j = i - 1

      steps.push({
        stepNumber: stepCount++,
        array: [...arr],
        eventType: 'VISIT',
        indices: [i],
        description: `Inspecting key element at index ${i} with value ${key}.`,
      })

      while (j >= 0 && arr[j] > key) {
        steps.push({
          stepNumber: stepCount++,
          array: [...arr],
          eventType: 'COMPARE',
          indices: [j, j + 1],
          description: `Element at index ${j} (${arr[j]}) > key (${key}). Shifting index ${j} to ${j + 1}.`,
        })

        arr[j + 1] = arr[j]
        steps.push({
          stepNumber: stepCount++,
          array: [...arr],
          eventType: 'SWAP',
          indices: [j, j + 1],
          description: `Shifted ${arr[j + 1]} to index ${j + 1}.`,
        })

        j--
      }

      arr[j + 1] = key
      steps.push({
        stepNumber: stepCount++,
        array: [...arr],
        eventType: 'SORTED',
        indices: [j + 1],
        description: `Inserted key ${key} at sorted position ${j + 1}.`,
      })
    }

    steps.push({
      stepNumber: stepCount++,
      array: [...arr],
      eventType: 'SORTED',
      indices: Array.from({ length: n }, (_, i) => i),
      description: `Insertion sort complete: [${arr.join(', ')}].`,
    })
  }

  private static runBinarySearch(arr: number[], steps: DsaStep[], target: number): void {
    let stepCount = steps.length
    // Binary search requires sorted array; sort and notify if needed
    const isSorted = arr.every((val, i) => i === 0 || arr[i - 1] <= val)
    if (!isSorted) {
      arr.sort((a, b) => a - b)
      steps.push({
        stepNumber: stepCount++,
        array: [...arr],
        eventType: 'SORTED',
        indices: Array.from({ length: arr.length }, (_, i) => i),
        description: `Binary search requires a sorted array. Auto-sorted array to: [${arr.join(', ')}].`,
        target,
      })
    }

    let left = 0
    let right = arr.length - 1
    let found = false

    while (left <= right) {
      const mid = Math.floor((left + right) / 2)
      const midVal = arr[mid]

      steps.push({
        stepNumber: stepCount++,
        array: [...arr],
        eventType: 'VISIT',
        indices: [mid],
        searchRange: [left, right],
        target,
        description: `Searching range [${left}..${right}]. Inspecting middle index ${mid} (${midVal}). Target is ${target}.`,
      })

      if (midVal === target) {
        steps.push({
          stepNumber: stepCount++,
          array: [...arr],
          eventType: 'FOUND',
          indices: [mid],
          searchRange: [left, right],
          target,
          foundIndex: mid,
          description: `Target ${target} found at index ${mid}!`,
        })
        found = true
        break
      } else if (midVal < target) {
        steps.push({
          stepNumber: stepCount++,
          array: [...arr],
          eventType: 'COMPARE',
          indices: [mid],
          searchRange: [left, right],
          target,
          description: `Middle value ${midVal} < target ${target}. Narrowing search to right subarray [${mid + 1}..${right}].`,
        })
        left = mid + 1
      } else {
        steps.push({
          stepNumber: stepCount++,
          array: [...arr],
          eventType: 'COMPARE',
          indices: [mid],
          searchRange: [left, right],
          target,
          description: `Middle value ${midVal} > target ${target}. Narrowing search to left subarray [${left}..${mid - 1}].`,
        })
        right = mid - 1
      }
    }

    if (!found) {
      steps.push({
        stepNumber: stepCount++,
        array: [...arr],
        eventType: 'NOT_FOUND',
        indices: [],
        target,
        description: `Target ${target} was not found in the array. Search exhausted.`,
      })
    }
  }
}
