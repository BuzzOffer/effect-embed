<template>
    <div class="view-base">
        <h1 class="page-header mb-10">Welcome Back</h1>
        <div class="grid grid-cols-4 gap-4 mb-4">
            <SummaryCard stat-title="Embeds | Extracts" :stat="`${totalEmbedCount}`" :stat_2="`${totalExtractCount}`" stat-footer="of all time" />
            <SummaryCard stat-title="Average Embed Time" :stat="`${averageEmbedTime}ms`" stat-footer="across all effects" />
            <SummaryCard stat-title="Average Extract Time" :stat="`${averageExtractTime}ms`" stat-footer="across all effects" />
            <SummaryCard stat-title="Number of Effects" :stat="`${effects.length}`" stat-footer="effects currently implemented" />
        </div>
        <div class="grid grid-rows-2 gap-4 grid-cols-4">
            <!-- <div class="grid grid-cols-3 gap-4">
                <div class="bg-surface p-4 w-full h-fit rounded-xl shadow-lg">
                    <h2 class="font-semibold text-lg mb-2">Best Performing Effects (Embed)</h2>
                    <table class="border border-background bg-surface">
                        <thead class="bg-primary">
                            <tr class="border">
                                <th class="table-cell">Effect</th>
                                <th class="table-cell">Avg Time (ms)</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="effect in sortedEmbedEffects" :key="effect.id" class="border">
                                <td class="table-cell">{{ snakeToTitle(effect.name) }}</td>
                                <td class="table-cell">{{ effect.avg_embed_time }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div class="bg-surface p-4 w-full h-fit rounded-xl shadow-lg">
                    <h2 class="font-semibold text-lg mb-2">Best Performing Effects (Extract)</h2>
                    <table class="border border-background bg-surface">
                        <thead class="bg-primary">
                            <tr class="border">
                                <th class="table-cell">Effect</th>
                                <th class="table-cell">Avg Time (ms)</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="effect in sortedExtractEffects" :key="effect.id" class="border">
                                <td class="table-cell">{{ snakeToTitle(effect.name) }}</td>
                                <td class="table-cell">{{ effect.avg_extract_time }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div> -->
            <div class="bg-surface p-4 w-full h-full rounded-xl shadow-lg col-span-2">
                <div class="mb-2">
                    <h1 class="font-bold text-lg">Success Rate by Attack</h1>
                    <p>Shows the success rate of each attack performed for each effect</p>
                </div>
                <select v-model="selectedEffectAttack">
                    <option :value="null">Select Effect</option>
                    <option v-for="effect in effects" :value="effect">{{ snakeToTitle(effect.name) }}</option>
                </select>
                <AttackSuccessRate :effect="selectedEffectAttack" />
            </div>
            <div class="bg-surface p-4 w-full h-full rounded-xl shadow-lg col-span-2">
                <div class="mb-2">
                    <h1 class="font-bold text-lg">Most Used Effects</h1>
                    <p>Top 5 most used effects with their tested average robustness.</p>
                </div>
                <MostUsedEffects :effects="effects" :limit="5" />
            </div>
            <div class="bg-surface p-4 w-full h-full rounded-xl shadow-lg col-span-2">
                <div class="mb-2">
                    <h1 class="font-bold text-lg">JPEG Compression-BER Curve</h1>
                    <p>Correlates the Pre and Post BERs of all effects with the JPEG Compression qualities</p>
                    <p>*Negative Post-BER means the payload could not be properly decrypted</p>
                </div>
                <select v-model="selectedEffectBER">
                    <option :value="[]">All Effects</option>
                    <option v-for="effect in effects" :value="[effect]">{{ snakeToTitle(effect.name) }}</option>
                </select>
                <JpegBerCurve :effects="selectedEffectBER.length > 0 ? selectedEffectBER : effects" />
            </div>
            <div class="bg-surface p-4 w-full h-full rounded-xl shadow-lg col-span-2">
                <div class="mb-2">
                    <h1 class="font-bold text-lg">Daily Usage</h1>
                    <p>App usage in the last 30 days</p>
                </div>
                <DailyUsage :daily-usage="dailyUsagePoints" />
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import AttackSuccessRate from '@/components/charts/AttackSuccessRate.vue';
import DailyUsage from '@/components/charts/DailyUsage.vue';
import JpegBerCurve from '@/components/charts/JpegBerCurve.vue';
import MostUsedEffects from '@/components/charts/MostUsedEffects.vue';
import SummaryCard from '@/components/SummaryCard.vue';
import { useEffects } from '@/composables/useEffects';
import { useStegoLog } from '@/composables/useStegoLog';
import type { Effect } from '@/types/effect';
import { buildDailyUsagePoints, capitalizeString, snakeToTitle } from '@/utils/helpers';
import { computed, onMounted, ref } from 'vue';

const { effects, loading, error, fetchEffects } = useEffects()
const { stego_logs, fetchStegoLogs } = useStegoLog()

const selectedEffectBER = ref([])
const selectedEffectAttack = ref<Effect | null>(null)

const sortedEmbedEffects = computed(() => {
    let sorted = [...effects.value]

    sorted = sorted.sort((a, b) => a.avg_embed_time - b.avg_embed_time)
    sorted = sorted.slice(0,3)

    return sorted
})

const sortedExtractEffects = computed(() => {
    let sorted = [...effects.value]

    sorted = sorted.sort((a, b) => a.avg_extract_time - b.avg_extract_time)
    sorted = sorted.slice(0,3)

    return sorted
})

const totalEmbedCount = computed(() => stego_logs.value.filter(log => log.type === 'embed').length)
const totalExtractCount = computed(() => stego_logs.value.filter(log => log.type === 'extract').length)
const averageEmbedTime = computed(() => effects.value.reduce((acc, effect) => acc + effect.avg_embed_time, 0) / effects.value.length)
const averageExtractTime = computed(() => effects.value.reduce((acc, effect) => acc + effect.avg_extract_time, 0) / effects.value.length)
const dailyUsagePoints = computed(() => buildDailyUsagePoints(stego_logs.value, 30))

onMounted(async () => {
    await fetchEffects()
    await fetchStegoLogs()
    if (effects.value[0]) {
        selectedEffectAttack.value = effects.value[0]
    }
})

</script>