import React, { useEffect, useRef } from "react";
import { Chart } from "chart.js/auto";

const ChartComponent = ({ labels, data, color = "#6c5ce7" }) => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  useEffect(() => {
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    chartInstance.current = new Chart(chartRef.current, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "VNĐ",
            data,
            borderColor: color,
            borderWidth: 3,
            pointBackgroundColor: "#fff",
            pointBorderColor: color,
            pointRadius: 6,
            pointHoverRadius: 8,
            fill: true,
            tension: 0.4,
            backgroundColor: (context) => {
              const chart = context.chart;
              const { ctx, chartArea } = chart;
              if (!chartArea) return null;
              const gradient = ctx.createLinearGradient(
                0,
                chartArea.bottom,
                0,
                chartArea.top
              );
              gradient.addColorStop(0, `${color}00`); // trong suốt
              gradient.addColorStop(1, `${color}4D`); // mờ mờ
              return gradient;
            },
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#fff",
            titleColor: "#333",
            bodyColor: "#000",
            bodyFont: { weight: "bold" },
            padding: 12,
            displayColors: false,
            borderColor: color,
            borderWidth: 1,
            callbacks: {
              label: (context) => `${context.parsed.y.toLocaleString()} VNĐ`,
            },
          },
          datalabels: {
            display: false, // 👈 tắt datalabels cho line chart
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#999", font: { size: 14 } },
          },
          y: {
            grid: { color: "rgba(200,200,200,0.2)" },
            ticks: { color: "#999", font: { size: 14 } },
            beginAtZero: true,
          },
        },
      },
    });

    return () => {
      chartInstance.current.destroy();
    };
  }, [labels, data, color]);

  return <canvas ref={chartRef} style={{ width: "100%", height: "300px" }} />;
};

export default ChartComponent;
