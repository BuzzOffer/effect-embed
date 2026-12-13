<template>
    <div>
        <article
            class="rounded-lg bg-primary p-4"
        >
            <div class="flex flex-row justify-between cursor-pointer" @click="isOpen = !isOpen">
                <h4 class="m-2 text-lg font-bold">{{ title }}</h4>
                <i class="self-center text-lg" :class="isOpen ? 'fi fi-ts-angle-up' : 'fi fi-ts-angle-down'"></i>
            </div>
            <div v-show="isOpen">
                <slot />
            </div>
        </article>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

defineProps<{
    title: string
}>()

const isOpen = ref(false)
</script>