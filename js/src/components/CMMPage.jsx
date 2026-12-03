import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Line } from "react-chartjs-2";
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
import "./cmm.css";
import { Chart, registerables } from "chart.js";

Chart.register(...registerables);

// Convert a vh value to pixels for Chart.js props (which only accept numbers).
// An explicit height can be passed (from live state) so points re-size on
// window resize; falls back to the current window height.
const vhToPx = (value, height) =>
  ((height ?? (typeof window !== "undefined" ? window.innerHeight : 900)) * value) / 100;
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const titleMapping = {
  val_11_cartesian_distance: "Cartesian Distance",
  val_01_runout: "Runout Measurement",
  val_09_top: "Top Surface Measurement",
  val_09_bot: "Bottom Surface Measurement",
  val_07_top: "Top Gear Profile",
  val_07_bot: "Bottom Gear Profile",
  val_02_cylindricity1: "Cylindricity 1",
  val_03_roundness1: "Roundness 1",
  val_05_diametercircle_a1_gg: "Diameter Circle A1",
  val_05_diametercircle_a2_gg: "Diameter Circle A2",
  val_08_runout1: "Runout 1",
  val_20_gg: "Gear Gauge 20",
  val_23_runout_sc_08: "Runout SC 08",
  val_35_y_sc_13: "Y SC 13",
  val_gg_bot_sc_04: "Bottom SC 04",
  val_gg_bot_sc_07: "Bottom SC 07",
  val_gg_top_sc_04: "Top SC 04",
  val_gg_high_point: "Gear High Point",
  val_radial_runout_high_point: "Radial Runout High Point",
  val_01_diametercircle_a1: "Diameter Circle A1",
  val_01_diametercircle_a2: "Diameter Circle A2",
  val_03_cylindricity: "Cylindricity",
  val_01_top: "Top 01", val_01_mid: "Mid 01", val_01_bot: "Bottom 01",
  val_02_Cumulative: "Cumulative 02",
  val_04_Cylindricity: "Cylindricity 04",
  val_06_Axial: "Axial 06", val_07_Axial: "Axial 07",
  val_09_mid: "Mid 09",
  val_10_top: "Top 10", val_10_mid: "Mid 10", val_10_bot: "Bottom 10",
  val_11_Cumulative: "Cumulative 11",
  val_13_Cylindricity: "Cylindricity 13",
  val_09_runout_top: "Top 09", val_09_runout_mid: "Mid 09",
  val_13_Line: "Line 13", val_06_circle: "Circle 06", val_Z: "Z Highpoint",
  val_06_Diameter_225: "Diameter Circle 225.5",
  val_06_Diameter_221: "Diameter Circle 221.1",
  val_06_Diameter_217: "Diameter Circle 217",
  val_02_top: "Gear Top 02", val_02_bot: "Bottom 02",
  val_04_Cylindricity1: "Cylindricity1 04", val_14_Z: "Z value 202.2",
  val_15_Axial: "Axial Runout 15",
  val_01_Circle_gg_top: "Gear Gauge Top 01",
  val_01_Circle_gn_top: "GN Top 01",
  val_01_Circle_gx_top: "GX Top 01",
  val_02_Runout_top: "Runout Top 02",
  val_01_Circle_gg_mid: "GG Mid 01",
  val_01_Circle_gn_mid: "GN Mid 01",
  val_01_Circle_gx_mid: "GX Mid 01",
  val_02_Runout_mid: "Runout Mid 02",
  val_01_Circle_gg_bot: "GG Bottom 01",
  val_01_Circle_gn_bot: "GN Bottom 01",
  val_01_Circle_gx_bot: "GX Bottom 01",
  val_02_Runout_bot: "Runout Bottom 02",
  val_04_Circle_gg: "GG Circle 04",
  val_04_Circle_gn: "GN Circle 04",
  val_04_Circle_gx: "GX Circle 04",
  val_05_Runout1: "Runout1 05",
  val_10_Diameter_GG_TOP: "Diameter GG Top 10",
  val_10_Diameter_GG_MID: "Diameter GG Mid 10",
  val_10_Diameter_GG_BOT: "Diameter GG Bottom 10",
  val_11_Runout_OD_top: "Runout OD Top 11",
  val_11_Runout_OD_mid: "Runout OD Mid 11",
  val_11_Runout_OD_bot: "Runout OD Bottom 11",
  val_A2: "Value A2",
  val_DiameterCircle_top: "Diameter Circle Top",
  val_11_Distance: "Distance 11", val_12_Angle: "Angle 12",
  val_16_Y: "Value Y 16",
  val_22_Z_avg: "Value Average 22",
  val_22_Z_lh: "Value Intersection LH 22",
  val_22_Z_rh: "Value Intersection RH 22",
  val_20_Radius: "Radius 20", val_24_Angle: "Angle Between Features 24",
  val_16_GG_top: "GG Top 16", val_16_GN_top: "GN Top 16",
  val_16_LP_top_min: "LP Top Min 16", val_16_LP_top_max: "LP Top Max 16",
  val_16_GG_bot: "GG Bottom 16", val_16_GN_bot: "GN Bottom 16",
  val_16_LP_bot_min: "LP Bottom Min 16", val_16_LP_bot_max: "LP Bottom Max 16",
  val_20_GG_high: "GG High 20", val_20_GN_high: "GN High 20",
  val_20_GG_133: "GG 133 20", val_20_GN_133: "GN 133 20",
  val_21_high: "High 21", val_21_233: "Value 233 21",
  val_22_GG_top: "GG Top 22", val_22_GN_top: "GN Top 22",
  val_22_LP_top_min: "LP Top Min 22", val_22_LP_top_max: "LP Top Max 22",
  val_22_GG_bot: "GG Bottom 22", val_22_GN_bot: "GN Bottom 22",
  val_22_LP_bot_min: "LP Bottom Min 22", val_22_LP_bot_max: "LP Bottom Max 22",
  val_23_Runout: "Runout 23", val_35_Y: "Value Y 35",
  val_28_top: "Value Top 28", val_28_mid: "Value Mid 28", val_28_bot: "Value Bottom 28",
  val_29_cylindricity: "Cylindricity 29",
  val_31_distance: "Distance 31", val_37_y: "Value Y 37",
  val_38_distance: "Distance 38",
  val_47_87: "Value 87 47", val_47_high: "High 47",
  val_48_87: "Value 87 48", val_48_high: "High 48",
  val_50_runout: "Runout 50",
  val_51_top: "Top 51", val_51_mid: "Mid 51", val_51_bot: "Bottom 51",
  val_01_DiameterCircle_top: "Diameter Circle Top 01",
  val_01_DiameterCircle_mid: "Diameter Circle Mid 01",
  val_01_DiameterCircle_bot: "Diameter Circle Bottom 01",
  w68_inter_cylindricity: "W68 Intermediate Assembly Cylindricity",
  val_y_plane: "Value Y Plane",
  val_sc03_bot: "Value SC03 Bottom",
  val_sc03_top: "Value SC03 Top",
  val_sc03_mid: "Value SC03 Mid",
  val_06_cylindricity: "Cylindricity 06",
  val_01_Diameter_top: "Diameter Top 01",
  val_01_top_gn: "GN Top 01", val_01_mid_top: "Mid Top 01",
  val_01_mid_top_gn: "GN Mid Top 01",
  val_01_Diameter_mid: "Diameter Mid 01",
  val_01_mid_gn: "GN Mid 01", val_01_mid_bot: "Mid Bottom 01",
  val_01_mid_bot_gn: "GN Mid Bottom 01",
  val_01_Diameter_bot: "Diameter Bottom 01",
  val_01_bot_gn: "GN Bottom 01",
  val_05_top: "Top 05", val_05_mid_top: "Mid Top 05",
  val_05_mid: "Mid 05", val_05_mid_bot: "Mid Bottom 05",
  val_05_bot: "Bottom 05",
  val_08_top: "Top 08", val_08_top_gn: "GN Top 08",
  val_08_mid: "Mid 08", val_08_mid_gn: "GN Mid 08",
  val_08_bot: "Bottom 08", val_08_bot_gn: "GN Bottom 08",
  val_12_top: "Top 12", val_12_mid: "Mid 12", val_12_bot: "Bottom 12",
  w68_rotor_cylindricity: "W68 Rotor Shaft Cylindricity",
};

