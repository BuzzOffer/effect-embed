<template>
    <div class="view-base">
        <h1 class="page-header pb-10">Effects</h1>
        <button class="button-base mb-5" @click="openCreate">Create Effect</button>
        <table v-if="!loading && effects.length !== 0"  class="border border-background bg-surface">
            <thead class="bg-primary">
                <tr class="border">
                    <th class="table-cell" rowspan="2">ID</th>
                    <th class="table-cell" rowspan="2">Name</th>
                    <th class="table-cell" colspan="2">Average Processing Time (ms)</th>
                    <th class="table-cell" colspan="2">Total Usage</th>
                    <th class="table-cell" rowspan="2">Created At</th>
                    <th class="table-cell" rowspan="2">Actions</th>
                </tr>
                <tr class="border">
                    <th class="table-cell">Embed</th>
                    <th class="table-cell">Extract</th>
                    <th class="table-cell">Embed</th>
                    <th class="table-cell">Extract</th>
                </tr>
            </thead>
            <tbody>
                <tr
                    v-for="log in effects"
                    :key="log.id"
                    class="border cursor-pointer hover:bg-background/50"
                    @click="openDetails(log)"
                >
                    <td class="table-cell">{{ log.id }}</td>
                    <td class="table-cell">{{ snakeToTitle(log.name) }}</td>
                    <td class="table-cell">{{ log.avg_embed_time }}</td>
                    <td class="table-cell">{{ log.avg_extract_time }}</td>
                    <td class="table-cell">{{ log.total_embed_usage }}</td>
                    <td class="table-cell">{{ log.total_extract_usage }}</td>
                    <td class="table-cell">{{ formatTimestamp(log.created_at) }}</td>
                    <td class="table-cell">
                        <div class="flex flex-row gap-2">
                            <button class="cursor-pointer" @click.stop="openEdit(log.id, log.name)">
                                <i class="fi fi-rr-pencil text-secondary hover:text-secondary/80 active:text-secondary/90"></i>
                            </button>
                            <button class="cursor-pointer" @click.stop="openDelete(log.id)">
                                <i class="fi fi-rs-trash text-error hover:text-error/80 active:text-error/90"></i>
                            </button>
                        </div>
                        
                    </td>
                </tr>
            </tbody>
        </table>
        <div v-else>
            <p>No effects found.</p>
        </div>
    </div>
    <dialog ref="createDialog" class="dialog-base">
        <h1 class="text-2xl font-bold m-2">Create New Effect</h1>
        <div class="flex flex-col m-2 mt-4">
            <label class="text-md mb-1">Effect Name</label>
            <input class="input-base" type="text" v-model="effectName">
        </div>
        <div class="mt-6 flex justify-end gap-3">
            <button class="secondary-button-base" @click="cancelCreate">Cancel</button>
            <button class="button-base" @click="handleCreate">Create</button>
        </div>
    </dialog>
    <dialog ref="editDialog" class="dialog-base">
        <h1 class="text-2xl font-bold m-2">Edit Effect</h1>
        <div class="flex flex-col m-2 mt-4">
            <label class="text-md mb-1">Effect Name</label>
            <input class="input-base" type="text" v-model="effectName">
        </div>
        <div class="mt-6 flex justify-end gap-3">
            <button class="secondary-button-base" @click="cancelEdit">Cancel</button>
            <button class="button-base" @click="handleSave">Save Changes</button>
        </div>
    </dialog>
    <dialog
        ref="detailsDialog"
        class="dialog-base"
        style="width: min(92vw, 56rem); max-height: 85vh; overflow-y: auto; padding: 0;"
    >
        <div v-if="selectedEffect">
            <header class="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-primary-light bg-surface p-6">
                <div class="min-w-0">
                    <h2 class="text-2xl font-bold">{{ snakeToTitle(selectedEffect.name) }}</h2>
                    <p class="mt-1 break-all text-sm text-text-base/70">Effect ID: {{ selectedEffect.id }}</p>
                </div>
                <button
                    type="button"
                    class="p-1 text-xl cursor-pointer self-center text-primary-var hover:text-primary-var/50 active:text-primary-var/80"
                    aria-label="Close effect details"
                    title="Close"
                    @click="closeDetails"
                >
                    <i class="fi fi-br-cross"></i>
                </button>
            </header>

            <div class="flex flex-col gap-6 p-6">
                <section>
                    <h3 class="mb-3 text-lg font-bold">Effect details</h3>
                    <dl class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div><dt class="font-semibold">Average embed time</dt><dd>{{ selectedEffect.avg_embed_time }} ms</dd></div>
                        <div><dt class="font-semibold">Average extract time</dt><dd>{{ selectedEffect.avg_extract_time }} ms</dd></div>
                        <div><dt class="font-semibold">Total embed usage</dt><dd>{{ selectedEffect.total_embed_usage }}</dd></div>
                        <div><dt class="font-semibold">Total extract usage</dt><dd>{{ selectedEffect.total_extract_usage }}</dd></div>
                        <div class="sm:col-span-2"><dt class="font-semibold">Created at</dt><dd>{{ formatTimestamp(selectedEffect.created_at) }}</dd></div>
                    </dl>
                </section>

                <section>
                    <h3 class="mb-3 text-lg font-bold">Average Test Results</h3>
                    <div v-if="selectedEffect.avg_results" class="flex flex-col gap-4">
                        <dl class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div><dt class="font-semibold">Total Tests</dt><dd>{{ selectedEffect.avg_results.total_tests }}</dd></div>
                            <div><dt class="font-semibold">Average Robustness Score</dt><dd>{{ selectedEffect.avg_results.avg_robustness_score }}</dd></div>
                        </dl>
                        <h2 class="font-semibold">Attacks</h2>
                        <div v-if="averageAttacks.length" class="flex flex-col gap-4">
                            <AccordionItem v-for="[attackName, attack] in averageAttacks" :key="attackName" :title="attack.attack">
                                <div class="mt-3">
                                    <dl class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                        <div><dt class="font-semibold">Count</dt><dd>{{ attack.count }}</dd></div>
                                        <div><dt class="font-semibold">Success Count</dt><dd>{{ attack.success_count }}</dd></div>
                                        <div><dt class="font-semibold">Success Rate</dt><dd>{{ attack.success_rate }}</dd></div>
                                        <div><dt class="font-semibold">Average Pre-BER</dt><dd>{{ attack.avg_pre_ber }}</dd></div>
                                        <div><dt class="font-semibold">Average Post-BER</dt><dd>{{ attack.avg_post_ber }}</dd></div>
                                    </dl>

                                    <div v-if="attack.variants && Object.keys(attack.variants).length" class="mt-4 flex flex-col gap-3">
                                        <h5 class="font-semibold">Variants</h5>
                                        <div
                                            v-for="[variantName, variant] in Object.entries(attack.variants)"
                                            :key="variantName"
                                            class="rounded-md bg-primary-light p-3"
                                        >
                                            <h6 class="font-semibold">{{ snakeToTitle(variant.attack) }}</h6>
                                            <p class="my-2 whitespace-pre-wrap">{{ variant.details }}</p>
                                            <dl class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                                <div><dt class="font-semibold">Count</dt><dd>{{ variant.count }}</dd></div>
                                                <div><dt class="font-semibold">Success Count</dt><dd>{{ variant.success_count }}</dd></div>
                                                <div><dt class="font-semibold">Success Rate</dt><dd>{{ variant.success_rate }}</dd></div>
                                                <div><dt class="font-semibold">Average Pre-BER</dt><dd>{{ variant.avg_pre_ber }}</dd></div>
                                                <div><dt class="font-semibold">Average Post-BER</dt><dd>{{ variant.avg_post_ber }}</dd></div>
                                            </dl>
                                        </div>
                                    </div>
                                </div>
                            </AccordionItem>
                            <!-- <article
                                v-for="[attackName, attack] in averageAttacks"
                                :key="attackName"
                                class="rounded-lg bg-primary p-4"
                            >
                                <div class="flex flex-row justify-between cursor-pointer" @click="showAttackDetails = !showAttackDetails">
                                    <h4 class="m-2 text-lg font-bold">{{ attack.attack }}</h4>
                                    <i class="fi fi-ts-angle-down self-center text-lg"></i>
                                </div>
                                <div v-if="showAttackDetails" class="mt-3">
                                    <dl class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                        <div><dt class="font-semibold">Count</dt><dd>{{ attack.count }}</dd></div>
                                        <div><dt class="font-semibold">Success Count</dt><dd>{{ attack.success_count }}</dd></div>
                                        <div><dt class="font-semibold">Success Rate</dt><dd>{{ attack.success_rate }}</dd></div>
                                        <div><dt class="font-semibold">Average Pre-BER</dt><dd>{{ attack.avg_pre_ber }}</dd></div>
                                        <div><dt class="font-semibold">Average Post-BER</dt><dd>{{ attack.avg_post_ber }}</dd></div>
                                    </dl>

                                    <div v-if="attack.variants && Object.keys(attack.variants).length" class="mt-4 flex flex-col gap-3">
                                        <h5 class="font-semibold">Variants</h5>
                                        <div
                                            v-for="[variantName, variant] in Object.entries(attack.variants)"
                                            :key="variantName"
                                            class="rounded-md bg-primary-light p-3"
                                        >
                                            <h6 class="font-semibold">{{ snakeToTitle(variant.attack) }}</h6>
                                            <p class="my-2 whitespace-pre-wrap">{{ variant.details }}</p>
                                            <dl class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                                <div><dt class="font-semibold">Count</dt><dd>{{ variant.count }}</dd></div>
                                                <div><dt class="font-semibold">Success Count</dt><dd>{{ variant.success_count }}</dd></div>
                                                <div><dt class="font-semibold">Success Rate</dt><dd>{{ variant.success_rate }}</dd></div>
                                                <div><dt class="font-semibold">Average Pre-BER</dt><dd>{{ variant.avg_pre_ber }}</dd></div>
                                                <div><dt class="font-semibold">Average Post-BER</dt><dd>{{ variant.avg_post_ber }}</dd></div>
                                            </dl>
                                        </div>
                                    </div>
                                </div>
                            </article> -->
                        </div>
                        <p v-else>No attack averages available.</p>
                    </div>
                    <p v-else>No average results available.</p>
                </section>
            </div>
        </div>
    </dialog>
    <!-- <dialog ref="deleteDialog" class="justify-self-center self-center rounded-xl">
        <div class="bg-slate-50 p-10 rounded-xl">
            <h1 class="text-2xl font-bold m-4">Are you sure you want to delete this effect?</h1>
            <p class="text-lg mx-4 my-2">The changes cannot be undone.</p>
            <div class="flex flex-row justify-end gap-4">
                <button class="secondary-button-base" @click="cancelDelete">No</button>
                <button class="red-button-base" @click="handleDelete">Yes</button>
            </div>
        </div>
    </dialog> -->
    <DialogBox v-model="showDeleteDialog" title="Delete Effect" message="Are you sure you want to delete this effect? The changes cannot be undone." confirm-label="Delete" @confirm="handleDelete" />

    <div v-if="loading" class="fixed inset-0 bg-black opacity-50 flex items-center justify-center z-50">
        <i class="fi fi-br-spinner animate-spin text-blue-800 text-9xl"></i>
    </div>
