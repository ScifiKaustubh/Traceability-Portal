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

const IncomingInspectionPage = () => {
  const [chartData, setChartData] = useState(null);
  const [chartOptions, setChartOptions] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [startDate, setStartDate] = useState("2024-01-02");
  const [endDate, setEndDate] = useState("");
  const [selectedParameter, setSelectedParameter] = useState("d1");
  const [selectedMultigauge, setSelectedMultigauge] = useState("IM OD");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(
          "http://localhost:8080/internal/chart_histogram_plot",
          {
            params: {
              multigauge: selectedMultigauge,
              parameter: selectedParameter,
              start_date: startDate,
              end_date: endDate,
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
  const handleSelectedmultiguage = (e) => {
    setSelectedMultigauge(e.target.value);
    setSelectedParameter("");
  };

  return (
    <div style={{ width: "700px", margin: "auto" }}>
      <div className="form-containerr">
        <div className="styles.form-groupp">
          <label htmlFor="multigauge" className="form-labell">
            Select Multigauge:
          </label>
          <select
            id="multigauge"
            className="form-select"
            onChange={handleSelectedmultiguage}
            value={selectedMultigauge}
          >
            <option value="">Select Multigauge</option>
            <option value="kln_mul_im_od">IM OD</option>
            <option value="kln_mul_im_pcd">IM PCD</option>
            <option value="kln_input_mul_od">Input Pinion OD</option>
            <option value="kln_input_mul_pcd">Input Pinion PCD</option>
            <option value="kln_mul_intermediate_od_grt_1">
              Inter OD grt-1
            </option>
            <option value="kln_mul_intermediate_od_grt_2">
              Inter OD grt-2
            </option>
            <option value="kln_mul_pm_od">PM OD</option>
            <option value="kln_mul_pm_pcd">PM PCD</option>
          </select>
        </div>
        <div>
          <label htmlFor="parameter" className="form-labell">
            Select Parameter:
          </label>
          <select value={selectedParameter} onChange={handleParameterChange}>
            <option value="">Select Parameter</option>
            {selectedMultigauge === "kln_mul_im_od" && (
              <>
                <option key="d1" value="d1">
                  OD4 35.0 OVAL
                </option>
                <option key="d2" value="d2">
                  OD4 35.0 OVAL
                </option>
                <option key="d3" value="d3">
                  OD2 45.0 AT L1
                </option>
                <option key="d4" value="d4">
                  OD2 45.0 AT L1 R/O
                </option>
                <option key="d5" value="d5">
                  OD1 40.0 AT L1
                </option>
                <option key="d6" value="d6">
                  OD1 39.0 R/O
                </option>
                <option key="d7" value="d7">
                  OD1 39.0 CYL
                </option>
                <option key="d8" value="d8">
                  OD2 45.0 AT L2
                </option>
                <option key="d9" value="d9">
                  OD2 45.0 AT L2 R/O
                </option>
                <option key="d10" value="d10">
                  OD2 45.0 AT L3
                </option>
                <option key="d11" value="d11">
                  OD2 45.0 AT L3 R/O
                </option>
                <option key="d12" value="d12">
                  OD3 39.0 AT L1
                </option>
                <option key="d13" value="d13">
                  OD3 39.0 AT L1 OVAL
                </option>
                <option key="d14" value="d14">
                  OD3 39.0 AT L2
                </option>
                <option key="d15" value="d15">
                  OD3 39.0 R/O
                </option>
                <option key="d16" value="d16">
                  OD4 35.0
                </option>
                <option key="d17" value="d17">
                  OD4 35.0 R/O
                </option>
                <option key="d18" value="d18">
                  ID1 28.5 AT L1
                </option>
                <option key="d19" value="d19">
                  ID1 28.5 AT L2
                </option>
                <option key="d20" value="d20">
                  ID1 28.0 R/O
                </option>
                <option key="d21" value="d21">
                  ID1 28.0 R/O
                </option>
                <option key="d22" value="d22">
                  ID2 28.0 AT L1
                </option>
                <option key="d23" value="d23">
                  ID1 28.5 AT L2
                </option>

                <option key="d24" value="d24">
                  DIST2 65.9
                </option>
                <option key="d25" value="d25">
                  R/O OF FACE P27
                </option>
                <option key="d26" value="d26">
                  DIST1 170.0
                </option>
              </>
            )}
            {selectedMultigauge === "kln_mul_im_pcd" && (
              <>
                <option key="d1" value="d1">
                  PCD R/O
                </option>
                <option key="d2" value="d2">
                  DIP 22.788
                </option>
              </>
            )}
            {selectedMultigauge === "kln_input_mul_od" && (
              <>
                <option key="d1" value="d1">
                  ID1 29.250 MM
                </option>
                <option key="d1" value="d2">
                  ID1 R/O
                </option>
                <option key="d2" value="d3">
                  SC04 OD1 L1 40.021
                </option>
                <option key="d3" value="d4">
                  SC04 OD1 L2 40.021
                </option>
                <option key="d4" value="d5">
                  OD1 R/O
                </option>
                <option key="d5" value="d6">
                  OD1 CYLIDRICITY
                </option>
                <option key="d6" value="d7">
                  Od7 47.5 MM
                </option>
                <option key="d7" value="d8">
                  OD3 41.8 MM
                </option>
                <option key="d8" value="d9">
                  OD4 47.5 MM
                </option>
                <option key="d9" value="d10">
                  SC07 OD5 L1 40.0 MM
                </option>
                <option key="d10" value="d11">
                  SC07 OD5 L2 40.0 MM
                </option>
                <option key="d11" value="d12">
                  OD5 R/O
                </option>
                <option key="d12" value="d13">
                  SC05 OD6 28.475 MM
                </option>
                <option key="d13" value="d14">
                  SC06 OD6 R/O OF 28.475
                </option>
                <option key="d14" value="d15">
                  OD7 23.0 MM
                </option>
                <option key="d15" value="d16">
                  Id16 R/O
                </option>
                <option key="d16" value="d17">
                  DIST1 31.0 MM
                </option>
                <option key="d17" value="d18">
                  DIST2 18.5 MM
                </option>
                <option key="d18" value="d19">
                  Id19 R/O
                </option>
                <option key="d19" value="d20">
                  DIST3 59.5 MM
                </option>
                <option key="d20" value="d21">
                  SC13 DIST4 105.5 MM
                </option>
                <option key="d21" value="d22">
                  DIST5 123.5 MM
                </option>
                <option key="d23" value="d23">
                  R/O FACE D P27
                </option>
                <option key="d24" value="d24">
                  R/O FACE E P28
                </option>
                <option key="d25" value="d25">
                  R/O TAPER FC P29
                </option>
                <option key="d26" value="d26">
                  R/O FC C P24
                </option>
              </>
            )}
            {selectedMultigauge === "kln_input_mul_pcd" && (
              <>
                <option key="d1" value="d1">
                  TCE
                </option>
                <option key="d2" value="d2">
                  TTCE
                </option>
                <option key="d3" value="d3">
                  FR
                </option>
                <option key="d4" value="d4">
                  Calculated DOP
                </option>
                <option key="d5" value="d5">
                  PCD
                </option>
                <option key="d6" value="d6">
                  Calculated DOP
                </option>
                <option key="d7" value="d7">
                  OD 41.4 MM
                </option>
              </>
            )}
            {selectedMultigauge === "kln_mul_intermediate_od_grt_1" && (
              <>
                <option key="d1" value="d1">
                  OD1 L1
                </option>
                <option key="d2" value="d2">
                  OD1 L2
                </option>
                <option key="d3" value="d3">
                  OD1 CYLINDRICITY
                </option>
                <option key="d4" value="d4">
                  OD2 L2
                </option>
                <option key="d5" value="d5">
                  OD2 R/O L1
                </option>
                <option key="d6" value="d6">
                  OD2 R/O L2
                </option>
                <option key="d7" value="d7">
                  OD 41.4 MM
                </option>
                <option key="d8" value="d8">
                  TCE 110T
                </option>
                <option key="d9" value="d9">
                  TTCE 110T
                </option>
                <option key="d7" value="d7">
                  FR 110T
                </option>
                <option key="d7" value="d7">
                  OBD
                </option>
                <option key="d7" value="d7">
                  TCE 25T
                </option>
                <option key="d7" value="d7">
                  TTCE 25T
                </option>
                <option key="d7" value="d7">
                  FR 25T
                </option>
                <option key="d7" value="d7">
                  OBD
                </option>
              </>
            )}
            {selectedMultigauge === "kln_mul_intermediate_od_grt_2" && (
              <>
                <option key="d1" value="d1">
                  OD1 L1
                </option>
                <option key="d2" value="d2">
                  OD1 L2
                </option>
                <option key="d3" value="d3">
                  OD1 CYLINDRICITY
                </option>
                <option key="d4" value="d4">
                  OD2 L2
                </option>
                <option key="d5" value="d5">
                  OD2 R/O L1
                </option>
                <option key="d6" value="d6">
                  OD2 R/O L2
                </option>
                <option key="d7" value="d7">
                  OD 41.4 MM
                </option>
                <option key="d8" value="d8">
                  TCE 110T
                </option>
                <option key="d9" value="d9">
                  TTCE 110T
                </option>
                <option key="d7" value="d7">
                  FR 110T
                </option>
                <option key="d7" value="d7">
                  OBD
                </option>
                <option key="d7" value="d7">
                  TCE 25T
                </option>
                <option key="d7" value="d7">
                  TTCE 25T
                </option>
                <option key="d7" value="d7">
                  FR 25T
                </option>
                <option key="d7" value="d7">
                  OBD
                </option>
              </>
            )}
            {selectedMultigauge === "kln_mul_pm_od" && (
              <>
                <option key="d1" value="d1">
                  OD1 39.0 AT L1
                </option>
                <option key="d2" value="d2">
                  OD1 39.0 AT L2
                </option>
                <option key="d3" value="d3">
                  OD1 39.0 R/O
                </option>
                <option key="d4" value="d4">
                  OD1 39.0 CYL
                </option>
                <option key="d5" value="d5">
                  OD2 45.0 AT L1
                </option>
                <option key="d6" value="d6">
                  OD2 45.0 AT L1 R/O
                </option>
                <option key="d7" value="d7">
                  OD2 45.0 AT L2
                </option>
                <option key="d8" value="d8">
                  OD2 45.0 AT L2 R/O
                </option>
                <option key="d9" value="d9">
                  OD2 45.0 AT L3
                </option>
                <option key="d10" value="d10">
                  OD2 45.0 AT L3 R/O
                </option>
                <option key="d11" value="d11">
                  OD3 39.0 AT L1
                </option>
                <option key="d12" value="d12">
                  OD3 39.0 AT L1 OVAL
                </option>
                <option key="d13" value="d13">
                  OD3 39.0 AT L2
                </option>
                <option key="d14" value="d14">
                  OD3 39.0 R/O
                </option>
                <option key="d15" value="d15">
                  OD4 35.0
                </option>
                <option key="d16" value="d16">
                  OD4 35.0 OVAL
                </option>
                <option key="d17" value="d17">
                  OD4 35.0 R/O
                </option>
                <option key="d18" value="d18">
                  ID1 28.5 AT L1
                </option>
                <option key="d19" value="d19">
                  ID1 28.5 AT L2
                </option>
                <option key="d20" value="d20">
                  ID1 28.0 R/O
                </option>
                <option key="d21" value="d21">
                  ID2 28.0 AT L1
                </option>
                <option key="d22" value="d22">
                  ID2 28.0 AT L2
                </option>
                <option key="d23" value="d23">
                  DIST2 65.9
                </option>
                <option key="d24" value="d24">
                  R/O OF FACE P27
                </option>
                <option key="d25" value="d25">
                  DIST1 170.0
                </option>
              </>
            )}
            {selectedMultigauge === "kln_mul_pm_pcd" && (
              <>
                <option key="d1" value="d1">
                  PCD R/O
                </option>
                <option key="d2" value="d2">
                  DIP 22.788
                </option>
              </>
            )}
          </select>
        </div>
        <div className="date-group">
          <label htmlFor="startDate" className="form-labell">
            Start Date:
          </label>
          <input
            type="date"
            id="startDate"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <label htmlFor="endDate" className="form-labell">
            End Date:
          </label>
          <input
            type="date"
            id="endDate"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <div className="form-groupp">
          Select Charts:
          {Object.keys(selectedCharts).map((chartType) => (
            <label key={chartType}>
              <input
                type="checkbox"
                checked={selectedCharts[chartType]}
                onChange={() => handleChartSelectionChange(chartType)}
              />
              {chartType.replace("_", " ").toUpperCase()} Chart
            </label>
          ))}
        </div>
        <div className="button-container">
          <button className="apply-filter-btn" onClick={applyFilters}>
            Submit
          </button>
          <button onClick={generatePDF}>Download PDF</button>
        </div>
      </div>
      <h1>Histogram with Specification Limits</h1>
      <Bar data={chartData} options={chartOptions} />
    </div>
  );
};

export default IncomingInspectionPage;
