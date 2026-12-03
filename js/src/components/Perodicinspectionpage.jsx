import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Line } from "react-chartjs-2";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import "./Perodicinspectionpage.css";
import { Chart, registerables } from "chart.js";

Chart.register(...registerables);
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

axios.defaults.timeout = 120000;
const dataKeys = [
  "fHb L1", "fHb R1", "fHb L2", "fHb R2", "fHb L3", "fHb R3",
  "fHb L4", "fHb R4", "fHb L5", "fHb R5", "fHb L6", "fHb R6",
  "fHbm L", "fHbm R", "fHb L max", "fHb R max", "fHb L min", "fHb R min",
  "Fb L1", "Fb R1", "Fb L2", "Fb R2", "Fb L3", "Fb R3",
  "Fb L4", "Fb R4", "Fb L5", "Fb R5", "Fb L6", "Fb R6",
  "Fb m L", "Fb m R", "Fb L max", "Fb R max", "Fb L min", "Fb R min",
  "ffb L1", "ffb R1", "ffb L2", "ffb R2", "ffb L3", "ffb R3",
  "ffb L4", "ffb R4", "ffb L5", "ffb R5", "ffb L6", "ffb R6",
  "ffbm L", "ffbm R", "ffb L max", "ffb R max", "ffb L min", "ffb R min",
  "Cb L1", "Cb R1", "Cb L2", "Cb R2", "Cb L3", "Cb R3",
  "Cb L4", "Cb R4", "Cb L5", "Cb R5", "Cb L6", "Cb R6",
  "Cbm L", "Cbm R", "Cb L max", "Cb R max", "Cb L min", "Cb R min",
  "fHa L1", "fHa R1", "fHa L2", "fHa R2", "fHa L3", "fHa R3",
  "fHa L4", "fHa R4", "fHa L5", "fHa R5", "fHa L6", "fHa R6",
  "fHam L", "fHam R", "fHa L max", "fHa R max", "fHa L min", "fHa R min",
  "Fa L1", "Fa R1", "Fa L2", "Fa R2", "Fa L3", "Fa R3",
  "Fa L4", "Fa R4", "Fa L5", "Fa R5", "Fa L6", "Fa R6",
  "Fa m L", "Fa m R", "Fa L max", "Fa R max", "Fa L min", "Fa R min",
  "ffa L1", "ffa R1", "ffa L2", "ffa R2", "ffa L3", "ffa R3",
  "ffa L4", "ffa R4", "ffa L5", "ffa R5", "ffa L6", "ffa R6",
  "ffam L", "ffam R", "ffa L max", "ffa R max", "ffa L min", "ffa R min",
  "Ca L1", "Ca R1", "Ca L2", "Ca R2", "Ca L3", "Ca R3",
  "Ca L4", "Ca R4", "Ca L5", "Ca R5", "Ca L6", "Ca R6",
  "Cam L", "Cam R", "Ca L max", "Ca R max", "Ca L min", "Ca R min",
  "fKo L1", "fKo R1", "fKo L2", "fKo R2", "fKo L3", "fKo R3",
  "fKo L4", "fKo R4", "fKo L5", "fKo R5", "fKo L6", "fKo R6",
  "fKo m L", "fKo m R", "fKo L max", "fKo R max", "fKo L min", "fKo R min",
  "Fuß m", "Fuß max", "Fuß min", "Kopf m", "Kopf max", "Kopf min",
  "Root m", "Root max", "Root min", "Tip m", "Tip max", "Tip min",
  "Fp L", "Fp R", "Fpz/8 L", "Fpz/8 R", "Fr", "Rs",
  "MdK", "MdKmin", "MdKmax", "WK", "WKmin", "WKmax",
  "sn", "smin", "smax", "Fre",
];

