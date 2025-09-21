import { useEffect, useRef } from "react";
import Chart from "chart.js/auto";
import { ChartDataPoint } from "@/lib/types";

interface PerformanceChartProps {
  data: ChartDataPoint[];
  type?: 'line' | 'bar' | 'radar' | 'doughnut';
  title?: string;
  height?: number;
}

export default function PerformanceChart({ 
  data, 
  type = 'line', 
  title,
  height = 300 
}: PerformanceChartProps) {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  useEffect(() => {
    if (!chartRef.current || !data.length) return;

    // Destroy existing chart
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const ctx = chartRef.current.getContext('2d');
    if (!ctx) return;

    const chartColors = {
      primary: 'hsl(217, 91%, 42%)',
      secondary: 'hsl(217, 91%, 60%)',
      accent: 'hsl(166, 76%, 46%)',
      success: 'hsl(142, 71%, 45%)',
      warning: 'hsl(47, 96%, 53%)',
      error: 'hsl(0, 62%, 50%)',
      foreground: 'hsl(210, 40%, 94%)',
      muted: 'hsla(0, 0%, 100%, 0.1)'
    };

    const chartData = {
      labels: data.map(item => item.label),
      datasets: [{
        label: title || 'Performance',
        data: data.map(item => item.value),
        backgroundColor: type === 'radar' 
          ? 'hsla(166, 76%, 46%, 0.2)'
          : data.map((item, index) => 
              item.color || Object.values(chartColors)[index % Object.values(chartColors).length]
            ),
        borderColor: type === 'radar' 
          ? chartColors.accent
          : data.map((item, index) => 
              item.color || Object.values(chartColors)[index % Object.values(chartColors).length]
            ),
        borderWidth: 2,
        tension: type === 'line' ? 0.4 : undefined,
        fill: type === 'line' ? false : undefined,
      }]
    };

    const options = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: chartColors.foreground,
            usePointStyle: true,
          }
        },
        tooltip: {
          backgroundColor: 'hsla(0, 0%, 0%, 0.8)',
          titleColor: chartColors.foreground,
          bodyColor: chartColors.foreground,
          borderColor: chartColors.muted,
          borderWidth: 1,
        }
      },
      scales: type === 'radar' ? {
        r: {
          beginAtZero: true,
          max: 100,
          grid: {
            color: chartColors.muted
          },
          pointLabels: {
            color: chartColors.foreground
          },
          ticks: {
            color: chartColors.foreground,
            backdropColor: 'transparent'
          }
        }
      } : {
        y: {
          beginAtZero: true,
          grid: {
            color: chartColors.muted
          },
          ticks: {
            color: chartColors.foreground
          }
        },
        x: {
          grid: {
            color: chartColors.muted
          },
          ticks: {
            color: chartColors.foreground
          }
        }
      }
    };

    chartInstance.current = new Chart(ctx, {
      type,
      data: chartData,
      options
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [data, type, title]);

  return (
    <div className="w-full" style={{ height: `${height}px` }}>
      <canvas ref={chartRef} data-testid="performance-chart" />
    </div>
  );
}
