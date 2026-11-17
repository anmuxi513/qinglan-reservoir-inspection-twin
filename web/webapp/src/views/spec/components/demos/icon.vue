<template>
  <div class="w-full grid grid-cols-4 gap-4">
    <div v-for="name in ['search', 'bell', 'calendar', 'settings', 'user', 'plus', 'check', 'close']" :key="name"
      class="flex w-16 flex-col items-center gap-1.5 rounded-md border border-border py-2 text-muted-foreground">
      <svg class="size-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <template v-if="name === 'search'"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></template>
        <template v-else-if="name === 'bell'"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></template>
        <template v-else-if="name === 'calendar'"><path d="M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" /></template>
        <template v-else-if="name === 'settings'"><circle cx="12" cy="12" r="3" /><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9l2.1 2.1m10 10 2.1 2.1M19.1 4.9 17 7m-10 10-2.1 2.1" /></template>
        <template v-else-if="name === 'user'"><path d="M20 21a8 8 0 0 0-16 0M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" /></template>
        <template v-else-if="name === 'plus'"><path d="M12 5v14M5 12h14" /></template>
        <template v-else-if="name === 'check'"><path d="M20 6 9 17l-5-5" /></template>
        <template v-else><path d="M18 6 6 18M6 6l12 12" /></template>
      </svg>
      <span class="text-[10px]">{{ name }}</span>
    </div>
  </div>
</template>
