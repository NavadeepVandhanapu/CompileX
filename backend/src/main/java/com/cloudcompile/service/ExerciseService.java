package com.cloudcompile.service;

import com.cloudcompile.dto.ExerciseDto;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ExerciseService {

    private final List<ExerciseDto> exercises = List.of(
            new ExerciseDto(
                    "ex-01-two-sum",
                    "Two Sum (Array Search)",
                    "DSA",
                    "EASY",
                    "java",
                    "Given an array of integers and a target sum, find indices of the two numbers such that they add up to the target.",
                    """
                    public class Solution {
                        public static int[] twoSum(int[] nums, int target) {
                            // Implement solution
                            return new int[]{};
                        }
                    }
                    """,
                    List.of("Consider using a HashMap for O(n) lookup.", "Check if complement (target - num) exists."),
                    "ARRAY_SEARCH"
            ),
            new ExerciseDto(
                    "ex-02-bubble-sort",
                    "Bubble Sort Algorithm Animation",
                    "DSA",
                    "EASY",
                    "python",
                    "Implement Bubble Sort. As each swap occurs, observe how larger elements bubble to the end.",
                    """
                    def bubble_sort(arr):
                        n = len(arr)
                        for i in range(n):
                            for j in range(0, n - i - 1):
                                if arr[j] > arr[j + 1]:
                                    arr[j], arr[j + 1] = arr[j + 1], arr[j]
                        return arr
                    """,
                    List.of("Iterate through the list comparing adjacent pairs.", "Swap elements if they are out of order."),
                    "SORTING"
            ),
            new ExerciseDto(
                    "ex-03-binary-search",
                    "Binary Search in Sorted Array",
                    "DSA",
                    "EASY",
                    "cpp",
                    "Given a sorted array of integers and a target key, return the index of the key using logarithmic time O(log n).",
                    """
                    #include <vector>

                    int binarySearch(const std::vector<int>& arr, int target) {
                        int low = 0, high = arr.size() - 1;
                        while (low <= high) {
                            int mid = low + (high - low) / 2;
                            if (arr[mid] == target) return mid;
                            if (arr[mid] < target) low = mid + 1;
                            else high = mid - 1;
                        }
                        return -1;
                    }
                    """,
                    List.of("Divide the search space in half at each step.", "Avoid integer overflow when computing mid."),
                    "BINARY_SEARCH"
            )
    );

    public List<ExerciseDto> getAllExercises() {
        return exercises;
    }

    public Optional<ExerciseDto> getExerciseById(String id) {
        return exercises.stream()
                .filter(e -> e.id().equalsIgnoreCase(id))
                .findFirst();
    }
}
