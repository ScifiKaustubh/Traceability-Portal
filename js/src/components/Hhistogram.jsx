import React, { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import axios from "axios";
import annotationPlugin from "chartjs-plugin-annotation";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  annotationPlugin
);

const Hhistogram = () => {
  const [chartData, setChartData] = useState(null);
  const [chartOptions, setChartOptions] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(
          "http://localhost:8080/internal/chart_histogram_plot",
          {
            params: {
              multigauge: "kln_mul_im_od",
              parameter: "d1",
              start_date: "2024-06-01",
              end_date: "2024-07-31",
            },
          }
        );

        const apiData = response.data;
        if (!apiData || apiData.length === 0)
          throw new Error("No data received");

        // Extract raw_data values
        const rawData = apiData.map((item) => item.raw_data).filter(Boolean);

        // Extract process limits (USL, LSL, CL)
        const usl = apiData[0]?.usl;
        const lsl = apiData[0]?.lsl;
        const cl = apiData[0]?.cl;

        // Determine min & max for binning
        const minVal = Math.min(...rawData);
        const maxVal = Math.max(...rawData);
        const binCount = apiData[0]?.bin_count || 10;
        const binSize = (maxVal - minVal) / binCount;

        // Create bins and labels
        const bins = Array(binCount).fill(0);
        const binLabels = [];
        for (let i = 0; i < binCount; i++) {
          binLabels.push((minVal + i * binSize).toFixed(3));
        }

        // Count occurrences in each bin
        rawData.forEach((value) => {
          const index = Math.min(
            binCount - 1,
            Math.floor((value - minVal) / binSize)
          );
          bins[index]++;
        });

        // Compute Gaussian Curve (Normal Distribution Approximation)
        const mean =
          rawData.reduce((sum, val) => sum + val, 0) / rawData.length;
        const variance =
          rawData.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) /
          rawData.length;
        const stdDev = Math.sqrt(variance);

        const gaussianCurve = binLabels.map((label) => {
          const x = parseFloat(label);
          const y =
            (1 / (stdDev * Math.sqrt(2 * Math.PI))) *
            Math.exp(-Math.pow(x - mean, 2) / (2 * variance));
          return y * rawData.length * binSize;
        });

        // Prepare chart data
        setChartData({
          labels: binLabels,
          datasets: [
            {
              type: "bar",
              label: "Frequency",
              data: bins,
              backgroundColor: "rgba(54, 162, 235, 0.6)",
              borderColor: "rgba(54, 162, 235, 1)",
              borderWidth: 1,
            },
            {
              type: "line",
              label: "Curve",
              data: gaussianCurve,
              borderColor: "red",
              borderWidth: 2,
              fill: false,
              pointRadius: 0,
            },
            {
              type: "line",
              label: "USL",
              data: new Array(binLabels.length).fill(null),
              borderColor: "green",
              borderWidth: 2,
              borderDash: [5, 5], // Dashed line
            },
            {
              type: "line",
              label: "LSL",
              data: new Array(binLabels.length).fill(null),
              borderColor: "blue",
              borderWidth: 2,
              borderDash: [5, 5],
            },
            {
              type: "line",
              label: "CL",
              data: new Array(binLabels.length).fill(null),
              borderColor: "orange",
              borderWidth: 2,
              borderDash: [5, 5],
            },
          ],
        });

        // Set chart options with vertical lines for USL, LSL, and CL
        setChartOptions({
          responsive: true,
          plugins: {
            title: {
              display: true,
              text: "Histogram with Specification Limits",
            },
            legend: { display: true },
            annotation: {
              annotations: {
                usl: {
                  type: "line",
                  xMin: usl,
                  xMax: usl,
                  borderColor: "green",
                  borderWidth: 2,
                  label: {
                    content: `USL (${usl})`,
                    enabled: true,
                    position: "top",
                    backgroundColor: "green",
                  },
                },
                lsl: {
                  type: "line",
                  xMin: lsl,
                  xMax: lsl,
                  borderColor: "blue",
                  borderWidth: 2,
                  label: {
                    content: `LSL (${lsl})`,
                    enabled: true,
                    position: "top",
                    backgroundColor: "blue",
                  },
                },
                cl: {
                  type: "line",
                  xMin: cl,
                  xMax: cl,
                  borderColor: "orange",
                  borderWidth: 2,
                  label: {
                    content: `CL (${cl}) `,
                    enabled: true,
                    position: "top",
                    backgroundColor: "orange",
                  },
                },
              },
            },
          },
        });

        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <p>Loading data...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div style={{ width: "700px", margin: "auto" }}>
      <h1>Histogram with Specification Limits</h1>
      <Bar data={chartData} options={chartOptions} />
    </div>
  );
};

export default Hhistogram;