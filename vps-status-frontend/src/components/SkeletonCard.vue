<script setup>
// Skeleton placeholder card shown during loading
</script>

<template>
  <div class="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 border border-gray-200 dark:border-gray-700 animate-pulse min-h-[250px]">
    <!-- Header skeleton -->
    <div class="flex justify-between items-start mb-3">
      <div class="h-5 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
      <div class="flex items-center space-x-2">
        <div class="h-5 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
        <div class="w-3 h-3 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
      </div>
    </div>

    <!-- Metrics skeletons -->
    <div class="space-y-3 flex-grow">
      <div v-for="i in 5" :key="i">
        <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-1.5"></div>
        <div class="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full w-full"></div>
      </div>
    </div>

    <!-- Footer skeleton -->
    <div class="mt-3 pt-2 border-t border-gray-200 dark:border-gray-700">
      <div class="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3 ml-auto"></div>
    </div>
  </div>
</template>