</template>

<script setup lang="ts">
import DialogBox from '@/components/DialogBox.vue';
import { useEffects } from '@/composables/useEffects';
import type { Effect } from '@/types/effect';
import { capitalizeString, formatTimestamp, snakeToTitle, toSnakeCase } from '@/utils/helpers';
import { computed, onMounted, ref } from 'vue';
import AccordionItem from '@/components/AccordionItem.vue';

const { effects, loading, error, fetchEffects, createEffect, updateEffect, deleteEffect } = useEffects()

const createDialog = ref<HTMLDialogElement | null>(null)
const editDialog = ref<HTMLDialogElement | null>(null)
const detailsDialog = ref<HTMLDialogElement | null>(null)
const selectedEffect = ref<Effect | null>(null)
const showErrorCreate = ref(false)
const showErrorEdit = ref(false)
const showDeleteDialog = ref(false)
const deletingEffectId = ref<string>('')
const effectName = ref('')
const editingEffectId = ref('')
const showAttackDetails = ref(false)

const averageAttacks = computed(() => Object.entries(selectedEffect.value?.avg_results?.attacks ?? {}))

onMounted(async () => {
    await fetchEffects()
})

const openCreate = () => {
    createDialog.value?.showModal()
}

const openDetails = (effect: Effect) => {
    selectedEffect.value = effect
    detailsDialog.value?.showModal()
}

