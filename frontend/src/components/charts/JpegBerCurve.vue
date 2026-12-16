<template>
    <div class="h-80">
        <Line :data="chartData" :options="chartOptions" />
    </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { Line } from "vue-chartjs";
import type { ChartData, ChartOptions } from "chart.js";
import type { Effect } from "@/types/effect";

const props = defineProps<{ effects: Effect[] }>();

interface JpegBerPoint {
    label: string;
    preBer: number | null;
    postBer: number | null;
    runs: number;
}

const curvePoints = computed<JpegBerPoint[]>(() => {
    // Collect all JPEG_XX variant keys and sort numerically high -> low (e.g., 95 -> 90 -> 70 -> 50)
    const variantSet = new Set<string>();
    for (const eff of props.effects) {
        const variants = eff.avg_results?.attacks.JPEG?.variants;
        if (variants) {
            Object.keys(variants).forEach((k) => variantSet.add(k));
        }
    }

    const sortedJpegKeys = [...variantSet].sort(
        (a, b) => Number(b.split("_")[1] ?? 0) - Number(a.split("_")[1] ?? 0)
    );

    const stages = ["ORIGINAL", ...sortedJpegKeys];

    return stages.map((stage) => {
        let totalRuns = 0;
        let preSum = 0;
        let postSum = 0;

        for (const eff of props.effects) {
            const bucket =
                stage === "ORIGINAL"
                ? eff.avg_results?.attacks.ORIGINAL
                : eff.avg_results?.attacks.JPEG?.variants?.[stage];

            if (bucket && bucket.count > 0) {
                totalRuns += bucket.count;
                preSum += bucket.avg_pre_ber * bucket.count;
                postSum += bucket.avg_post_ber * bucket.count;
            }
        }

        return {
            label: stage === "ORIGINAL" ? "Original" : stage.replace("JPEG_", "Q"),
            preBer:
                totalRuns > 0 ? Number(((preSum / totalRuns) * 100).toFixed(2)) : null,
            postBer:
                totalRuns > 0 ? Number(((postSum / totalRuns) * 100).toFixed(2)) : null,
            runs: totalRuns,
        };
    });
});

const chartData = computed<ChartData<"line">>(() => ({
  labels: curvePoints.value.map((p) => p.label),
  datasets: [
    {
      label: "Pre-BER (Ciphertext %)",
      data: curvePoints.value.map((p) => p.preBer),
      borderColor: "#3b82f6",
      backgroundColor: "rgba(59, 130, 246, 0.12)",
      fill: true,
      tension: 0.25,
      pointRadius: 4,
      pointHoverRadius: 6,
    },
    {
      label: "Post-BER (Decrypted %)",
      data: curvePoints.value.map((p) => p.postBer),
      borderColor: "#ef4444",
      backgroundColor: "rgba(239, 68, 68, 0.08)",
      fill: false,
      tension: 0.25,
      pointRadius: 4,
      pointHoverRadius: 6,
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
                label: (ctx) => {
                    const val = ctx.parsed.y;
                    return ` ${ctx.dataset.label}: ${val !== null ? `${val}%` : "N/A"}`;
                },
                afterBody: (items) => {
                    const idx = items[0]?.dataIndex;
                    if (idx === undefined) return "";

                    const pt = curvePoints.value[idx];
                    if (!pt) return "";

                    const lines = [`Sample size: n=${pt.runs} runs`];

                    if (pt.preBer !== null && pt.postBer !== null && pt.preBer > 0) {
                        const amp = (pt.postBer / pt.preBer).toFixed(1);
                        lines.unshift(`Avalanche factor: ${amp}x`);
                    }

                    return lines;
                },
            },
        },
    },
    scales: {
        x: {
            grid: { display: false },
            title: { display: true, text: "Compression Level" },
        },
        y: {
            beginAtZero: true,
            suggestedMax: 50,
            ticks: { callback: (v) => `${v}%` },
            title: { display: true, text: "Bit Error Rate (%)" },
        },
    },
};
</script>