<template>
    <div class="bg-surface p-4 w-full h-fit rounded-xl shadow-lg">
        <h2 class="font-semibold text-lg mb-2">{{ statTitle }}</h2>
        <p class="text-4xl font-bold">{{ stat_2 ? `${stat} | ${stat_2}` : stat }}</p>
        <p class="text-sm">{{ statFooter }}</p>
    </div>
</template>

<script setup lang="ts">
const props = defineProps<{
    statTitle: string,
    stat: string,
    stat_2?: string,
    statFooter: string,
}>()

</script>