const closeDetails = () => {
    detailsDialog.value?.close()
    selectedEffect.value = null
}

const openAttackDetails = () => {

}

const cancelCreate = () => {
    effectName.value = ''
    createDialog.value?.close()
}

const handleCreate = async () => {
    if (effectName.value === '') {
        showErrorCreate.value = true
        return
    }
    await createEffect({
        name: toSnakeCase(effectName.value)
    })
    await fetchEffects()
    cancelCreate()
}

const openEdit = (id: string, name: string) => {
    editingEffectId.value = id
    effectName.value = name
    editDialog.value?.showModal()
}

const cancelEdit = () => {
    editingEffectId.value = ''
    effectName.value = ''
    editDialog.value?.close()
}

const handleSave = async () => {
    if (effectName.value === '') {
        showErrorEdit.value = true
        return
    }
    await updateEffect(editingEffectId.value, {
        name: effectName.value.toLowerCase()
    })
    await fetchEffects()
    cancelEdit()
}

const openDelete = (id: string) => {
    deletingEffectId.value = id
    showDeleteDialog.value = true
}

const cancelDelete = () => {
    deletingEffectId.value = ''
    showDeleteDialog.value = false
}

const handleDelete = async () => {
    await deleteEffect(deletingEffectId.value)
    await fetchEffects()
    cancelDelete()
}

</script>