const dataKeysMapping = {
  "CMM Input Pinion OP 150": ["val_11_cartesian_distance"],
  "CMM Input Pinion OP 160": ["val_01_runout", "val_09_top", "val_09_bot"],
  "CMM Input Pinion OP 170": ["val_07_top", "val_07_bot"],
  "CMM Input Pinion OP 180": [],
  "CMM Input Pinion OP 190": [
    "val_02_cylindricity1", "val_03_roundness1",
    "val_05_diametercircle_a1_gg", "val_05_diametercircle_a2_gg", "val_08_runout1",
  ],
  "CMM Input Pinion Finish": [
    "val_20_gg", "val_23_runout_sc_08", "val_35_y_sc_13",
    "val_gg_bot_sc_04", "val_gg_bot_sc_07", "val_gg_top_sc_04",
    "val_gg_high_point", "val_radial_runout_high_point",
  ],
  "CMM Intermediate Assembly OP 40": [
    "val_01_diametercircle_a1", "val_01_diametercircle_a2", "val_03_cylindricity",
  ],
  "CMM Output Pinion OP 80": [],
  "CMM Output Pinion OP 90": [],
  "CMM 3DU Input Pinion": [
    "val_01_top", "val_01_mid", "val_01_bot", "val_02_Cumulative",
    "val_04_Cylindricity", "val_06_Axial", "val_07_Axial",
    "val_09_top", "val_09_mid", "val_09_bot",
    "val_10_top", "val_10_mid", "val_10_bot",
    "val_11_Cumulative", "val_13_Cylindricity",
  ],
  "CMM 4DU Rotor Shaft": [
    "val_01_mid", "val_01_bot", "val_02_Cumulative", "val_04_Cylindricity",
    "val_06_Axial", "val_07_Axial", "val_09_runout_top", "val_09_runout_mid",
    "val_09_bot", "val_10_top", "val_10_mid", "val_10_bot", "val_11_Cumulative",
    "val_13_Cylindricity", "val_13_Line", "val_06_circle", "val_Z",
    "val_06_Diameter_225", "val_06_Diameter_221", "val_06_Diameter_217",
    "val_02_top", "val_02_bot", "val_04_Cylindricity1", "val_14_Z",
    "val_15_Axial", "val_01_Circle_gg_top", "val_01_Circle_gn_top",
    "val_01_Circle_gx_top", "val_02_Runout_top", "val_01_Circle_gg_mid",
    "val_01_Circle_gn_mid", "val_01_Circle_gx_mid", "val_02_Runout_mid",
    "val_01_Circle_gg_bot", "val_01_Circle_gn_bot", "val_01_Circle_gx_bot",
    "val_02_Runout_bot", "val_04_Circle_gg", "val_04_Circle_gn",
    "val_04_Circle_gx", "val_05_Runout1", "val_10_Diameter_GG_TOP",
    "val_10_Diameter_GG_MID", "val_10_Diameter_GG_BOT",
    "val_11_Runout_OD_top", "val_11_Runout_OD_mid", "val_11_Runout_OD_bot",
    "val_A2", "val_DiameterCircle_top", "val_11_Distance", "val_12_Angle",
    "val_16_Y", "val_22_Z_avg", "val_22_Z_lh", "val_22_Z_rh",
    "val_20_Radius", "val_24_Angle",
  ],
  "CMM Everest Input Pinion": [
    "val_16_GG_top", "val_16_GN_top", "val_16_LP_top_min", "val_16_LP_top_max",
    "val_16_GG_bot", "val_16_GN_bot", "val_16_LP_bot_min", "val_16_LP_bot_max",
    "val_20_GG_high", "val_20_GN_high", "val_20_GG_133", "val_20_GN_133",
    "val_21_high", "val_21_233",
    "val_22_GG_top", "val_22_GN_top", "val_22_LP_top_min", "val_22_LP_top_max",
    "val_22_GG_bot", "val_22_GN_bot", "val_22_LP_bot_min", "val_22_LP_bot_max",
    "val_23_Runout", "val_35_Y",
  ],
  "CMM W68 Input Pinion": [
    "val_28_top", "val_28_mid", "val_28_bot", "val_29_cylindricity", "val_31_distance",
    "val_37_y", "val_38_distance", "val_47_87", "val_47_high", "val_48_87", "val_48_high",
    "val_50_runout", "val_51_top", "val_51_mid", "val_51_bot",
  ],
  "CMM W68 Intermediate Assembly": [
    "val_01_DiameterCircle_top", "val_01_DiameterCircle_mid", "val_01_DiameterCircle_bot",
    "w68_inter_cylindricity", "val_y_plane", "val_sc03_bot", "val_sc03_top", "val_sc03_mid",
  ],
  "CMM W68 Rotor Shaft": [
    "val_06_cylindricity", "val_01_Diameter_top", "val_01_top_gn", "val_01_mid_top",
    "val_01_mid_top_gn", "val_01_Diameter_mid", "val_01_mid_gn", "val_01_mid_bot",
    "val_01_mid_bot_gn", "val_01_Diameter_bot", "val_01_bot_gn", "val_05_top",
    "val_05_mid_top", "val_05_mid", "val_05_mid_bot", "val_05_bot", "val_08_top",
    "val_08_top_gn", "val_08_mid", "val_08_mid_gn", "val_08_bot", "val_08_bot_gn",
    "val_12_top", "val_12_mid", "val_12_bot", "w68_rotor_cylindricity",
  ],
};

