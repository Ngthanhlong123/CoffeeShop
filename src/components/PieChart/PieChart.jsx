import React from "react";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";
import styles from "./PieChart.module.css";

ChartJS.register(ArcElement, Tooltip, Legend, ChartDataLabels);

const PieChart = ({
  labels = [],
  data = [],
  title = "Biểu đồ",
  colors = [
    "rgba(255, 99, 132, 0.9)",
    "rgba(54, 162, 235, 0.9)",
    "rgba(255, 206, 86, 0.9)",
    "rgba(75, 192, 192, 0.9)",
  ],
  width = 380,
  height = 380,
}) => {
  const chartData = {
    labels,
    datasets: [
      {
        data,
        backgroundColor: colors,
        borderColor: "#fff",
        borderWidth: 3,
        hoverOffset: 20,
      },
    ],
  };

  const total = data.reduce((a, b) => a + b, 0);

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          color: "#333",
          font: {
            size: 14,
            weight: "600",
          },
        },
      },
      tooltip: {
        backgroundColor: "#333",
        titleFont: { size: 14 },
        bodyFont: { size: 13 },
        callbacks: {
          label: function (context) {
            const value = context.raw;
            const percent = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
            return `${context.label}: ${value} (${percent}%)`;
          },
        },
      },
      datalabels: {
        color: "#fff",
        formatter: (value) =>
          total > 0 ? `${((value / total) * 100).toFixed(1)}%` : "0%",
        font: { weight: "bold", size: 13 },
        textShadowColor: "#000",
        textShadowBlur: 4,
      },
    },
  };

  return (
    <div className={styles.wrapper}>
      <h3 className={styles.title}>{title}</h3>

      <div
        className={styles.chartContainer}
        style={{ width: `${width}px`, height: `${height}px` }}
      >
        <Pie data={chartData} options={options} />
      </div>
    </div>
  );
};

export default PieChart;
