import React, { useState, useEffect } from "react";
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
import { Line, Bar } from "react-chartjs-2";
import { Scatter } from "react-chartjs-2";
import annotationPlugin from "chartjs-plugin-annotation";
import axios from "axios";

// Register necessary Chart.js components and plugins
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  annotationPlugin,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LinearScale
);

const SPCpage = () => {
  const [startDate, setStartDate] = useState("2024-01-02");
  const [endDate, setEndDate] = useState("");
  const [selectedParameter, setSelectedParameter] = useState("d1");
  const [selectedMultigauge, setSelectedMultigauge] = useState("IM OD");
  const [chartsData, setChartsData] = useState({
    xbar: null,
    r: null,
    histogram_plot: null,
    scatter_plot: null,
  });
  const [selectedCharts, setSelectedCharts] = useState({
    xbar: false,
    r: false,
    histogram_plot: false,
    scatter_plot: false,
  });

  const formatDate = (date) => {
    const d = new Date(date);
    return d.toISOString().split("T")[0];
  };


  const fetchData = async (chartType) => {
    try {
      const response = await axios.get(
        `https://ktflkhedcesrv.kalyanicorp.com/internal/chart_${chartType}`,
        {
          params: {
            multigauge: selectedMultigauge,
            parameter: selectedParameter,
            start_date: formatDate(startDate),
            end_date: formatDate(endDate),
          },
        }
      );
      console.log(`key{${chartType} API Response:}`, response);
      if (response.data) {
        processChartData(chartType, response.data);
      }
    } catch (error) {
      console.error(`Error fetching ${chartType} data:`, error);
    }
  };

  const processChartData = (chartType, data) => {
    switch (chartType) {
      case "xbar":
        const xbarValues = data.map((item) => item.x_bar);
        const { lcl_x_bar, ucl_x_bar, lsl_x_bar, usl_x_bar, cp_x_bar, cpk_x_bar, pp_x_bar, ppk_x_bar, σ_x_bar } = data[0];
        setChartsData((prev) => ({
          ...prev,
          xbar: {
            labels: data.map((_, index) => `${index + 1}`),
            datasets: [
              {
                label: "X-Bar Values",
                data: xbarValues,
                borderColor: "teal",
                borderWidth: 2,
                pointRadius: 1,
              },
              {
                label: `LCL: ${lcl_x_bar}`,
                data: xbarValues.map(() => lcl_x_bar),
                borderColor: "red",
                pointRadius: 0,
                pointStyle: 'star',
                backgroundColor: "red",
                fill: false
              },
              {
                label: `UCL: ${ucl_x_bar}`,
                data: xbarValues.map(() => ucl_x_bar),
                borderColor: "orange",
                pointRadius: 0,
              },
              {
                label: `LSL: ${lsl_x_bar}`,
                data: xbarValues.map(() => lsl_x_bar),
                borderColor: "blue",
                pointRadius: 0,
              },
              {
                label: `USL: ${usl_x_bar}`,
                data: xbarValues.map(() => usl_x_bar),
                borderColor: "purple",
                pointRadius: 0,
              },
              {
                label: `CP: ${cp_x_bar}`,

              },
              {
                label: `CPK: ${cpk_x_bar}`,
                //data: xbarValues.map(() => cpk_x_bar),
              },
              {
                label: `PP: ${pp_x_bar}`,

              },
              {
                label: `PPK: ${ppk_x_bar}`,

              },
              {
                label: `σ:${σ_x_bar}`,

              },
              {
                label: "TEMP",
                //data: xbarValues.map(() => 1),
              }

            ],
          },
        }));
        break;

      case "r":
        const rValues = data.map((item) => parseFloat(item.r_bar));
        const lcl_r = parseFloat(data[0]?.lcl_r) || 0;
        const ucl_r = parseFloat(data[0]?.ucl_r) || 0;
        const { cp_r, cpk_r, pp_r, ppk_r, σ_r } = data[0];
        setChartsData((prev) => ({
          ...prev,
          r: {
            labels: data.map((_, index) => `${index + 1}`),
            datasets: [
              {
                label: "R-Bar Values",
                data: rValues,
                borderColor: "teal",
                borderWidth: 2,
              },
              {
                label: `LCL: ${lcl_r}`,
                data: rValues.map(() => lcl_r),
                borderColor: "red",
                pointRadius: 0,
              },
              {
                label: `UCL: ${ucl_r}`,
                data: rValues.map(() => ucl_r),
                borderColor: "orange",
                pointRadius: 0,
              },
              {
                label: `CP: ${cp_r}`,

              },
              {
                label: `CPK: ${cpk_r}`,
              },
              {
                label: `PP: ${pp_r}`,

              },
              {
                label: `PPK: ${ppk_r}`,

              },
              {
                label: `σ : ${σ_r}`,
              },
              {
                label: "TEMP",
                //data: xbarValues.map(() => 1),
              },
            ],
          },
        }));
        break;

      case "histogram_plot":
        // Function to calculate histogram bins and centers
        const RawData = data.map(item => item.raw_data).filter(val => !isNaN(val));
        if (RawData.length === 0) {
          console.warn("No valid raw_data found!");
          return;
        }
        const maxValue = Math.max(...RawData);
        const minValue = Math.min(...RawData);
        const binCount = data[0].bin_count ? Math.round(data[0].bin_count) : 10;
        console.log("Bin Count:", binCount);
        console.log("bincount", binCount);
        const binSize = (maxValue - minValue) / binCount;
        console.log("Min Value:", minValue, "Max Value:", maxValue, "Bin Size:", binSize);

        const mean = RawData.reduce((sum, Value) => sum + Value, 0) / RawData.length;
        console.log("mean", mean);

        const sd = Math.sqrt(RawData.reduce((sum, value) => sum + Math.pow(value - mean, 2), 0) / RawData.length);

        if (isNaN(mean) || isNaN(sd) || sd === 0) {
          console.error("Invalid mean or standard deviation");
          return;
        }
        let bins = new Array(binCount).fill(0);
        RawData.forEach(value => {
          const binIndex = Math.min(
            binCount - 1,
            Math.floor((value - minValue) / binSize)
          );
          bins[binIndex]++;
        });

        const labels = Array.from({ length: binCount }, (_, index) =>
          (minValue + index * binSize).toFixed(3)
        );

        const numCurvePoints = 100; // 📈 Increase for smoothness
        const smoothXValues = Array.from({ length: numCurvePoints }, (_, index) =>
          (minValue + (index / (numCurvePoints - 1)) * (maxValue - minValue))
        );

        const normdist = smoothXValues.map(x => {
          x = parseFloat(x);
          if (isNaN(x)) return 0;
          return (
            (1 / (sd * Math.sqrt(2 * Math.PI))) *
            Math.exp(-0.5 * Math.pow((x - mean) / sd, 2))
          );
        });

        console.log("normal dist", normdist);

        const maxHistogramHeight = Math.max(...bins);
        const maxBellCurveHeight = Math.max(...normdist);
        const scaledBellCurve = normdist.map(
          y => (y / maxBellCurveHeight) * maxHistogramHeight
        );

        const usl = data[0]?.usl || 0;
        const lsl = data[0]?.lsl || 0;
        const { cp, cpk, pp, ppk, σ } = data[0];

        if (usl === lsl) {
          console.warn("USL and LSL values are the same, which may cause overlap.");
        }

        // Create the USL and LSL lines as vertical lines with the correct x and y values
        const uslLine = [
          { x: usl, y: 0 },
          { x: usl, y: maxHistogramHeight }
        ];

        const lslLine = [
          { x: lsl, y: 0 },
          { x: lsl, y: maxHistogramHeight }
        ];

        // Update the charts data
        setChartsData((prev) => ({
          ...prev,
          histogram_plot: {
            labels,
            datasets: [
              {
                label: "Histogram",
                data: bins,
                backgroundColor: "rgba(75, 192, 192, 0.2)",
                borderColor: "rgba(75, 192, 192, 1)",
                borderWidth: 1,
              },
              {
                type: "line",
                label: "Bell Curve",
                data: scaledBellCurve,
                backgroundColor: "rgba(255, 99, 132, 0.2)",
                borderColor: "rgba(255, 99, 132, 1)",
                borderWidth: 1,
                pointRadius: 0,
                tension: 0.2,
              },
              {
                // USL vertical line
                type: "line",
                label: `USL: ${usl}`,
                data: uslLine,
                backgroundColor: "rgba(255, 99, 132, 0.2)",
                borderColor: "rgba(255, 99, 132, 1)",
                borderWidth: 2,
                borderDash: [5, 5],
                pointRadius: 0,
                fill: false,
                tension: 0,
              },
              {
                // LSL vertical line
                type: "line",
                label: `LSL: ${lsl}`,
                data: lslLine,
                backgroundColor: "rgba(7, 65, 165, 0.28)",
                borderColor: "rgba(75, 192, 192, 1)",
                borderWidth: 2,
                pointRadius: 0,
                fill: false,
                tension: 0,
              },
              {
                label: `CP: ${cp}`,

              },
              {
                label: `CPK: ${cpk}`,

              },
              {
                label: `PP: ${pp}`,

              },
              {
                label: `PPK: ${ppk}`,

              },
              {
                label: `σ:${σ}`,

              },
              {
                label: "TEMP",
                //data: xbarValues.map(() => 1),
              },
            ],
          },
        }));

        break;


      case "scatter_plot":
        // const scatterValues = data.map((item, index) => ({
        //   x: index + 1,
        //   y: item.d1 ?? 0,
        // }));
        const { cp_s, cpk_s, pp_s, ppk_s, σ_s } = data[0];
        console.log("CP", { cp_s });
        setChartsData((prev) => ({
          ...prev,
          scatter_plot: {
            datasets: [
              {
                label: "Scatter Plot",
                data: data.map((item, index) => ({
                  x: index + 1,
                  y: item.d1 ?? 0
                })),
                borderColor: "green",
                borderWidth: 2,
              },
              {
                label: `CP: ${cp_s}`,

              },
              {
                label: `CPK: ${cpk_s}`,

              },
              {
                label: `PP: ${pp_s}`,

              },
              {
                label: `PPK: ${ppk_s}`,

              },
              {
                label: `σ :${σ_s}`,

              },
              {
                label: "TEMP",
                //data: xbarValues.map(() => 1),
              },
            ],
          },
        }));
        break;

      default:
        break;
    }
  };

  const handleChartSelectionChange = (chartName) => {
    setSelectedCharts((prevState) => ({
      ...prevState,
      [chartName]: !prevState[chartName],
    }));
  };

  // Event Listener For parameter Second dropdown
  const handleParameterChange = (e) => {
    setSelectedParameter(e.target.value);
  };
  // Event Listener For multiguage First dropdown
  const handleSelectedmultiguage = (e) => {
    setSelectedMultigauge(e.target.value);
    setSelectedParameter("");
  };

  useEffect(() => {
    Object.keys(selectedCharts).forEach((chartType) => {
      if (selectedCharts[chartType]) {
        fetchData(chartType);
      }
    });
  }, [
    selectedCharts,
    startDate,
    endDate,
    selectedMultigauge,
    selectedParameter,
  ]);

  return (
    <div>
      <h1>Kalyani Transmission Technology</h1>
      {/* First Dropdown of multiguages   */}
      <div className="form-container">
        <div className="styles.form-group">
          <label htmlFor="multigauge" className="form-label">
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
          <label htmlFor="parameter">Select Parameter:</label>
          <select value={selectedParameter} onChange={handleParameterChange}>
            <option value="">Select Parameter</option>
            {selectedMultigauge === "kln_mul_im_od" && (
              <>
                <option key="d1" value="d1">
                  OD4 35.0 OVAL
                </option>
                <option key="d2">OD4 35.0 OVAL</option>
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
                <option key="d1" value="d1">
                  ID1 R/O
                </option>
                <option key="d2" value="d2">
                  SC04 OD1 L1 40.021
                </option>
                <option key="d3" value="d3">
                  SC04 OD1 L2 40.021
                </option>
                <option key="d4" value="d4">
                  OD1 R/O
                </option>
                <option key="d5" value="d5">
                  OD1 CYLIDRICITY
                </option>
                <option key="d6" value="d6">
                  Od7 47.5 MM
                </option>
                <option key="d7" value="d7">
                  OD3 41.8 MM
                </option>
                <option key="d8" value="d8">
                  OD4 47.5 MM
                </option>
                <option key="d9" value="d9">
                  SC07 OD5 L1 40.0 MM
                </option>
                <option key="d10" value="d10">
                  SC07 OD5 L2 40.0 MM
                </option>
                <option key="d11" value="d11">
                  OD5 R/O
                </option>
                <option key="d12" value="d12">
                  SC05 OD6 28.475 MM
                </option>
                <option key="d13" value="d13">
                  SC06 OD6 R/O OF 28.475
                </option>
                <option key="d14" value="d14">
                  OD7 23.0 MM
                </option>
                <option key="d15" value="d15">
                  Id16 R/O
                </option>
                <option key="d16" value="d16">
                  DIST1 31.0 MM
                </option>
                <option key="d17" value="d17">
                  DIST2 18.5 MM
                </option>
                <option key="d18" value="d18">
                  Id19 R/O
                </option>
                <option key="d19" value="d19">
                  DIST3 59.5 MM
                </option>
                <option key="d20" value="d20">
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
                  {" "}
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
          <label htmlFor="startDate">Start Date:</label>
          <input
            type="date"
            id="startDate"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <label htmlFor="endDate">End Date:</label>
          <input
            type="date"
            id="endDate"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>

      <div className="form-group">
        <span>Select Charts:</span>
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

      {/* Second Dropdown of multiguages   */}

      <div style={{ width: "80%", margin: "0 auto" }}>
        {selectedCharts.xbar && chartsData.xbar && (
          <Line data={chartsData.xbar} />
        )}
        {selectedCharts.r && chartsData.r && <Line data={chartsData.r} />}
        {selectedCharts.histogram_plot && chartsData.histogram_plot && (
          <Bar data={chartsData.histogram_plot} />
        )}
        {selectedCharts.scatter_plot && chartsData.scatter_plot && (
          <Scatter data={chartsData.scatter_plot} />
        )}
      </div>
    </div>
  );
};
export default SPCpage;
