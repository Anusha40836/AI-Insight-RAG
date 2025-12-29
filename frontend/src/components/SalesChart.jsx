import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";
import { Bar } from "react-chartjs-2";

// Register chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

// Explicit chart data (used for RAG later)
export const chartPayload = {
  chartId: "monthly-sales-v1",
  title: "Monthly Sales Overview",
  description: "Bar chart showing monthly sales performance",
  xAxis: {
    label: "Month",
    values: ["Jan", "Feb", "Mar", "Apr", "May"]
  },
  yAxis: {
    label: "Sales",
    unit: "Units",
    values: [120, 190, 300, 250, 220]
  }
};

const SalesChart = () => {
  const data = {
    labels: chartPayload.xAxis.values,
    datasets: [
      {
        label: chartPayload.yAxis.label,
        data: chartPayload.yAxis.values,
        backgroundColor: "rgba(53, 162, 235, 0.5)"
      }
    ]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "top"
      },
      title: {
        display: true,
        text: chartPayload.title
      }
    }
  };

  return <Bar data={data} options={options} />;
};

export default SalesChart;
