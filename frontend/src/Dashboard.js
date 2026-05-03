import React, { useEffect, useState } from "react";
import axios from "axios";
import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  ArcElement
);

export default function Dashboard() {
  const [data, setData] = useState([]);
  const [selectedHotel, setSelectedHotel] = useState("");
  console.log("Dashboard data:", data);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const res = await axios.get("http://localhost:5000/complaints");
    setData(res.data);
  };

  // Get unique hotels
  const hotels = [...new Set(data.map((c) => c.hotel)
    .filter((h) => h && h.trim() !== ""))];

  // Filter data based on selected hotel
  const filtered = selectedHotel
    ? data.filter((c) => c.hotel === selectedHotel)
    : data;

  // CATEGORY COUNT
  const categoryCount = {};
  filtered.forEach((c) => {
    categoryCount[c.category] = (categoryCount[c.category] || 0) + 1;
  });

  // PRIORITY COUNT
  const priorityCount = {};
  filtered.forEach((c) => {
    priorityCount[c.priority] = (priorityCount[c.priority] || 0) + 1;
  });

  // SENTIMENT COUNT
  const sentimentCount = {};
  filtered.forEach((c) => {
    sentimentCount[c.sentiment] =
      (sentimentCount[c.sentiment] || 0) + 1;
  });
  
  return (
    <div className="mt-8">

      {/* FILTER */}
      <div className="mb-4">
        <select
          className="border p-2 rounded"
          onChange={(e) => setSelectedHotel(e.target.value)}
        >
          <option value="">All Hotels</option>
          {hotels.map((h, i) => (
            <option key={i} value={h}>
              {h}
            </option>
          ))}
        </select>
      </div>

      {/* CATEGORY CHART */}
      <div className="bg-white p-4 rounded shadow mb-6">
        <h2 className="text-lg font-semibold mb-2">
          Complaints by Category
        </h2>
        <Bar
          data={{
            labels: Object.keys(categoryCount),
            datasets: [
              {
                label: "Count",
                data: Object.values(categoryCount),
              },
            ],
          }}
        />
      </div>

      {/* PRIORITY CHART */}
      <div className="bg-white p-4 rounded shadow mb-6">
        <h2 className="text-lg font-semibold mb-2">
          Priority Distribution
        </h2>
        <Pie
          data={{
            labels: Object.keys(priorityCount),
            datasets: [
              {
                data: Object.values(priorityCount),
              },
            ],
          }}
        />
      </div>

      {/* SENTIMENT CHART */}
      <div className="bg-white p-4 rounded shadow">
        <h2 className="text-lg font-semibold mb-2">
          Sentiment Analysis
        </h2>
        <Pie
          data={{
            labels: Object.keys(sentimentCount),
            datasets: [
              {
                data: Object.values(sentimentCount),
              },
            ],
          }}
        />
      </div>

    </div>
  );
}