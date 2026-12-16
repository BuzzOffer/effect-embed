<template>
    <div class="h-80">
        <Bar :data="chartData" :options="chartOptions" />
    </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { Bar } from "vue-chartjs";
import type { ChartData, ChartOptions } from "chart.js";
import type { Effect } from "@/types/effect";
import { snakeToTitle } from "@/utils/helpers";

const props = withDefaults(
    defineProps<{
        effects: Effect[];
        limit?: number;
    }>(),
    { limit: 5 } //limit of 5 effects
);

const emit = defineEmits<{
    select: [effectId: string];
}>();

const topFilters = computed(() =>
    props.effects
        .map((e) => {
            const totalUsage = e.total_embed_usage + e.total_extract_usage;
            const hasTests = Boolean(e.avg_results && e.avg_results.total_tests > 0);
            const score = hasTests
                ? Number((e.avg_results!.avg_robustness_score * 10).toFixed(1))
                : null;

            return {
                id: e.id,
                name: e.name,
                embeds: e.total_embed_usage,
                extracts: e.total_extract_usage,
                totalUsage,
                score,
                tests: e.avg_results?.total_tests ?? 0,
            };
        })
        .filter((item) => item.totalUsage > 0)
        .sort((a, b) => b.totalUsage - a.totalUsage)
        .slice(0, props.limit)
);

const chartData = computed<ChartData<"bar">>(() => ({
    labels: topFilters.value.map((f) => snakeToTitle(f.name)),
    datasets: [
        {
            label: "Total Uses",
            data: topFilters.value.map((f) => f.totalUsage),
            backgroundColor: topFilters.value.map((_, index) => {
                if (index === 0) return "#059669";
                if (index < 3) return "#10b981";
                return "#6ee7b7";
            }),
            borderRadius: 6,
        },
    ],
}));

const chartOptions: ChartOptions<"bar"> = {
    indexAxis: "y",
    responsive: true,
    maintainAspectRatio: false,
    onClick: (_event, elements) => {
        const idx = elements[0]?.index;
        if (idx !== undefined && topFilters.value[idx]) {
            emit("select", topFilters.value[idx].id);
        }
    },
    plugins: {
        legend: { display: false },
        tooltip: {
        callbacks: {
            label: (ctx) => {
                const item = topFilters.value[ctx.dataIndex];
                if (!item) return "";

                const robustnessText =
                    item.score !== null
                    ? `${item.score}% (n=${item.tests} tests)`
                    : "Untested";

                return [
                    ` Total Uses: ${item.totalUsage.toLocaleString()}`,
                    ` Embeds: ${item.embeds.toLocaleString()} · Extracts: ${item.extracts.toLocaleString()}`,
                    ` Robustness: ${robustnessText}`,
                ];
            },
        },
        },
    },
    scales: {
        x: {
            beginAtZero: true,
            ticks: { precision: 0 },
            title: { display: true, text: "Total Embeds + Extracts" },
        },
        y: { grid: { display: false } },
    },
};
</script>