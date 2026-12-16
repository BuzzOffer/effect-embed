
<template>
    <div>
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap gap-3 text-xs text-slate-600">
                <span class="flex items-center gap-1.5">
                    <span class="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    85%+
                </span>
                <span class="flex items-center gap-1.5">
                    <span class="inline-block h-2.5 w-2.5 rounded-full bg-amber-500" />
                    50%–84%
                </span>
                <span class="flex items-center gap-1.5">
                    <span class="inline-block h-2.5 w-2.5 rounded-full bg-red-500" />
                    Under 50%
                </span>
            </div>

            <div class="inline-flex rounded-lg border border-slate-200 p-0.5 text-xs">
                <button
                    type="button"
                    class="rounded-md px-2.5 py-1 transition"
                    :class="
                        granularity === 'detailed'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    "
                    @click="granularity = 'detailed'"
                >
                    All Variants
                </button>
                <button
                    type="button"
                    class="rounded-md px-2.5 py-1 transition"
                    :class="
                        granularity === 'family'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    "
                    @click="granularity = 'family'"
                >
                    Attack Families
                </button>
            </div>
        </div>

        <div v-if="bars.length > 0" class="h-80">
            <Bar :data="chartData" :options="chartOptions" />
        </div>
        <div
            v-else
            class="flex h-80 items-center justify-center rounded-lg border border-dashed border-slate-200 text-sm text-slate-500"
        >
            {{ effect ? `No test results yet for ${snakeToTitle(effect.name)}.` : "Select an effect to inspect its attack breakdown." }}
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { Bar } from "vue-chartjs";
import type { ChartData, ChartOptions } from "chart.js";
import type { Effect } from "@/types/effect";
import { snakeToTitle } from "@/utils/helpers";

type Granularity = "detailed" | "family";

const props = defineProps<{
    effect: Effect | null;
}>();

const granularity = ref<Granularity>("detailed");

interface AttackBar {
    key: string;
    label: string;
    rate: number;        // 0 to 100
    successCount: number;
    count: number;
    preBer: number;      // 0 to 100
    postBer: number;     // 0 to 100
}

const bars = computed<AttackBar[]>(() => {
    const attacks = props.effect?.avg_results?.attacks;
    if (!attacks) return [];

    const rows: AttackBar[] = [];

    for (const [key, group] of Object.entries(attacks)) {
        const variants = group.variants ? Object.entries(group.variants) : [];

        if (granularity.value === "detailed" && variants.length > 0) {
            for (const [vKey, v] of variants) {
                if (v.count <= 0) continue;
                    rows.push({
                    key: vKey,
                    label: vKey.replace("JPEG_", "JPEG Q"),
                    rate: Number((v.success_rate * 100).toFixed(1)),
                    successCount: v.success_count,
                    count: v.count,
                    preBer: Number((v.avg_pre_ber * 100).toFixed(2)),
                    postBer: Number((v.avg_post_ber * 100).toFixed(2)),
                });
            }
        } else if (group.count > 0) {
        rows.push({
            key,
            label: key === "ORIGINAL" ? "Original" : key,
            rate: Number((group.success_rate * 100).toFixed(1)),
            successCount: group.success_count,
            count: group.count,
            preBer: Number((group.avg_pre_ber * 100).toFixed(2)),
            postBer: Number((group.avg_post_ber * 100).toFixed(2)),
        });
        }
    }

    // Sort: ORIGINAL first, JPEG variants high -> low, remaining attacks A -> Z
    return rows.sort((a, b) => {
        if (a.key === "ORIGINAL") return -1;
        if (b.key === "ORIGINAL") return 1;

        const aJpeg = a.key.startsWith("JPEG_");
        const bJpeg = b.key.startsWith("JPEG_");
        if (aJpeg && bJpeg) {
        return Number(b.key.split("_")[1] ?? 0) - Number(a.key.split("_")[1] ?? 0);
        }
        if (aJpeg !== bJpeg) return aJpeg ? -1 : 1;

        return a.key.localeCompare(b.key);
    });
});

function tierColor(rate: number): string {
    if (rate >= 85) return "#10b981"; // Healthy
    if (rate >= 50) return "#f59e0b"; // Moderate
    return "#ef4444";                 // Weak
}

const chartData = computed<ChartData<"bar">>(() => ({
    labels: bars.value.map((b) => b.label),
    datasets: [
        {
            label: "Success Rate (%)",
            data: bars.value.map((b) => b.rate),
            backgroundColor: bars.value.map((b) => tierColor(b.rate)),
            borderRadius: 6,
            maxBarThickness: 48,
        },
    ],
}));

const chartOptions = computed<ChartOptions<"bar">>(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { display: false },
        tooltip: {
            callbacks: {
                label: (ctx) => {
                    const item = bars.value[ctx.dataIndex];
                    if (!item) return "";
                    return [
                        ` Pass Rate: ${item.rate}% (${item.successCount}/${item.count} runs)`,
                        ` Pre-BER: ${item.preBer}% · Post-BER: ${item.postBer}%`,
                    ];
                },
            },
        },
    },
    scales: {
        x: { grid: { display: false } },
        y: {
            min: 0,
            max: 100,
            ticks: { callback: (v) => `${v}%` },
            title: { display: true, text: "Recovery Success Rate (%)" },
        },
    },
}));
</script>
