<template>
    <div class="h-80">
        <Line :data="chartData" :options="chartOptions" />
    </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { Line } from "vue-chartjs";
import type { ChartData, ChartOptions } from "chart.js";

export interface DailyUsagePoint {
    date: string;
    embeds: number;
    extracts: number;
}

const props = defineProps<{ dailyUsage: DailyUsagePoint[] }>();

const chartData = computed<ChartData<"line">>(() => ({
    labels: props.dailyUsage.map((d) => d.date),
    datasets: [
        {
            label: "Embeds",
            data: props.dailyUsage.map((d) => d.embeds),
            borderColor: "#3b82f6",
            backgroundColor: "rgba(59, 130, 246, 0.12)",
            fill: true,
            tension: 0.3,
            pointRadius: 3,
            pointHoverRadius: 5,
        },
        {
            label: "Extracts",
            data: props.dailyUsage.map((d) => d.extracts),
            borderColor: "#10b981",
            backgroundColor: "#10b981",
            fill: false,
            tension: 0.3,
            pointRadius: 3,
            pointHoverRadius: 5,
        },
    ],
}));

const chartOptions: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
        legend: { position: "top", align: "end" },
        tooltip: {
            callbacks: {
                afterBody: (items) => {
                    const idx = items[0]?.dataIndex;
                    if (idx === undefined) return "";

                    const day = props.dailyUsage[idx];
                    if (!day) return "";

                    if (day.embeds === 0) {
                        return day.extracts > 0
                        ? "Extract/Embed Ratio: — (no embeds)"
                        : "Extract/Embed Ratio: 0.00x";
                    }

                    const ratio = (day.extracts / day.embeds).toFixed(2);
                    return `Extract/Embed Ratio: ${ratio}x`;
                },
            },
        },
    },
    scales: {
        x: { grid: { display: false } },
        y: {
            beginAtZero: true,
            ticks: { precision: 0 },
            title: { display: true, text: "Requests" },
        },
    },
};
</script>