const Perodicinspectionpage = () => {
  const containerRef = useRef(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [machine, setMachine] = useState("");
  const [lineName, setLineName] = useState("");
  const [machines] = useState(["R1", "R4", "R5", "R6", "R8", "R9"]);
  const [isLoading, setIsLoading] = useState(false);
  const [shouldFetch, setShouldFetch] = useState(false);
  const [searchOrderNo, setSearchOrderNo] = useState("");
  const [filteredData, setFilteredData] = useState([]);
  const [searchMode, setSearchMode] = useState(false);
  const [foundLineName, setFoundLineName] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(50);
  const [selectedParam, setSelectedParam] = useState(null);
  const [showOnlyWithinTolerance] = useState(true);
  const chartCanvasRef = useRef(null);
  const startDateRef = useRef(null);
  const endDateRef = useRef(null);

  // Modal state
  const [modalData, setModalData] = useState(null);
  // Ref to store mapping from chart index -> original data index (for within‑tolerance points)
  const chartIndexMappingRef = useRef([]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const apiMapping = {
    "Intermediate Rev. _D_": "gmm_intermediate_rev_d",
    "Intermediate Rev. _F_": "gmm_intermediate_rev_f",
    "Intermediate Rev. _H_": "gmm_intermediate_rev_h",
    "Intermediate Rev. _I_": "gmm_intermediate_rev_i",
    "Intermediate Rev. _B_": "gmm_intermediate_rev_b",
    "Input Pinion Rev._D_": "gmm_input_rev_d",
    "Input Pinion Rev._E_": "gmm_input_rev_e",
    "Input Pinion Rev._F_": "gmm_input_rev_f",
    "Input Pinion Rev._G_": "gmm_input_rev_g",
    "Input Pinion Rev._B_": "gmm_input_rev_b",
    "Output Pinion Rev._D_": "gmm_output_rev_d",
    "Output Pinion Rev._C_": "gmm_output_rev_c",
    "Output Pinion Rev._A_": "gmm_output_rev_a",
    "W68 Output Pinion 33T": "gmm_w68_output_pinion",
    "W68 Gear Assembly 98T": "gmm_w68_gear_assembly",
    "W68 Input Pinion 31T": "gmm_w68_input_pinion_31",
    "W68 Input Pinion 21T": "gmm_w68_input_pinion_21",
  };

  const formatDate = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = (d.getMonth() + 1).toString().padStart(2, "0");
    const day = d.getDate().toString().padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    setSearchOrderNo("");
    setSearchMode(false);
  }, [lineName, startDate, endDate, machine]);

  const searchOrderNumber = async (orderNo) => {
    if (!orderNo.trim()) {
      setSearchMode(false);
      setFilteredData([]);
      return;
    }
    setLoading(true);
    setError(null);
    setSearchMode(true);

    try {
      const candidateKeys = Object.keys(apiMapping);
      const apisToCheck =
        lineName && apiMapping[lineName] ? [lineName] : candidateKeys;

      let foundData = null;
      let foundApi = null;

      for (const key of apisToCheck) {
        const apiEndpoint = apiMapping[key];
        try {
          const response = await axios.get(
            `https://ktflkhedcesrv.kalyanicorp.com/internal/${apiEndpoint}`,
            { params: { order_no: orderNo } }
          );
          let fetchedData;
          if (typeof response.data === "string") {
            const cleanedData = response.data.replace(/\bNaN\b/g, "null");
            fetchedData = JSON.parse(cleanedData);
          } else {
            fetchedData = response.data;
          }
          if (Array.isArray(fetchedData) && fetchedData.length > 0) {
            foundData = fetchedData;
            foundApi = key;
            break;
          }
        } catch (apiError) {
          console.error(`Error checking API ${apiEndpoint}:`, apiError);
        }
      }

      if (foundData) {
        const filteredByOrder = foundData.filter(
          (row) =>
            row["Order No."] &&
            row["Order No."].trim().toLowerCase() === orderNo.trim().toLowerCase()
        );
        setData(filteredByOrder);
        setFilteredData(filteredByOrder);
        setFoundLineName(foundApi);
        setLineName(foundApi);
      } else {
        setData([]);
        setFilteredData([]);
        setError(`No data found for order number: ${orderNo}`);
      }
    } catch (error) {
      setError(
        `Error searching: ${error.response ? error.response.data : error.message}`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!shouldFetch) return;

      const isW68Line = lineName.startsWith("W68");

      if (!lineName) {
        alert("Please select a Line!");
        setShouldFetch(false);
        return;
      }

      if (!isW68Line && !machine) {
        alert("Please select a Machine!");
        setShouldFetch(false);
        return;
      }

      setLoading(true);
      setError(null);
      const apiEndpoint = apiMapping[lineName];

      if (!apiEndpoint) {
        setError(`No API mapping found for lineName: ${lineName}`);
        setLoading(false);
        setShouldFetch(false);
        return;
      }

      try {
        const today = new Date();
        const defaultStart = new Date(today);
        defaultStart.setDate(today.getDate() - 30);

        const params = {
          start_date: startDate ? formatDate(startDate) : formatDate(defaultStart),
          end_date: endDate ? formatDate(endDate) : formatDate(today),
        };

        if (!isW68Line) {
          params.machine = machine;
        }

        const response = await axios.get(
          `https://ktflkhedcesrv.kalyanicorp.com/internal/${apiEndpoint}`,
          { params }
        );

        let fetchedData;
        if (typeof response.data === "string") {
          const cleanedData = response.data.replace(/\bNaN\b/g, "null");
          fetchedData = JSON.parse(cleanedData);
        } else {
          fetchedData = response.data;
        }

        if (Array.isArray(fetchedData) && fetchedData.length > 0) {
          setData(fetchedData);
        } else {
          setData([]);
        }
      } catch (error) {
        setError(
          `Error fetching data: ${error.response ? error.response.data : error.message}`
        );
      } finally {
        setLoading(false);
        setShouldFetch(false);
      }
    };
    fetchData();
  }, [shouldFetch]);

  useEffect(() => {
    if (!searchMode) {
      if (searchOrderNo.trim() === "") {
        setFilteredData(data);
        setCurrentPage(1);
      } else {
        const filtered = data.filter(
          (item) =>
            item["Order No."] &&
            item["Order No."].toString().toLowerCase().includes(searchOrderNo.toLowerCase())
        );
        setFilteredData(filtered);
        setCurrentPage(1);
      }
    }
    if (data.length > 0 && !selectedParam) {
      const firstAvailable = dataKeys.find(
        (k) => data[0][k] !== undefined && data[0][k] !== null && data[0][k] !== ""
      );
      setSelectedParam(firstAvailable || dataKeys[0]);
    }
    if (data.length === 0) setSelectedParam(null);
  }, [searchOrderNo, data, searchMode]);

  useEffect(() => {
    if (!Array.isArray(data) || data.length === 0) {
      setFilteredData([]);
      return;
    }
    if (!showOnlyWithinTolerance) {
      if (!searchMode && searchOrderNo.trim() === "") {
        setFilteredData(data);
      }
      return;
    }
    const firstRow = data[0];
    const filtered = data.filter((row) =>
      dataKeys.every((key) => {
        const val = parseFloat(row[key]);
        const utl = parseFloat(firstRow[`${key}_utl`]);
        const ltl = parseFloat(firstRow[`${key}_ltl`]);
        if (isNaN(val) || isNaN(utl) || isNaN(ltl)) return true;
        return val >= ltl && val <= utl;
      })
    );
    setFilteredData(filtered);
    setCurrentPage(1);
  }, [data, showOnlyWithinTolerance]);

  useEffect(() => {
    if (lineName.startsWith("W68")) {
      setMachine("");
    }
  }, [lineName]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (searchOrderNo.trim()) {
      searchOrderNumber(searchOrderNo);
      return;
    }

    setShouldFetch(true);
  };

  const getMonthColor = (date) => {
    const month = new Date(date).getMonth();
    const monthColors = [
      "rgba(255, 99, 132, 0.15)",
      "rgba(54, 162, 235, 0.15)",
      "rgba(255, 206, 86, 0.15)",
      "rgba(75, 192, 192, 0.15)",
      "rgba(153, 102, 255, 0.15)",
      "rgba(255, 159, 64, 0.15)",
      "rgba(100, 255, 100, 0.15)",
      "rgba(255, 99, 255, 0.15)",
      "rgba(99,115,255,0.15)",
      "rgba(255, 255, 100, 0.15)",
      "rgba(255, 100, 255, 0.15)",
      "rgba(255,193,100,0.15)",
    ];
    return monthColors[month] || "rgba(0, 0, 0, 0.1)";
  };

  const backgroundPlugin = {
    id: "backgroundPlugin",
    beforeDraw: (chart) => {
      const { ctx, chartArea: { left, top, right, bottom } } = chart;
      const { labels } = chart.config.data;
      const monthWidth = (right - left) / labels.length;
      ctx.save();
      ctx.clearRect(left, top, right - left, bottom - top);
      labels.forEach((date, index) => {
        const monthColor = getMonthColor(date);
        ctx.fillStyle = monthColor;
        ctx.fillRect(left + index * monthWidth, top, monthWidth, bottom - top);
      });
      ctx.restore();
    },
  };

  // Compute stats using only within‑tolerance values for a given parameter
  const computeParamStats = (key) => {
    if (!Array.isArray(data) || data.length === 0) return null;
    const firstRow = data[0];
    const utl = parseFloat(firstRow[`${key}_utl`]);
    const ltl = parseFloat(firstRow[`${key}_ltl`]);
    const rawValues = data.map((item) => parseFloat(item[key]));

    // Only numeric values
    const processValues = rawValues.filter((v) => !isNaN(v));

    // Only values inside tolerance
    const validValues = processValues.filter((v) => {
      if (isNaN(utl) || isNaN(ltl)) return true;
      return v >= ltl && v <= utl;
    });

    if (validValues.length === 0) return null;

    const n = validValues.length;
    const mean = validValues.reduce((a, b) => a + b, 0) / n;
    const variance = validValues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / (n - 1);
    const sigma = Math.sqrt(variance);
    const max = Math.max(...validValues);
    const min = Math.min(...validValues);

    let cp, cpk, pist;

    if (!isNaN(utl) && !isNaN(ltl) && sigma > 0) {

      cp = (utl - ltl) / (6 * sigma);

      const cpu = (utl - mean) / (3 * sigma);
      const cpl = (mean - ltl) / (3 * sigma);

      cpk = Math.min(cpu, cpl);

      pist = validValues.length > 0 ? 100 : NaN;

    } else {
      cp = cpk = pist = NaN;
    }

    return { cp, cpk, sigma, pist, max, min, utl, ltl, mean };
  };

  // State for computed stats of selected parameter
  const [paramStats, setParamStats] = useState(null);

  useEffect(() => {
    if (selectedParam && Array.isArray(data) && data.length > 0) {
      const stats = computeParamStats(selectedParam);
      setParamStats(stats);
    } else {
      setParamStats(null);
    }
  }, [selectedParam, data]);

  const generateChartData = (key, stats = null) => {
    if (!Array.isArray(data) || data.length === 0) return null;

    const utl = parseFloat(data[0]?.[`${key}_utl`]);
    const ltl = parseFloat(data[0]?.[`${key}_ltl`]);

    const rawValues = data.map((item) => parseFloat(item[key]));
    const rawLabels = data.map((item) => item.Date ?? "Unknown Date");

    const keepIndices = (isNaN(utl) || isNaN(ltl))
      ? rawValues.map((_, idx) => idx)
      : rawValues
          .map((val, idx) => (val >= ltl && val <= utl) ? idx : -1)
          .filter((idx) => idx !== -1);

    // Store mapping for modal click handler
    chartIndexMappingRef.current = keepIndices;

    if (keepIndices.length === 0) {
      return { labels: [], datasets: [] };
    }

    const mappedData = keepIndices.map((i) => rawValues[i]);
    const labels = keepIndices.map((i) => rawLabels[i]);

    const getIndicatorStyle = (value) => {
      if (value < 1) return { backgroundColor: "rgba(239, 68, 68, 0.15)", borderColor: "#ef4444", borderWidth: 0.2 };
      if (value >= 1 && value <= 1.33) return { backgroundColor: "rgba(245, 158, 11, 0.15)", borderColor: "#f59e0b", borderWidth: 0.2 };
      return { backgroundColor: "rgba(16, 185, 129, 0.15)", borderColor: "#10b981", borderWidth: 0.2 };
    };

    // Use computed stats if provided, else fallback to API values
    const CpValue = stats ? stats.cp : parseFloat(data[0]?.[`${key}_cp`]);
    const CpKValue = stats ? stats.cpk : parseFloat(data[0]?.[`${key}_CpK`]);
    const PISTValue = stats ? stats.pist : parseFloat(data[0]?.[`${key}_PIST`]);
    const StdCpk = stats ? stats.sigma : parseFloat(data[0]?.[`${key}_std_CpK`]);

    const CpStyle = getIndicatorStyle(CpValue);
    const CpKStyle = getIndicatorStyle(CpKValue);

    return {
      labels,
      datasets: [
        {
          label: `${key} Data`,
          data: mappedData,
          fill: true,
          borderColor: "#8b5cf6",
          backgroundColor: "transparent",
          tension: 0.1,
          pointStyle: "circle",
          pointBackgroundColor: "#3b82f6",
          pointRadius: 5,
        },
        { label: `Cp: ${isNaN(CpValue) ? "N/A" : CpValue.toFixed(2)}`, borderColor: CpStyle.borderColor, backgroundColor: CpStyle.backgroundColor, borderWidth: CpStyle.borderWidth, pointStyle: "rect", pointRadius: 0 },
        { label: `CpK: ${isNaN(CpKValue) ? "N/A" : CpKValue.toFixed(2)}`, borderColor: CpKStyle.borderColor, backgroundColor: CpKStyle.backgroundColor, borderWidth: CpKStyle.borderWidth, pointStyle: "rect", pointRadius: 0 },
        { label: `σ: ${isNaN(StdCpk) ? "N/A" : StdCpk.toFixed(2)}`, borderColor: "#64748b", pointStyle: false },
        { label: `PIST(%): ${isNaN(PISTValue) ? "N/A" : PISTValue.toFixed(1)}`, borderColor: "#64748b", pointStyle: false },
        ...(isNaN(utl) ? [] : [{ label: `UTL: ${utl}`, data: new Array(keepIndices.length).fill(utl), borderColor: "#ef4444", borderDash: [5, 5], pointStyle: false }]),
        ...(isNaN(ltl) ? [] : [{ label: `LTL: ${ltl}`, data: new Array(keepIndices.length).fill(ltl), borderColor: "#ef4444", borderDash: [5, 5], pointStyle: false }]),
      ],
    };
  };

  const chartOptions = (dynamicTitle = "") => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: {
        display: false, //!!dynamicTitle
        text: dynamicTitle,
        font: { size: 1.8 },
        color: "#0f172a",
      },
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const index = context.dataIndex;
            const originalIndex = chartIndexMappingRef.current[index];
            const orderNo = originalIndex !== undefined && data[originalIndex] ? data[originalIndex]["Order No."] || "N/A" : "N/A";
            const value = context?.raw;
            return `Order No: ${orderNo}, Value: ${value}`;
          },
        },
      },
    },
    scales: {
      x: {
        title: { display: true, text: "Date", font: { size: 1.4 }, color: "#475569" },
        grid: { display: true, color: "rgba(200, 200, 200, 0.3)" },
      },
      y: {
        title: { display: true, text: "Values (µm)", font: { size: 1.4 }, color: "#475569" },
        beginAtZero: false,
        grid: { display: true, color: "rgba(200, 200, 200, 0.3)" },
      },
    },
  });

  // Dedicated options for parameter chart with onClick handler
  const paramChartOptions = (dynamicTitle = "") => ({
    ...chartOptions(dynamicTitle),
    onClick: (event, elements, chart) => {
      if (elements.length > 0) {
        const idx = elements[0].index;
        const originalIndex = chartIndexMappingRef.current[idx];
        if (originalIndex !== undefined && data[originalIndex]) {
          const row = data[originalIndex];
          const utl = parseFloat(data[0]?.[`${selectedParam}_utl`]);
          const ltl = parseFloat(data[0]?.[`${selectedParam}_ltl`]);
          const val = parseFloat(row[selectedParam]);
          const nominal = !isNaN(utl) && !isNaN(ltl) ? (utl + ltl) / 2 : NaN;
          const deviation = !isNaN(val) && !isNaN(nominal) ? (val - nominal).toFixed(4) : "N/A";
          setModalData({
            pointNumber: idx + 1,
            orderNo: row["Order No."] || "N/A",
            date: row.Date || "N/A",
            value: !isNaN(val) ? val.toFixed(4) : "N/A",
            utl: !isNaN(utl) ? utl.toFixed(4) : "N/A",
            ltl: !isNaN(ltl) ? ltl.toFixed(4) : "N/A",
            deviation,
          });
        }
      }
    },
  });

  const renderParamTabs = () => {
    if (!Array.isArray(data) || data.length === 0) return null;
    const availableParams = dataKeys.filter(
      (k) => data[0][k] !== undefined && data[0][k] !== null && data[0][k] !== ""
    );
    return (
      <div className="param-tabs-wrapper">
        <div className="param-tabs">
          {availableParams.map((key) => {
            const stats = key === selectedParam ? paramStats : null;
            const cpk = stats ? stats.cpk : parseFloat(data[0]?.[`${key}_CpK`]);
            let dot = "#10b981";
            if (!isNaN(cpk)) {
              if (cpk < 1) dot = "#ef4444";
              else if (cpk < 1.33) dot = "#f59e0b";
            }
            return (
              <button
                key={key}
                className={`param-tab ${selectedParam === key ? "active" : ""}`}
                onClick={() => setSelectedParam(key)}
              >
                <span className="param-tab-dot" style={{ background: dot }}></span>
                {key}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const renderParamChart = () => {
    if (!selectedParam || !Array.isArray(data) || data.length === 0) return null;
    const chartData = generateChartData(selectedParam, paramStats);
    if (!chartData) return null;
    const stats = paramStats; // use computed stats
    const utl   = stats?.utl;
    const ltl   = stats?.ltl;
    const max   = stats?.max;
    const min   = stats?.min;
    const getCpkColor = (v) => isNaN(v) ? "#64748b" : v < 1 ? "#ef4444" : v < 1.33 ? "#f59e0b" : "#10b981";
    return (
      <div className="param-chart-section">
        <div className="param-chart-header">
          <span className="param-chart-title">{selectedParam} Chart</span>
          <div className="param-chart-stats">
            <span className="stat-pill">Cp: <b style={{ color: getCpkColor(stats?.cp) }}>{stats && !isNaN(stats.cp) ? stats.cp.toFixed(3) : "—"}</b></span>
            <span className="stat-pill">CpK: <b style={{ color: getCpkColor(stats?.cpk) }}>{stats && !isNaN(stats.cpk) ? stats.cpk.toFixed(3) : "—"}</b></span>
            <span className="stat-pill">σ: <b>{stats && !isNaN(stats.sigma) ? stats.sigma.toFixed(3) : "—"}</b></span>
            <span className="stat-pill">PIST: <b>{stats && !isNaN(stats.pist) ? stats.pist.toFixed(1) : "—"}%</b></span>
            <span className="stat-pill">UTL: <b style={{ color: "#ef4444" }}>{utl != null && !isNaN(utl) ? utl : "—"}</b></span>
            <span className="stat-pill">LTL: <b style={{ color: "#ef4444" }}>{ltl != null && !isNaN(ltl) ? ltl : "—"}</b></span>
            <span className="stat-pill">▲ Max: <b>{max != null && !isNaN(max) ? max : "—"}</b></span>
            <span className="stat-pill">▽ Min: <b>{min != null && !isNaN(min) ? min : "—"}</b></span>
          </div>
        </div>
        <div className="param-chart-canvas">
          <Line
              ref={(chartInstance) => {
                chartCanvasRef.current = chartInstance?.canvas ?? chartInstance;
              }}
              data={chartData}
              options={paramChartOptions(`${selectedParam} Chart`)}
              plugins={[backgroundPlugin]}
          />
        </div>
      </div>
    );
  };

  const downloadPDF = async () => {
    if (!chartCanvasRef.current) {
      alert("No chart available to download. Please load data first.");
      return;
    }
    setIsLoading(true);
    try {
      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 10;
      const imgWidth = pageWidth - 2 * margin;

      pdf.setFontSize(18);
      pdf.text("GMM Inspection Report", margin, margin + 8);
      pdf.setFontSize(12);

      let y = margin + 18;
      pdf.text(`Line: ${lineName}`, margin, y);
      y += 6;
      pdf.text(`Date Range: ${startDate}  –  ${endDate}`, margin, y);
      y += 6;
      if (machine) {
        pdf.text(`Machine: ${machine}`, margin, y);
        y += 6;
      }
      if (selectedParam) {
        pdf.text(`Parameter: ${selectedParam}`, margin, y);
        y += 8;
      }

      const canvas = chartCanvasRef.current;
      const imgData = canvas.toDataURL("image/png");
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      const availableHeight = pageHeight - y - margin;
      const finalHeight = Math.min(imgHeight, availableHeight);
      const finalWidth = (canvas.width * finalHeight) / canvas.height;

      pdf.addImage(imgData, "PNG", margin, y, finalWidth, finalHeight);
      pdf.save(`gmm_${selectedParam || "chart"}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Failed to generate PDF. Check console for details.");
    } finally {
      setIsLoading(false);
    }
  };

  const downloadCSV = () => {
    if (data.length === 0) {
      alert("No data available to download!");
      return;
    }
    const sortedData = [...data].sort((a, b) => new Date(a.Date) - new Date(b.Date));
    const headers = ["Order No.", "Date", ...dataKeys];
    const csvRows = [headers.join(",")];
    sortedData.forEach((row) => {
      const rowData = headers.map((header) => {
        if (header === "Order No.") return row["Order No."] || "";
        if (header === "Date") return row["Date"] || "";
        return row.hasOwnProperty(header) ? row[header] : "";
      });
      csvRows.push(rowData.join(","));
    });
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "gmm_data.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const renderTable = () => {
    if (!Array.isArray(filteredData) || filteredData.length === 0) return null;
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentData = filteredData.slice(startIndex, endIndex);
    const headers = Object.keys(filteredData[0]);
    return (
      <div className="table-section">
        <div className="pagination-controls">
          <button onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))} disabled={currentPage === 1} className="pagination-btn">
            Previous
          </button>
          <span className="pagination-info">
            Page {currentPage} of {totalPages} ({filteredData.length} records)
          </span>
          <button onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages} className="pagination-btn">
            Next
          </button>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                {headers.map((header) => (
                  <th key={header}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {currentData.map((row, idx) => (
                <tr key={idx}>
                  {headers.map((header) => (
                    <td key={header}>{row[header] || "N/A"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="periodic-inspection-page">
      <header className="page-hero">
        <span className="page-title">GMM Inspection Dashboard</span>
      </header>

      <div className="filters-card">
        <form onSubmit={handleSubmit} className="filters-form">
          <div className="filter-group">
            <label htmlFor="searchOrderNo">Order No.</label>
            <input
              id="searchOrderNo"
              type="text"
              value={searchOrderNo}
              onChange={(e) => setSearchOrderNo(e.target.value)}
              placeholder="Search by Order No."
              className="filter-input"
            />
          </div>
          <div className="filter-group">
            <label htmlFor="lineName">Line</label>
            <select id="lineName" value={lineName} onChange={(e) => setLineName(e.target.value)} className="filter-select">
              <option value="">Select Line</option>
              <option value="Intermediate Rev. _D_">Intermediate Rev D (LHS)</option>
              <option value="Intermediate Rev. _F_">Intermediate Rev F (LHS)</option>
              <option value="Intermediate Rev. _H_">Intermediate Rev H (LHS)</option>
              <option value="Intermediate Rev. _I_">Intermediate Rev I (LHS)</option>
              <option value="Intermediate Rev. _B_">Intermediate Rev B (RHS)</option>
              <option value="Input Pinion Rev._D_">Input Pinion Rev D (LHS)</option>
              <option value="Input Pinion Rev._E_">Input Pinion Rev E (LHS)</option>
              <option value="Input Pinion Rev._F_">Input Pinion Rev F (LHS)</option>
              <option value="Input Pinion Rev._G_">Input Pinion Rev G (LHS)</option>
              <option value="Input Pinion Rev._B_">Input Pinion Rev B (RHS)</option>
              <option value="Output Pinion Rev._D_">Output Pinion Rev D (LHS)</option>
              <option value="Output Pinion Rev._C_">Output Pinion Rev C (LHS)</option>
              <option value="Output Pinion Rev._A_">Output Pinion Rev A (RHS)</option>
              <option value="W68 Output Pinion 33T">W68 Output Pinion 33T</option>
              <option value="W68 Gear Assembly 98T">W68 Gear Assembly 98T</option>
              <option value="W68 Input Pinion 31T">W68 Input Pinion 31T</option>
              <option value="W68 Input Pinion 21T">W68 Input Pinion 21T</option>
            </select>
          </div>
          <div className="filter-group">
            <label htmlFor="machine">Machine</label>
            <select
              id="machine"
              value={machine}
              onChange={(e) => setMachine(e.target.value)}
              className="filter-select"
              disabled={lineName.startsWith("W68")}
            >
              <option value="">Select Machine</option>
              {machines.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label htmlFor="startDate">Start Date</label>
            <input
              id="startDate"
              type="date"
              ref={startDateRef}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="filter-input"
            />
          </div>
          <div className="filter-group">
            <label htmlFor="endDate">End Date</label>
            <input
              id="endDate"
              type="date"
              ref={endDateRef}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="filter-input"
            />
          </div>

          <button type="submit" className="search-btn">Search</button>
        </form>
      </div>

      <div className="action-bar">
        <button onClick={downloadCSV} className="action-btn csv-btn">Download CSV</button>
        <button onClick={downloadPDF} className="action-btn pdf-btn" disabled={isLoading}>
          {isLoading ? "Generating PDF..." : "Download Charts as PDF"}
        </button>
      </div>

      <div ref={containerRef} className="content-container">
        {Array.isArray(filteredData) && filteredData.length > 0 ? (
          <>
            {renderParamTabs()}
            {renderParamChart()}
            {renderTable()}
          </>
        ) : (
          <div className="no-data-message">No data available. Please adjust filters and search.</div>
        )}
      </div>

      {/* Modal for point details */}
      {modalData && (
        <div className="modal-overlay" onClick={() => setModalData(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setModalData(null)}>&times;</button>

            <span className="modal-point-badge">POINT {modalData.pointNumber}</span>
            <h2 className="modal-param-title">{selectedParam}</h2>

            <div className="modal-tol-row">
              <div className="modal-tol-box">
                <div className="modal-tol-label">UTL</div>
                <div className="modal-tol-value">{modalData.utl}</div>
              </div>
              <div className="modal-tol-box">
                <div className="modal-tol-label">LTL</div>
                <div className="modal-tol-value">{modalData.ltl}</div>
              </div>
            </div>

            <div className="modal-table-wrapper">
              <table className="modal-data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Part Serial No.</th>
                    <th>Timestamp</th>
                    <th>Actual Value</th>
                    <th>Deviation</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>1</td>
                    <td>{modalData.orderNo}</td>
                    <td>{modalData.date}</td>
                    <td>{modalData.value}</td>
                    <td className={
                      modalData.deviation === "N/A"
                        ? ""
                        : parseFloat(modalData.deviation) >= 0
                          ? "deviation-positive"
                          : "deviation-negative"
                    }>
                      {modalData.deviation === "N/A"
                        ? "N/A"
                        : parseFloat(modalData.deviation) >= 0
                          ? `+${modalData.deviation}`
                          : modalData.deviation}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="modal-footer">
              <span className="modal-footer-info">1 Record</span>
              <button className="modal-footer-close" onClick={() => setModalData(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Perodicinspectionpage;