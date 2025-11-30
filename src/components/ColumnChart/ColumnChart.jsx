import React from "react";
import { Bar } from "react-chartjs-2";
import ChartDataLabels from "chartjs-plugin-datalabels";
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
} from "chart.js";
import styles from "./ColumnChart.module.css";

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale, ChartDataLabels);

// ======= GRAY PALETTE =======
const PALETTES = {
  grayscale: {
    bars: ["#1A1A1A", "#2C2C2C", "#4B4B4B", "#6E6E6E", "#A0A0A0"],
    hovers: ["#2C2C2C", "#3A3A3A", "#5A5A5A", "#7A7A7A", "#BEBEBE"],
    stroke: "#333333",
  },
};

const ColumnChart = ({
  title = "Thống kê sản phẩm bán chạy",
  labels = [],
  data = [],
  theme = "grayscale",
}) => {
  const total = data.reduce((s, v) => s + (+v || 0), 0);
  const pal = PALETTES[theme] ?? PALETTES.grayscale;

  const bars = pal.bars.slice(0, data.length);
  const hovers = pal.hovers.slice(0, data.length);

  const chartData = {
    labels,
    datasets: [
      {
        label: title,
        data,
        backgroundColor: bars,
        hoverBackgroundColor: hovers,
        borderColor: pal.stroke,
        borderWidth: 1.2,
        borderRadius: 8,
        borderSkipped: false,
        barThickness: 42,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#1A1A1A",
        titleColor: "#EDEDED",
        bodyColor: "#E0E0E0",
        borderColor: "#2C2C2C",
        borderWidth: 1,
        padding: 10,
        callbacks: {
          label: (ctx) => {
            const value = ctx.raw ?? 0;
            const pct = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
            return `${ctx.label}: ${value} (${pct}%)`;
          },
        },
      },
      datalabels: {
        anchor: "end",
        align: "top",
        offset: 6,
        color: "#333",
        font: { weight: "bold", size: 12 },
        formatter: (v) =>
          total > 0 ? `${((v / total) * 100).toFixed(1)}%` : "0%",
      },
    },
    layout: { padding: { top: 30, bottom: 10 } },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          color: "#4D4D4D",
          font: { size: 13, weight: "600" },
        },
      },
      y: {
        beginAtZero: true,
        grid: { color: "rgba(0,0,0,0.08)" },
        ticks: { color: "#6B6B6B", font: { size: 12 } },
      },
    },
  };

  return (
    <div>
      <div className={styles.chartTitle}>
        {title}
        <i style={{marginLeft: 6, fontSize: 18}} className="fa-solid fa-crown"></i>
      </div>
      <div className={styles.chartWrapper}>
        <div className={styles.chartContainer}>
          <Bar data={chartData} options={options} />
        </div>
      </div>
    </div>
  );
};

export default ColumnChart;
