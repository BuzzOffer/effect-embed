<template>
    <div class="view-base">
        <h1 class="page-header pb-10">Feedback Feedbacks</h1>
        <!-- <div class="flex flex-row gap-3 mb-5">
            <select v-model="selectedFeedbackType" class="input-base w-sm">
                <option value="">All Types</option>
                <option v-for="type in stegoTypes" :value="type">{{ capitalizeString(type) }}</option>
            </select>
            <select v-model="selectedEffect" class="input-base w-sm">
                <option value="">All Effects</option>
                <option v-for="effect in effects" :value="effect.name">{{ capitalizeString(effect.name) }}</option>
            </select>
        </div> -->
        <table v-if="!loading && filteredFeedbackList.length !== 0"  class="border border-background bg-surface">
            <thead class="bg-primary">
                <tr class="border">
                    <th class="table-cell">ID</th>
                    <th class="table-cell">User</th>
                    <th class="table-cell">Rating</th>
                    <th class="table-cell">Created At</th>
                    <th class="table-cell">Actions</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="feedback in filteredFeedbackList" :key="feedback.id" class="border border-slate-50 cursor-pointer hover:bg-background/50" @click="openFeedback(feedback)">
                    <td class="table-cell">{{ feedback.id }}</td>
                    <td class="table-cell">{{ feedback.username }}</td>
                    <td class="table-cell">
                        <i v-for="n in 5 - feedback.rating" class="fi fi-rs-star text-primary-var"></i>
                        <i v-for="n in feedback.rating" class="fi fi-ss-star text-primary-var"></i>
                    </td>
                    <td class="table-cell">{{ formatTimestamp(feedback.created_at) }}</td>
                    <td class="table-cell">
                        <button class="cursor-pointer" @click.stop="openDelete(feedback.id)">
                            <i class="fi fi-rs-trash text-error hover:text-error/80 active:text-error/90"></i>
                        </button>
                    </td>
                </tr>
            </tbody>
        </table>
        <div v-else>
            <p>No feedback found.</p>
        </div>
    </div>
    <dialog ref="feedbackDialog" class="dialog-base" style="width: min(92vw, 52rem); max-height: 85vh; overflow-y: auto; border-radius: 1rem; padding: 0;">
        <div v-if="selectedFeedback" class="overflow-hidden rounded-2xl border border-primary-light bg-surface">
            <header class="flex flex-col gap-5 border-b border-primary-light bg-primary-light/40 p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9">
                <div class="flex min-w-0 items-center gap-4">
                    <div class="min-w-0">
                        <h2 class="truncate text-2xl font-bold">{{ selectedFeedback.username }}</h2>
                        <p class="break-all text-text-base/70">{{ selectedFeedback.email }}</p>
                    </div>
                </div>
                <div class="shrink-0 sm:text-right">
                    <p class="text-2xl font-bold">{{ selectedFeedback.rating }} <span class="text-base font-normal text-text-base/70">/ 5</span></p>
                    <div class="mt-1 flex gap-1 text-xl text-primary-var" :aria-label="`Rating: ${selectedFeedback.rating} out of 5`">
                        <i v-for="n in selectedFeedback.rating" :key="`filled-${n}`" class="fi fi-ss-star" aria-hidden="true"></i>
                        <i v-for="n in 5 - selectedFeedback.rating" :key="`empty-${n}`" class="fi fi-rs-star opacity-40" aria-hidden="true"></i>
                    </div>
                </div>
            </header>
            <section class="p-7 sm:p-9">
                <p class="text-sm font-bold uppercase text-text-base/60">User comment</p>
                <blockquote class="mt-4 rounded-xl border border-primary-light bg-background p-6 text-lg leading-relaxed whitespace-pre-wrap wrap-break-word sm:p-8">
                    {{ selectedFeedback.comment }}
                </blockquote>
                <p class="mt-6 text-sm text-text-base/60">Submitted {{ formatTimestamp(selectedFeedback.created_at) }}</p>
            </section>
            <footer class="flex justify-end border-t border-primary-light p-5 sm:px-9 sm:py-6">
                <button type="button" class="button-base" @click="closeFeedback">Close review</button>
            </footer>
        </div>
    </dialog>
    <DialogBox v-model="showDeleteDialog" variant="confirm" title="Delete Feedback" message="Are you sure you want to delete this feedback? The changes cannot be undone." confirm-label="Delete" @confirm="handleDelete" />

    <div v-if="loading" class="fixed inset-0 bg-black opacity-50 flex items-center justify-center z-50">
        <i class="fi fi-br-spinner animate-spin text-primary text-9xl"></i>
    </div>
</template>

<script setup lang="ts">
import DialogBox from '@/components/DialogBox.vue';
import { useFeedback } from '@/composables/useFeedback';
import type { Feedback } from '@/types/feedback';
import { capitalizeString, formatTimestamp } from '@/utils/helpers';
import { onMounted, ref, computed } from 'vue';

const { feedback_list, feedback, loading, error, fetchFeedbackList, deleteFeedback } = useFeedback()

// const deleteDialog = ref<HTMLDialogElement | null>(null)
const showDeleteDialog = ref(false)
const deletingFeedbackId = ref<string>('')
const feedbackDialog = ref<HTMLDialogElement | null>(null)
const selectedFeedback = ref<Feedback | null>(null)

const filteredFeedbackList = computed(() => {
    let filtered = [...feedback_list.value]

    return filtered
})

onMounted(async () => {
    await fetchFeedbackList()
})

const openDelete = (id: string) => {
    deletingFeedbackId.value = id
    showDeleteDialog.value = true
}

const openFeedback = (item: Feedback) => {
    selectedFeedback.value = item
    feedbackDialog.value?.showModal()
}

const closeFeedback = () => {
    feedbackDialog.value?.close()
    selectedFeedback.value = null
}

const cancelDelete = () => {
    deletingFeedbackId.value = ''
    showDeleteDialog.value = false
}

const handleDelete = async () => {
    await deleteFeedback(deletingFeedbackId.value)
    await fetchFeedbackList()
    cancelDelete()
}


</script>