/* ============================================================
   COMPONENT
   ============================================================ */
function CMMPage() {
  const containerRef = useRef(null);
  const chartCanvasRef = useRef(null);           // single canvas ref for the currently selected param chart
  const chartIndexMappingRef = useRef([]);       // maps chart point index -> original row object

  const [data, setData] = useState([]);
  // Tracks viewport height so chart point/line sizes (in vh) recompute on
  // window resize. Debounced to avoid re-rendering the chart on every pixel.
  const [viewportH, setViewportH] = useState(
    typeof window !== "undefined" ? window.innerHeight : 900
  );
  useEffect(() => {
    let t;
    const onResize = () => {
      clearTimeout(t);
      t = setTimeout(() => setViewportH(window.innerHeight), 150);
    };
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", onResize);
    };
  }, []);
  // Local vh() bound to live viewport height.
  const vh = (value) => vhToPx(value, viewportH);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [shouldFetch, setShouldFetch] = useState(false);
  const [machine, setMachine] = useState("00_E");
  const [lineName, setLineName] = useState("CMM Input Pinion OP 150");
  const [partId, setPartId] = useState("");
  const [tableData, setTableData] = useState([]);
  const [machines] = useState(["00_E", "00-D", "00-L", "00-A", "00-G"]);
  const [isLoading, setIsLoading] = useState(false);
  const [foundLineName, setFoundLineName] = useState("");
  const [hasFetched, setHasFetched] = useState(false);
  const [selectedParam, setSelectedParam] = useState(null);
  const [paramStats, setParamStats] = useState(null);
  const [modalData, setModalData] = useState(null);   // for point‑click modal

  const apiMapping = {
    "CMM Input Pinion OP 150": "cmm_input_pinion_op_150",
    "CMM Input Pinion OP 160": "cmm_input_pinion_op_160",
    "CMM Input Pinion OP 170": "cmm_input_pinion_op_170",
    "CMM Input Pinion OP 180": "cmm_input_pinion_op_180",
    "CMM Input Pinion OP 190": "cmm_input_pinion_op_190",
    "CMM Input Pinion Finish": "cmm_input_pinion_finish",
    "CMM Intermediate Assembly OP 40": "cmm_intermediate_assem_op_40",
    "CMM Output Pinion OP 80": "cmm_output_pinion_op_80",
    "CMM Output Pinion OP 90": "cmm_output_pinion_op_90",
    "CMM 3DU Input Pinion": "cmm_3du_input_pinion",
    "CMM 4DU Rotor Shaft": "cmm_4du_rotor_shaft",
    "CMM Everest Input Pinion": "cmm_everest_input_pinion",
    "CMM W68 Input Pinion": "cmm_w68_input_pinion",
    "CMM W68 Intermediate Assembly": "cmm_w68_intermediate_assm",
    "CMM W68 Rotor Shaft": "cmm_w68_rotor_shaft",
  };

  // Returns the date range to query: user-selected dates if provided,
  // otherwise the last 30 days (default).
  const getEffectiveDates = () => {
    const today = new Date();
    const defaultStart = new Date(today);
    defaultStart.setDate(today.getDate() - 30);
    const fmt = (d) => d.toISOString().split("T")[0];
    return {
      start: startDate || fmt(defaultStart),
      end: endDate || fmt(today),
    };
  };

  /* ---- Data Fetching ---- */
  useEffect(() => {
    if (!shouldFetch) return;
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      setHasFetched(false);
      try {
        let allFetchedData = [];
        let matchedApis = [];

        if (partId) {
          const apiKeys = Object.keys(apiMapping);
          for (const key of apiKeys) {
            const apiEndpoint = apiMapping[key];
            try {
              const response = await axios.get(
                `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/kln_${apiEndpoint}`,
                { params: { $filter: `part_id eq '${partId}'` } }
              );
              let raw = response.data;
              if (typeof raw === "string") raw = JSON.parse(raw.replace(/\bNaN\b/g, "null"));

              let records = [];
              if (raw?.objects && Array.isArray(raw.objects)) records = raw.objects;
              else if (Array.isArray(raw)) records = raw;

              if (records.length > 0) {
                const enriched = records.map(item => ({ ...item, matched_line: key }));
                allFetchedData.push(...enriched);
                matchedApis.push(key);
              }
            } catch (apiError) {
              console.warn(`Skipped API [${apiEndpoint}]:`, apiError.message);
            }
          }

          setData(allFetchedData);
          setTableData(allFetchedData);
          if (matchedApis.length > 0) {
            setLineName(matchedApis[0]);
            setFoundLineName("Matched in: " + matchedApis.join(", "));
          } else {
            setError(`No data found for Part ID: ${partId}`);
          }
        } else if (lineName && machine) {
          const apiEndpoint = apiMapping[lineName];
          if (!apiEndpoint) {
            setError(`No API mapping found for lineName: ${lineName}`);
            setLoading(false);
            return;
          }
          const { start: effStart, end: effEnd } = getEffectiveDates();
          const response = await axios.get(
            `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/kln_${apiEndpoint}`,
            {
              params: {
                $filter: `date_time ge datetime'${effStart}T00:00:00' and date_time le datetime'${effEnd}T23:59:59' and rev_no eq '${machine}'`,
              },
            }
          );
          let raw = response.data;
          if (typeof raw === "string") raw = JSON.parse(raw.replace(/\bNaN\b/g, "null"));

          let records = [];
          if (raw?.objects && Array.isArray(raw.objects)) records = raw.objects;
          else if (Array.isArray(raw)) records = raw;

          setData(records);
          setTableData(records);
          if (records.length === 0) setError("No data found for the selected filters.");
        } else {
          setError("Please provide either Part ID or all required filters.");
        }
      } catch (error) {
        setError(`Error fetching data: ${error.response ? error.response.data : error.message}`);
      } finally {
        setLoading(false);
        setHasFetched(true);
        setShouldFetch(false);
      }
    };
    fetchData();
  }, [shouldFetch]);

  // Auto-select first available parameter
  useEffect(() => {
    if (data.length > 0 && !selectedParam) {
      const available = dataKeysMapping[lineName]?.filter(
        k => data[0][k] !== undefined && data[0][k] !== null
      );
      setSelectedParam(available?.[0] || null);
    }
    if (data.length === 0) setSelectedParam(null);
  }, [data, lineName]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setShouldFetch(true);
  };

  /* ---- Chart Helpers ---- */
  const getMonthColor = (date) => {
    const month = new Date(date).getMonth();
    const colors = [
      "rgba(255, 99, 132, 0.2)", "rgba(54, 162, 235, 0.2)",
      "rgba(255, 206, 86, 0.2)", "rgba(75, 192, 192, 0.2)",
      "rgba(153, 102, 255, 0.2)", "rgba(255, 159, 64, 0.2)",
      "rgba(100, 255, 100, 0.2)", "rgba(255, 99, 255, 0.2)",
      "rgba(99,115,255,0.2)", "rgba(255, 255, 100, 0.2)",
      "rgba(255, 100, 255, 0.2)", "rgba(255,193,100,0.2)",
    ];
    return colors[month] || "rgba(0, 0, 0, 0.2)";
  };

  const backgroundPlugin = {
    id: "backgroundPlugin",
    beforeDraw: (chart) => {
      const { ctx, chartArea: { left, top, right, bottom } } = chart;
      const { labels } = chart.config.data;
      if (!labels || labels.length === 0) return;
      const monthWidth = (right - left) / labels.length;
      ctx.save();
      ctx.clearRect(left, top, right - left, bottom - top);
      labels.forEach((date, index) => {
        ctx.fillStyle = getMonthColor(date);
        ctx.fillRect(left + index * monthWidth, top, monthWidth, bottom - top);
      });
      ctx.restore();
    },
  };

  const chartOptions = (dynamicTitle = "") => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: { display: false, //!!dynamicTitle
      text: dynamicTitle, font: { size: 1.8 }, color: "#0f172a" },
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => {
            const index = context.dataIndex;
            const row = chartIndexMappingRef.current[index];
            const partId = row?.part_id || "N/A";
            return `Part ID: ${partId}, Value: ${context.raw}`;
          },
        },
      },
    },
    scales: {
      x: { title: { display: true, text: "Date", font: { size: 1.4 }, color: "#475569" }, grid: { color: "rgba(200,200,200,0.3)" } },
      y: { title: { display: true, text: "Values (µm)", font: { size: 1.4 }, color: "#475569" }, grid: { color: "rgba(200,200,200,0.3)" } },
    },
  });

  // Dedicated options for the selected parameter chart, with onClick handler
  const paramChartOptions = (dynamicTitle = "") => ({
    ...chartOptions(dynamicTitle),
    onClick: (event, elements, chart) => {
      if (elements.length > 0 && selectedParam) {
        const idx = elements[0].index;
        const row = chartIndexMappingRef.current[idx];
        if (!row) return;

        const base = selectedParam.replace(/^val_/, "");
        const utlRaw = data[0]?.[`utl_${base}`];
        const ltlRaw = data[0]?.[`ltl_${base}`];
        const utl = utlRaw !== undefined ? parseFloat(utlRaw) : undefined;
        const ltl = ltlRaw !== undefined ? parseFloat(ltlRaw) : undefined;
        const nominal = utl !== undefined && ltl !== undefined ? (utl + ltl) / 2 : null;

        setModalData({
          parameter: selectedParam,
          title: titleMapping[selectedParam] || selectedParam,
          pointNumber: idx + 1,
          data: [row],
          utl,
          ltl,
          nominal,
          timeFieldName: "date_time",
        });
      }
    },
  });

  /* ---- Statistics & Chart Generation with tolerance filtering ---- */
  const computeParamStats = (key) => {
    if (!Array.isArray(data) || data.length === 0) return null;
    const base = key.replace(/^val_/, "");
    const utl = parseFloat(data[0]?.[`utl_${base}`]);
    const ltl = parseFloat(data[0]?.[`ltl_${base}`]);

    const rawValues = data.map(item => parseFloat(item[key])).filter(v => !isNaN(v));
    if (rawValues.length === 0) {
      return { cp: NaN, cpk: NaN, sigma: NaN, pist: NaN, max: NaN, min: NaN, utl, ltl, mean: NaN };
    }

    const validValues = (!isNaN(utl) && !isNaN(ltl))
      ? rawValues.filter(v => v >= ltl && v <= utl)
      : rawValues;

    const mean = validValues.reduce((a, b) => a + b, 0) / validValues.length;
    const sigma = validValues.length > 1
      ? Math.sqrt(validValues.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (validValues.length - 1))
      : 0;

    let cp = NaN, cpk = NaN, pist = NaN;
    if (!isNaN(utl) && !isNaN(ltl) && sigma > 0) {
      cp = (utl - ltl) / (6 * sigma);
      const cpu = (utl - mean) / (3 * sigma);
      const cpl = (mean - ltl) / (3 * sigma);
      cpk = Math.min(cpu, cpl);
      pist = (rawValues.filter(v => v >= ltl && v <= utl).length / rawValues.length) * 100;
    }

    return {
      cp, cpk, sigma, pist,
      max: Math.max(...validValues),
      min: Math.min(...validValues),
      utl, ltl, mean,
    };
  };

  useEffect(() => {
    if (selectedParam && Array.isArray(data) && data.length > 0) {
      setParamStats(computeParamStats(selectedParam));
    } else {
      setParamStats(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedParam, data]);

  const generateChartData = (key) => {
    if (!Array.isArray(data) || data.length === 0) return null;

    const base = key.replace(/^val_/, "");
    const utl = parseFloat(data[0]?.[`utl_${base}`]);
    const ltl = parseFloat(data[0]?.[`ltl_${base}`]);

    const sortedData = [...data].sort((a, b) => new Date(a.date_time || 0) - new Date(b.date_time || 0));

    // Keep only rows within tolerance if UTL/LTL are defined
    const keepRows = (!isNaN(utl) && !isNaN(ltl))
      ? sortedData.filter(item => {
          const val = parseFloat(item[key]);
          return !isNaN(val) && val >= ltl && val <= utl;
        })
      : sortedData;

    // Store mapping for modal click handler (chart index -> original row)
    chartIndexMappingRef.current = keepRows;

    if (keepRows.length === 0) {
      return { labels: [], datasets: [] };
    }

    const mappedData = keepRows.map(item => parseFloat(item[key]));
    const labels = keepRows.map(item => item.date_time ?? "Unknown Date");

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
          // Point size in vh (converted to px, since Chart.js needs a number).
          // Scales with screen height so it looks the same on laptop & desktop,
          // and is smaller than the old fixed 5px.
          pointRadius: vh(0.35),
          pointHoverRadius: vh(0.6),
          borderWidth: vh(0.18),
        },
        ...(isNaN(utl) ? [] : [{ label: `UTL: ${utl}`, data: new Array(keepRows.length).fill(utl), borderColor: "#ef4444", borderDash: [5, 5], pointStyle: false }]),
        ...(isNaN(ltl) ? [] : [{ label: `LTL: ${ltl}`, data: new Array(keepRows.length).fill(ltl), borderColor: "#ef4444", borderDash: [5, 5], pointStyle: false }]),
      ],
    };
  };

  const renderParamTabs = () => {
    if (!Array.isArray(data) || data.length === 0) return null;
    const availableParams = (dataKeysMapping[lineName] || []).filter(
      k => data[0][k] !== undefined && data[0][k] !== null && data[0][k] !== ""
    );
    return (
      <div className="param-tabs-wrapper">
        <div className="param-tabs">
          {availableParams.map(key => {
            const stats = key === selectedParam ? paramStats : computeParamStats(key);
            const cpk = stats?.cpk;
            let dot = "#10b981";
            if (cpk !== undefined && !isNaN(cpk)) {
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
                {titleMapping[key] || key}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const renderParamChart = () => {
    if (!selectedParam || !Array.isArray(data) || data.length === 0) return null;
    const chartData = generateChartData(selectedParam);
    if (!chartData) return null;
    const stats = paramStats;
    const getCpkColor = (v) => (v === undefined || isNaN(v)) ? "#64748b" : v < 1 ? "#ef4444" : v < 1.33 ? "#f59e0b" : "#10b981";
    const paramTitle = titleMapping[selectedParam] || selectedParam;
    return (
      <div className="param-chart-section">
        <div className="param-chart-header">
          <span className="param-chart-title">{paramTitle} Chart</span>
          <div className="param-chart-stats">
            <span className="stat-pill">Cp: <b style={{ color: getCpkColor(stats?.cp) }}>{stats && !isNaN(stats.cp) ? stats.cp.toFixed(3) : "—"}</b></span>
            <span className="stat-pill">CpK: <b style={{ color: getCpkColor(stats?.cpk) }}>{stats && !isNaN(stats.cpk) ? stats.cpk.toFixed(3) : "—"}</b></span>
            <span className="stat-pill">σ: <b>{stats && !isNaN(stats.sigma) ? stats.sigma.toFixed(3) : "—"}</b></span>
            <span className="stat-pill">PIST: <b>{stats && !isNaN(stats.pist) ? stats.pist.toFixed(1) : "—"}%</b></span>
            <span className="stat-pill">UTL: <b style={{ color: "#ef4444" }}>{stats && !isNaN(stats.utl) ? stats.utl : "—"}</b></span>
            <span className="stat-pill">LTL: <b style={{ color: "#ef4444" }}>{stats && !isNaN(stats.ltl) ? stats.ltl : "—"}</b></span>
            <span className="stat-pill">▲ Max: <b>{stats && !isNaN(stats.max) ? stats.max : "—"}</b></span>
            <span className="stat-pill">▽ Min: <b>{stats && !isNaN(stats.min) ? stats.min : "—"}</b></span>
          </div>
        </div>
        <div className="param-chart-canvas">
          <Line
            ref={(instance) => {
              chartCanvasRef.current = instance?.canvas ?? instance;
            }}
            data={chartData}
            options={paramChartOptions(`${paramTitle} Chart`)}
            plugins={[backgroundPlugin]}
          />
        </div>
      </div>
    );
  };

  const downloadPDF = async () => {
    if (!chartCanvasRef.current) {
      alert("No chart available to export. Please select a parameter first.");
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
      pdf.text("CMM Inspection Report", margin, margin + 8);
      pdf.setFontSize(12);

      let y = margin + 18;
      pdf.text(`Line: ${lineName}`, margin, y);
      y += 6;
      const { start: pdfStart, end: pdfEnd } = getEffectiveDates();
      pdf.text(`Date Range: ${pdfStart}  –  ${pdfEnd}`, margin, y);
      y += 6;
      pdf.text(`Revision: ${machine}`, margin, y);
      y += 6;
      if (partId) {
        pdf.text(`Part ID: ${partId}`, margin, y);
        y += 6;
      }
      if (selectedParam) {
        pdf.text(`Parameter: ${titleMapping[selectedParam] || selectedParam}`, margin, y);
        y += 8;
      }

      const canvas = chartCanvasRef.current;
      const imgData = canvas.toDataURL("image/png");
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      const availableHeight = pageHeight - y - margin;
      const finalHeight = Math.min(imgHeight, availableHeight);
      const finalWidth = (canvas.width * finalHeight) / canvas.height;

      pdf.addImage(imgData, "PNG", margin, y, finalWidth, finalHeight);
      pdf.save(`cmm_${selectedParam || "chart"}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Failed to generate PDF. Check console for details.");
    } finally {
      setIsLoading(false);
    }
  };

  const downloadCSV = () => {
    if (!data?.length) { alert("No data available!"); return; }
    const extraColumns = ["rev_no", "op_no", "measurement_plan"];
    const headers = ["Part ID", "Date", ...extraColumns, ...dataKeysMapping[lineName]];
    const csvRows = [headers.join(",")];
    data.forEach(row => {
      const rowData = headers.map(h => {
        if (h === "Part ID") return `"${row.part_id ?? ""}"`;
        if (h === "Date") return `"${row.date_time ?? ""}"`;
        return `"${row[h] ?? ""}"`;
      });
      csvRows.push(rowData.join(","));
    });
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "cmm_data.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const excludedKeys = [
    "@id", "@context", "@type",
    "system:classname", "system:navigation_id", "system:description",
    "system:icon_link", "system:ui_link", "system:relships", "system:rules",
    "matched_line",
  ];

  const columns = [
  ...new Set(
    tableData.flatMap(row => Object.keys(row))
  )
].filter(key => !excludedKeys.includes(key));

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

  return (
    <div className="cmm-page">
      <header className="page-hero">
        <h1 className="page-title">CMM Inspection Dashboard</h1>
      </header>

      <div className="filters-card">
        <form onSubmit={handleSubmit} className="filters-form">
          <div className="filter-group">
            <label htmlFor="lineName">Line</label>
            <select id="lineName" value={lineName} onChange={e => setLineName(e.target.value)} className="filter-select">
              <option value="">Select Line</option>
              {Object.keys(apiMapping).map(name => <option key={name} value={name}>{name}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <label htmlFor="machine">Revision</label>
            <select id="machine" value={machine} onChange={e => setMachine(e.target.value)} className="filter-select">
              <option value="">Select Revision</option>
              {machines.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <label htmlFor="startDate">Start Date</label>
            <input id="startDate" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="filter-input" />
          </div>
          <div className="filter-group">
            <label htmlFor="endDate">End Date</label>
            <input id="endDate" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="filter-input" />
          </div>
          <div className="filter-group">
            <label htmlFor="partId">Part ID</label>
            <input id="partId" type="text" value={partId} onChange={e => setPartId(e.target.value)} className="filter-input" placeholder="Enter Part ID (optional)" />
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

      {error && <div className="error-message">{error}</div>}

      <div ref={containerRef} className="charts-container">
        {data.length > 0 ? (
          <>
            {renderParamTabs()}
            {renderParamChart()}
          </>
        ) : hasFetched && !loading ? (
          <div className="no-data-message">
            <span>No data available to display.</span>
            <span className="empty-hint">Try adjusting filters or entering a Part ID.</span>
          </div>
        ) : null}
      </div>

      {tableData.length > 0 && (
        <div className="table-section">
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                  <tr>
                    <th>Sr. No.</th>
                    {columns.map(col => (
                      <th key={col}>{col}</th>
                    ))}
                  </tr>
              </thead>
              <tbody>
                  {tableData.map((row, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>

                      {columns.map(col => (
                        <td key={col}>
                          {row[col] ?? "N/A"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal for point details */}
      {modalData && (
        <div className="traceability-modal-overlay" onClick={() => setModalData(null)}>
          <div className="traceability-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-header-top">
                <div className="modal-title-section">
                  <span className="modal-badge">
                    Point {modalData.pointNumber || 1}
                  </span>
                  <h2 className="modal-title">{modalData.title || modalData.parameter}</h2>
                </div>
                <button className="modal-close-btn" onClick={() => setModalData(null)}>
                  &times;
                </button>
              </div>
              <div className="modal-info-grid">
                <div className="info-card">
                  <span className="info-label">UTL</span>
                  <span className="info-value">{modalData.utl ?? "-"}</span>
                </div>
                <div className="info-card">
                  <span className="info-label">LTL</span>
                  <span className="info-value">{modalData.ltl ?? "-"}</span>
                </div>
              </div>
            </div>
            <div className="modal-body">
              <table className="inspection-table">
                <thead>
                  <tr>
                    <th className="col-index">#</th>
                    <th className="col-serial">Part Serial No.</th>
                    <th className="col-time">Timestamp</th>
                    <th className="col-value">Actual Value</th>
                    <th className="col-dev">Deviation</th>
                  </tr>
                </thead>
                <tbody>
                  {modalData.data.map((item, i) => {
                    const val =
                      item[modalData.parameter] !== undefined
                        ? parseFloat(item[modalData.parameter])
                        : null;
                    const dev =
                      val != null && modalData.nominal != null
                        ? val - modalData.nominal
                        : null;
                    const devStr =
                      dev != null
                        ? (dev >= 0 ? "+" : "") + dev.toFixed(4)
                        : "-";
                    return (
                      <tr key={i}>
                        <td className="table-index">{i + 1}</td>
                        <td className="table-serial">
                          {item.part_id || "N/A"}
                        </td>
                        <td className="table-timestamp">
                          {item[modalData.timeFieldName]
                            ? new Date(
                                item[modalData.timeFieldName]
                              ).toLocaleString()
                            : ""}
                        </td>
                        <td className="table-number">
                          {val != null ? val.toFixed(4) : "-"}
                        </td>
                        <td
                          className={`table-number ${
                            dev > 0
                              ? "value-positive"
                              : dev < 0
                              ? "value-negative"
                              : ""
                          }`}
                        >
                          {devStr}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="modal-footer">
              <span className="record-count">
                {modalData.data.length} Record
                {modalData.data.length !== 1 ? "s" : ""}
              </span>
              <button
                className="modal-close-action"
                onClick={() => setModalData(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CMMPage;