import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";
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
import { Line, Scatter } from "react-chartjs-2";
import annotationPlugin from "chartjs-plugin-annotation";
import axios from "axios";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { debounce } from "lodash";
import "./Spcpage.css";
import Plot from "react-plotly.js";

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
  annotationPlugin
);

const SPCpage = () => {
  // State variables
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [data, setData] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedParameter, setSelectedParameter] = useState("");
  const [selectedMultigauge, setSelectedMultigauge] = useState("");
  const [processControlData, setProcessControlData] = useState(null);
  const [chartsData, setChartsData] = useState({
    x_bar: null,
    r: null,
    histogram_plot: null,
    scatter_plot: null,
    imr: null,
  });
  const [selectedCharts, setSelectedCharts] = useState({
    x_bar: false,
    r: false,
    histogram_plot: false,
    scatter_plot: false,
    imr: false,
  });
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(false);
  const [isNoDataAvailable, setIsNoDataAvailable] = useState(false);
  const [dateError, setDateError] = useState(null);
  const [filterValues, setFilterValues] = useState({
    multigauge: "",
    parameter: "",
    startDate: "",
    endDate: "",
    selectedCharts: "",
  });
  const [isAnyChartLoading, setIsAnyChartLoading] = useState(false);
  const [rawData, setRawData] = useState([]);

  // Refs
  const chartRefs = useRef({});
  const previousCharts = useRef(new Set());

  // Parameter mapping for display names to API keys
  const parameterMapping = useMemo(() => ({
    // IM OD mappings
    "OD4 35.0 OVAL": "d1",
    "OD2 45.0 AT L1": "d3",
    "OD2 45.0 AT L1 R/O": "d4",
    "OD1 40.0 AT L1": "d5",
    "OD1 39.0 R/O": "d6",
    "OD1 39.0 CYL": "d7",
    "OD2 45.0 AT L2": "d8",
    "OD2 45.0 AT L2 R/O": "d9",
    "OD2 45.0 AT L3": "d10",
    "OD2 45.0 AT L3 R/O": "d11",
    "OD3 39.0 AT L1": "d12",
    "OD3 39.0 AT L1 OVAL": "d13",
    "OD3 39.0 AT L2": "d14",
    "OD3 39.0 R/O": "d15",
    "OD4 35.0": "d16",
    "OD4 35.0 R/O": "d17",
    "ID1 28.5 AT L1": "d18",
    "ID1 28.5 AT L2": "d19",
    "ID1 28.0 R/O": "d20",
    "ID2 28.0 AT L1": "d21",
    "DIST2 65.9": "d24",
    "R/O OF FACE P27": "d25",
    "DIST1 170.0": "d26",
    // IM PCD mappings
    "PCD R/O": "d1",
    "DIP 22.788": "d2",
    // Input Pinion OD mappings
    "ID1 29.250 MM": "d1",
    "ID1 R/O": "d2",
    "SC04 OD1 L1 40.021": "d3",
    "SC04 OD1 L2 40.021": "d4",
    "OD1 R/O": "d5",
    "OD1 CYLIDRICITY": "d6",
    "Od7 47.5 MM": "d7",
    "OD3 41.8 MM": "d8",
    "OD4 47.5 MM": "d9",
    "SC07 OD5 L1 40.0 MM": "d10",
    "SC07 OD5 L2 40.0 MM": "d11",
    "OD5 R/O": "d12",
    "SC05 OD6 28.475 MM": "d13",
    "SC06 OD6 R/O OF 28.475": "d14",
    "OD7 23.0 MM": "d15",
    "Id16 R/O": "d16",
    "DIST1 31.0 MM": "d17",
    "DIST2 18.5 MM": "d18",
    "Id19 R/O": "d19",
    "DIST3 59.5 MM": "d20",
    "SC13 DIST4 105.5 MM": "d21",
    "DIST5 123.5 MM": "d22",
    "R/O FACE D P27": "d23",
    "R/O FACE E P28": "d24",
    "R/O TAPER FC P29": "d25",
    "R/O FC C P24": "d26",
    // Input Pinion PCD mappings
    "TCE": "d1",
    "TTCE": "d2",
    "FR": "d3",
    "Calculated DOP": "d4",
    "PCD": "d5",
    "OD 41.4 MM": "d7",
    // Intermediate OD GRT 1 & 2 mappings
    "OD1 L1": "d1",
    "OD1 L2": "d2",
    "OD1 CYLINDRICITY": "d3",
    "OD2 L2": "d4",
    "OD2 R/O L1": "d5",
    "OD2 R/O L2": "d6",
    "TCE 110T": "d8",
    "TTCE 110T": "d9",
    "FR 110T": "d10",
    "OBD": "d11",
    "TCE 25T": "d12",
    "TTCE 25T": "d13",
    "FR 25T": "d14",
    // PM OD mappings
    "OD1 39.0 AT L1": "d1",
    "OD1 39.0 AT L2": "d2",
    "OD1 39.0 R/O": "d3",
    "OD1 39.0 CYL": "d4",
    "OD2 45.0 AT L1": "d5",
    "OD2 45.0 AT L1 R/O": "d6",
    "OD2 45.0 AT L2": "d7",
    "OD2 45.0 AT L2 R/O": "d8",
    "OD2 45.0 AT L3": "d9",
    "OD2 45.0 AT L3 R/O": "d10",
    "OD3 39.0 AT L1": "d11",
    "OD3 39.0 AT L1 OVAL": "d12",
    "OD3 39.0 AT L2": "d13",
    "OD3 39.0 R/O": "d14",
    "OD4 35.0": "d15",
    "OD4 35.0 OVAL": "d16",
    "OD4 35.0 R/O": "d17",
    "ID1 28.5 AT L1": "d18",
    "ID1 28.5 AT L2": "d19",
    "ID1 28.0 R/O": "d20",
    "ID2 28.0 AT L1": "d21",
    "ID2 28.0 AT L2": "d22",
    "DIST2 65.9": "d23",
    "R/O OF FACE P27": "d24",
    "DIST1 170.0": "d25",
    // PM PCD mappings
    "DIP 22.788": "d2",
  }), []);

  // Helper function to format date
  const formatDate = useCallback((date) => {
    const d = new Date(date);
    return d.toISOString().split("T")[0];
  }, []);

  // Calculate SPC statistics from raw data
  const calculateSPCStatistics = useCallback((values, subgroupSize = 5) => {
    if (!values || values.length === 0) return null;

    const n = values.length;
    const mean = values.reduce((a, b) => a + b, 0) / n;

    // Calculate standard deviation
    const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
    const variance = squaredDiffs.reduce((a, b) => a + b, 0) / (n - 1);
    const stdDev = Math.sqrt(variance);

    // Create subgroups
    const subgroups = [];
    for (let i = 0; i < n; i += subgroupSize) {
      subgroups.push(values.slice(i, Math.min(i + subgroupSize, n)));
    }

    // Filter out incomplete subgroups if needed
    const fullSubgroups = subgroups.filter(sg => sg.length === subgroupSize);

    if (fullSubgroups.length === 0) return null;

    // Calculate X-bar and R for each subgroup
    const xBars = fullSubgroups.map(sg => sg.reduce((a, b) => a + b, 0) / sg.length);
    const ranges = fullSubgroups.map(sg => Math.max(...sg) - Math.min(...sg));

    const xBarMean = xBars.reduce((a, b) => a + b, 0) / xBars.length;
    const rBar = ranges.reduce((a, b) => a + b, 0) / ranges.length;

    // Constants for control limits (A2, D3, D4 for n=5)
    const A2 = 0.577;
    const D3 = 0;
    const D4 = 2.114;

    // Control limits
    const ucl_x_bar = xBarMean + A2 * rBar;
    const lcl_x_bar = xBarMean - A2 * rBar;
    const ucl_r = D4 * rBar;
    const lcl_r = D3 * rBar;

    // Specification limits (using ±3σ as example)
    const usl = mean + 3 * stdDev;
    const lsl = mean - 3 * stdDev;

    // Process capability indices
    const cp = (usl - lsl) / (6 * stdDev);
    const cpu = (usl - mean) / (3 * stdDev);
    const cpl = (mean - lsl) / (3 * stdDev);
    const cpk = Math.min(cpu, cpl);

    // Performance indices
    const pp = (usl - lsl) / (6 * stdDev);
    const ppu = (usl - mean) / (3 * stdDev);
    const ppl = (mean - lsl) / (3 * stdDev);
    const ppk = Math.min(ppu, ppl);

    // PIST percentage
    const pist_percentage = ((values.filter(v => v > usl || v < lsl).length / n) * 100).toFixed(2);

    return {
      mean,
      stdDev,
      xBarMean,
      rBar,
      ucl_x_bar,
      lcl_x_bar,
      ucl_r,
      lcl_r,
      usl,
      lsl,
      cp,
      cpk,
      pp,
      ppk,
      pist_percentage,
      fullSubgroups,
      xBars,
      ranges,
      n
    };
  }, []);

  // Calculate IMR statistics
  const calculateIMRStatistics = useCallback((values) => {
    if (!values || values.length < 2) return null;

    const n = values.length;
    const mean = values.reduce((a, b) => a + b, 0) / n;

    // Calculate moving ranges
    const mr = [];
    for (let i = 1; i < n; i++) {
      mr.push(Math.abs(values[i] - values[i - 1]));
    }

    const mrMean = mr.reduce((a, b) => a + b, 0) / mr.length;

    // Constants for I-MR chart
    const E2 = 2.66;
    const D3 = 0;
    const D4 = 3.267;

    const ucl_imr = mean + E2 * mrMean;
    const lcl_imr = mean - E2 * mrMean;
    const ucl_mr = D4 * mrMean;
    const lcl_mr = D3 * mrMean;

    const stdDev = mrMean / 1.128;
    const usl = mean + 3 * stdDev;
    const lsl = mean - 3 * stdDev;

    return {
      mean,
      mrMean,
      ucl_imr,
      lcl_imr,
      ucl_mr,
      lcl_mr,
      usl_imr: usl,
      lsl_imr: lsl,
      mr,
      stdDev
    };
  }, []);

  // Fetch raw data from collection endpoint
  const fetchRawData = useCallback(async (multigauge, startDate, endDate) => {
    try {
      console.log(`Fetching data from: https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${multigauge}`);

      const response = await axios.get(
        `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${multigauge}`,
        {
          withCredentials: true, // Include credentials for authentication
        }
      );

      console.log("API Response:", response.data);

      // Handle different response formats - CHECK FOR 'objects' PROPERTY
      let dataArray = [];

      if (response.data && response.data.objects && Array.isArray(response.data.objects)) {
        // The API returns {objects: Array, result_complete: false}
        dataArray = response.data.objects;
        console.log(`Found ${dataArray.length} records in 'objects' property`);
      } else if (Array.isArray(response.data)) {
        dataArray = response.data;
      } else if (response.data && typeof response.data === 'object') {
        // Check other common collection properties
        if (response.data['@graph']) {
          dataArray = response.data['@graph'];
        } else if (response.data.items) {
          dataArray = response.data.items;
        } else if (response.data.data) {
          dataArray = response.data.data;
        } else if (response.data.results) {
          dataArray = response.data.results;
        } else {
          // If it's a single object, wrap it in an array
          dataArray = [response.data];
        }
      }

      console.log(`Parsed ${dataArray.length} records`);

      if (dataArray.length === 0) {
        return [];
      }

      // Filter by date range
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);

      console.log(`Filtering between ${start.toISOString()} and ${end.toISOString()}`);

      const filteredData = dataArray.filter(item => {
        if (!item.time_stamp) {
          console.warn("Item missing time_stamp:", item);
          return false;
        }
        const itemDate = new Date(item.time_stamp);
        const isInRange = itemDate >= start && itemDate <= end;
        if (!isInRange) {
          // Log first few out-of-range items for debugging
          if (Math.random() < 0.01) { // Log ~1% of items
            console.log(`Item date ${item.time_stamp} is outside range`);
          }
        }
        return isInRange;
      });

      console.log(`Filtered to ${filteredData.length} records within date range`);

      // Sort by timestamp
      filteredData.sort((a, b) => new Date(a.time_stamp) - new Date(b.time_stamp));

      // Log date range of filtered data
      if (filteredData.length > 0) {
        const firstDate = new Date(filteredData[0].time_stamp);
        const lastDate = new Date(filteredData[filteredData.length - 1].time_stamp);
        console.log(`Data date range: ${firstDate.toISOString()} to ${lastDate.toISOString()}`);
      }

      return filteredData;
    } catch (error) {
      console.error("Error fetching raw data:", error);
      if (error.response && error.response.status === 401) {
        console.error("Authentication required. Please log in first.");
        alert("Authentication required. Please log in to access the data.");
      }
      throw error;
    }
  }, []);

  // Main data fetching function
  const fetchAllData = useCallback(
    debounce(async (filters) => {
      try {
        setLoading(true);
        setIsAnyChartLoading(true);
        setInitialLoading(true);

        // Reset charts data
        setChartsData({
          x_bar: null,
          r: null,
          histogram_plot: null,
          scatter_plot: null,
          imr: null,
        });
        setData(null);

        // Fetch raw data
        const rawDataResult = await fetchRawData(
          filters.multigauge,
          filters.startDate,
          filters.endDate
        );

        setRawData(rawDataResult);

        if (!rawDataResult || rawDataResult.length === 0) {
          console.log("No data available for selected criteria");
          setIsNoDataAvailable(true);
          setLoading(false);
          setIsAnyChartLoading(false);
          setInitialLoading(false);
          return;
        }

        setIsNoDataAvailable(false);

        // Get the API key for the selected parameter
        const apiKey = parameterMapping[filters.parameter];

        if (!apiKey) {
          console.error("No API key mapping found for parameter:", filters.parameter);
          setIsNoDataAvailable(true);
          setLoading(false);
          setIsAnyChartLoading(false);
          setInitialLoading(false);
          return;
        }

        console.log(`Using API key: ${apiKey} for parameter: ${filters.parameter}`);

        // Extract values for the selected parameter
        const values = rawDataResult
          .map(item => {
            const value = item[apiKey];
            return parseFloat(value);
          })
          .filter(v => !isNaN(v) && isFinite(v));

        console.log(`Extracted ${values.length} valid values for ${apiKey}`);

        if (values.length === 0) {
          setIsNoDataAvailable(true);
          setLoading(false);
          setIsAnyChartLoading(false);
          setInitialLoading(false);
          return;
        }

        // Calculate SPC statistics
        const spcStats = calculateSPCStatistics(values, 5);
        const imrStats = calculateIMRStatistics(values);

        if (!spcStats) {
          console.error("Failed to calculate SPC statistics - insufficient data for subgroups");
          setIsNoDataAvailable(true);
          setLoading(false);
          setIsAnyChartLoading(false);
          setInitialLoading(false);
          return;
        }

        // Set process control data
        const controlData = {
          cp: spcStats.cp,
          cpk: spcStats.cpk,
          pp: spcStats.pp,
          ppk: spcStats.ppk,
          pist_percentage: spcStats.pist_percentage,
          std_dev: spcStats.stdDev
        };

        setProcessControlData(controlData);

        // Process charts based on selection
        const chartsToProcess = Object.keys(filters.selectedCharts).filter(
          (chartType) => filters.selectedCharts[chartType]
        );

        console.log(`Processing charts: ${chartsToProcess.join(', ')}`);

        chartsToProcess.forEach(chartType => {
          processChartData(chartType, values, rawDataResult, spcStats, imrStats, controlData, apiKey);
        });

      } catch (error) {
        console.error("Error in fetchAllData:", error);
        setIsNoDataAvailable(true);
      } finally {
        setLoading(false);
        setIsAnyChartLoading(false);
        setInitialLoading(false);
      }
    }, 300),
    [fetchRawData, parameterMapping, calculateSPCStatistics, calculateIMRStatistics]
  );

  // Process chart data
  const processChartData = useCallback((
    chartType,
    values,
    rawDataResult,
    spcStats,
    imrStats,
    controlData,
    apiKey
  ) => {
    const { cp, cpk, pp, ppk, pist_percentage, std_dev } = controlData;

    const getIndicatorStyle = (value) => {
      if (value < 1) {
        return {
          backgroundColor: "rgba(255, 0, 0, 0.5)",
          borderColor: "rgba(255, 0, 0, 1)",
          borderWidth: 2,
        };
      }
      if (value >= 1 && value <= 1.33) {
        return {
          backgroundColor: "rgba(255, 255, 0, 0.5)",
          borderColor: "rgba(255, 255, 0, 1)",
          borderWidth: 2,
        };
      }
      return {
        backgroundColor: "rgba(0, 255, 0, 0.5)",
        borderColor: "rgba(0, 255, 0, 1)",
        borderWidth: 2,
      };
    };

    console.log(`Processing ${chartType} chart with ${values.length} values`);

    switch (chartType) {
      case "x_bar":
        const pointBackgroundColors = spcStats.xBars.map((value) =>
          value > spcStats.ucl_x_bar || value < spcStats.lcl_x_bar ? "red" : "blue"
        );

        setChartsData((prev) => ({
          ...prev,
          x_bar: {
            labels: spcStats.xBars.map((_, index) => `${index + 1}`),
            datasets: [
              {
                label: "X-Bar Values",
                data: spcStats.xBars,
                borderColor: "teal",
                pointBackgroundColor: pointBackgroundColors,
                pointStyle: "circle",
                borderWidth: 0.5,
              },
              {
                label: `LCL: ${spcStats.lcl_x_bar.toFixed(4)}`,
                data: spcStats.xBars.map(() => spcStats.lcl_x_bar),
                borderColor: "red",
                pointRadius: 0,
              },
              {
                label: `CL: ${spcStats.xBarMean.toFixed(4)}`,
                data: spcStats.xBars.map(() => spcStats.xBarMean),
                borderColor: "blue",
                pointRadius: 0,
              },
              {
                label: `UCL: ${spcStats.ucl_x_bar.toFixed(4)}`,
                data: spcStats.xBars.map(() => spcStats.ucl_x_bar),
                borderColor: "red",
                pointRadius: 0,
              },
              {
                label: `LSL: ${spcStats.lsl.toFixed(4)}`,
                data: spcStats.xBars.map(() => spcStats.lsl),
                borderColor: "green",
                pointRadius: 0,
                borderDash: [5, 5],
              },
              {
                label: `USL: ${spcStats.usl.toFixed(4)}`,
                data: spcStats.xBars.map(() => spcStats.usl),
                borderColor: "green",
                pointRadius: 0,
                borderDash: [5, 5],
              },
            ],
          },
        }));
        break;

      case "r":
        const rPointBackgroundColors = spcStats.ranges.map((value) =>
          value > spcStats.ucl_r || value < spcStats.lcl_r ? "red" : "blue"
        );

        setChartsData((prev) => ({
          ...prev,
          r: {
            labels: spcStats.ranges.map((_, index) => `${index + 1}`),
            datasets: [
              {
                label: "R-Bar Values",
                data: spcStats.ranges,
                borderColor: "green",
                pointBackgroundColor: rPointBackgroundColors,
                pointStyle: "circle",
                borderWidth: 0.5,
              },
              {
                label: `LCL: ${spcStats.lcl_r.toFixed(4)}`,
                data: spcStats.ranges.map(() => spcStats.lcl_r),
                borderColor: "red",
                borderDash: [5, 5],
                pointRadius: 0,
              },
              {
                label: `CL: ${spcStats.rBar.toFixed(4)}`,
                data: spcStats.ranges.map(() => spcStats.rBar),
                borderColor: "blue",
                pointRadius: 0,
              },
              {
                label: `UCL: ${spcStats.ucl_r.toFixed(4)}`,
                data: spcStats.ranges.map(() => spcStats.ucl_r),
                borderColor: "red",
                borderDash: [5, 5],
                pointRadius: 0,
              },
            ],
          },
        }));
        break;

      case "histogram_plot":
        // Calculate histogram bins
        const numBins = Math.min(30, Math.ceil(Math.sqrt(values.length)));
        const minVal = Math.min(...values);
        const maxVal = Math.max(...values);
        const range = maxVal - minVal;
        const binWidth = range / numBins;

        const bins = Array(numBins).fill(0);
        const binLabels = [];

        for (let i = 0; i < numBins; i++) {
          binLabels.push(minVal + i * binWidth + binWidth / 2);
        }

        values.forEach(val => {
          const binIndex = Math.min(Math.floor((val - minVal) / binWidth), numBins - 1);
          bins[binIndex]++;
        });

        // Generate bell curve
        const smoothXValues = [];
        const smoothYValues = [];
        const step = range / 100;

        for (let x = minVal - binWidth; x <= maxVal + binWidth; x += step) {
          smoothXValues.push(x);
          const exponent = -Math.pow(x - spcStats.mean, 2) / (2 * Math.pow(spcStats.stdDev, 2));
          const y = (values.length * binWidth) * (1 / (spcStats.stdDev * Math.sqrt(2 * Math.PI))) * Math.exp(exponent);
          smoothYValues.push(y);
        }

        setData({
          binLabels,
          bins,
          smoothXValues,
          smoothYValues,
          usl: spcStats.usl,
          lsl: spcStats.lsl,
          cl: spcStats.mean,
          maxYValue: Math.max(...bins)
        });
        break;

      case "scatter_plot":
        const scatterData = values.map((value, index) => ({
          x: index + 1,
          y: value,
          part_id: rawDataResult[index]?.part_nbr || "N/A"
        }));

        setChartsData((prev) => ({
          ...prev,
          scatter_plot: {
            datasets: [
              {
                label: "Measurement Values",
                data: scatterData,
                borderColor: "green",
                pointStyle: "circle",
                backgroundColor: "rgba(0, 128, 0, 0.5)",
              },
            ],
          },
        }));
        break;

      case "imr":
        const imrValues = values.map((value, index) => ({
          x: index + 1,
          y: value,
          part_id: rawDataResult[index]?.part_nbr || "N/A"
        }));

        const pointBackgroundColorsImr = values.map((value) =>
          value >= imrStats.lsl_imr && value <= imrStats.usl_imr ? "blue" : "red"
        );

        const pointBackgroundColorsMr = imrStats.mr.map((value) =>
          value > imrStats.ucl_mr || value < imrStats.lcl_mr ? "red" : "blue"
        );

        setChartsData((prev) => ({
          ...prev,
          individualChart: {
            labels: values.map((_, index) => `${index + 1}`),
            datasets: [
              {
                label: "Individual Values",
                data: values,
                borderColor: "green",
                backgroundColor: "rgba(0, 0, 255, 0.2)",
                fill: false,
                pointBackgroundColor: pointBackgroundColorsImr,
                pointStyle: "circle",
                borderWidth: 0.5,
              },
              {
                label: `CL: ${imrStats.mean.toFixed(4)}`,
                data: new Array(values.length).fill(imrStats.mean),
                borderColor: "black",
                pointRadius: 0,
              },
              {
                label: `UCL: ${imrStats.ucl_imr.toFixed(4)}`,
                data: new Array(values.length).fill(imrStats.ucl_imr),
                borderColor: "red",
                pointRadius: 0,
              },
              {
                label: `LCL: ${imrStats.lcl_imr.toFixed(4)}`,
                data: new Array(values.length).fill(imrStats.lcl_imr),
                borderColor: "red",
                pointRadius: 0,
              },
              {
                label: `USL: ${imrStats.usl_imr.toFixed(4)}`,
                data: new Array(values.length).fill(imrStats.usl_imr),
                borderColor: "green",
                pointRadius: 0,
                borderDash: [5, 5],
              },
              {
                label: `LSL: ${imrStats.lsl_imr.toFixed(4)}`,
                data: new Array(values.length).fill(imrStats.lsl_imr),
                borderColor: "green",
                pointRadius: 0,
                borderDash: [5, 5],
              },
            ],
          },
          movingRangeChart: {
            labels: imrStats.mr.map((_, index) => `${index + 1}`),
            datasets: [
              {
                label: "Moving Range",
                data: imrStats.mr,
                borderColor: "green",
                backgroundColor: "rgba(0, 255, 0, 0.2)",
                fill: false,
                pointBackgroundColor: pointBackgroundColorsMr,
                pointStyle: "circle",
                borderWidth: 0.5,
              },
              {
                label: `CL: ${imrStats.mrMean.toFixed(4)}`,
                data: new Array(imrStats.mr.length).fill(imrStats.mrMean),
                borderColor: "black",
                pointRadius: 0,
              },
              {
                label: `UCL: ${imrStats.ucl_mr.toFixed(4)}`,
                data: new Array(imrStats.mr.length).fill(imrStats.ucl_mr),
                borderColor: "red",
                pointRadius: 0,
              },
              {
                label: `LCL: ${imrStats.lcl_mr.toFixed(4)}`,
                data: new Array(imrStats.mr.length).fill(imrStats.lcl_mr),
                borderColor: "red",
                pointRadius: 0,
              },
            ],
          },
        }));
        break;

      default:
        break;
    }
  }, []);

  // Validate dates
  const validateDates = useCallback(() => {
    setDateError("");

    if (!startDate || !endDate) {
      setDateError("Both start and end dates must be selected");
      return false;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
      setDateError("End date cannot be earlier than start date");
      return false;
    }

    return true;
  }, [startDate, endDate]);

  // Apply filters
  const applyFilters = useCallback(() => {
    if (!validateDates()) return;
    if (!selectedParameter) {
      alert("Please select a parameter");
      return;
    }
    if (!selectedMultigauge) {
      alert("Please select a multigauge");
      return;
    }

    setIsSubmitted(true);
    setInitialLoading(true);
    setIsNoDataAvailable(false);

    const newFilters = {
      multigauge: selectedMultigauge,
      parameter: selectedParameter,
      startDate: startDate,
      endDate: endDate,
      selectedCharts: selectedCharts,
    };

    setFilterValues(newFilters);
    fetchAllData(newFilters);
  }, [
    selectedMultigauge,
    selectedParameter,
    startDate,
    endDate,
    selectedCharts,
    validateDates,
    fetchAllData,
  ]);

  // Chart options
  const chartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            usePointStyle: true,
            boxWidth: 6,
          },
        },
        tooltip: {
          enabled: true,
          callbacks: {
            label: function (context) {
              const raw = context.raw || {};
              const datasetLabel = context.dataset.label || "";
              const value = raw?.y ?? context.parsed?.y ?? context.formattedValue;
              return `${datasetLabel}: ${typeof value === 'number' ? value.toFixed(4) : value}`;
            },
          },
        },
      },
      scales: {
        x: {
          title: {
            display: true,
            text: "Subgroup",
            font: { size: 14 },
            color: "#666",
          },
          grid: {
            display: true,
            color: "rgba(200, 200, 200, 0.3)",
          },
        },
        y: {
          title: {
            display: true,
            text: "Values",
            font: { size: 14 },
            color: "#666",
          },
          beginAtZero: false,
          grid: {
            display: true,
            color: "rgba(200, 200, 200, 0.3)",
          },
        },
      },
    }),
    []
  );

  // Scatter chart options
  const scatterChartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            usePointStyle: true,
            boxWidth: 6,
          },
        },
        tooltip: {
          enabled: true,
          callbacks: {
            label: function (context) {
              const raw = context.raw || {};
              const value = raw.y;
              const partId = raw.part_id || 'N/A';
              return `Value: ${value?.toFixed(4)}, Part: ${partId}`;
            },
          },
        },
      },
      scales: {
        x: {
          title: {
            display: true,
            text: "Sample Number",
            font: { size: 14 },
            color: "#666",
          },
          grid: {
            display: true,
            color: "rgba(200, 200, 200, 0.3)",
          },
        },
        y: {
          title: {
            display: true,
            text: "Measurement Value",
            font: { size: 14 },
            color: "#666",
          },
          beginAtZero: false,
          grid: {
            display: true,
            color: "rgba(200, 200, 200, 0.3)",
          },
        },
      },
    }),
    []
  );

  // Handlers
  const handleChartSelectionChange = useCallback((chartName) => {
    setSelectedCharts((prevState) => ({
      ...prevState,
      [chartName]: !prevState[chartName],
    }));
  }, []);

  const handleParameterChange = useCallback((e) => {
    setSelectedParameter(e.target.value);
  }, []);

  const handleStartDateChange = (e) => {
    const newStartDate = e.target.value;
    setStartDate(newStartDate);

    if (endDate && new Date(endDate) < new Date(newStartDate)) {
      setEndDate("");
    }
  };

  const handleEndDateChange = (e) => {
    const newEndDate = e.target.value;
    setEndDate(newEndDate);
  };

  const handleSelectedmultiguage = (e) => {
    setSelectedMultigauge(e.target.value);
    setSelectedParameter("");
  };

  const getIndicatorStyle = (value) => {
    if (value < 1) {
      return {
        backgroundColor: "rgba(255, 0, 0, 0.5)",
        borderColor: "rgba(255, 0, 0, 1)",
        borderWidth: 2,
      };
    }
    if (value >= 1 && value <= 1.33) {
      return {
        backgroundColor: "rgba(255, 255, 0, 0.5)",
        borderColor: "rgba(255, 255, 0, 1)",
        borderWidth: 2,
      };
    }
    return {
      backgroundColor: "rgba(0, 255, 0, 0.5)",
      borderColor: "rgba(0, 255, 0, 1)",
      borderWidth: 2,
    };
  };

  // Generate PDF
  const generatePDF = useCallback(() => {
    if (!chartRefs.current || Object.keys(chartRefs.current).length === 0) {
      alert("No charts available to download");
      return;
    }

    const doc = new jsPDF("landscape");

    const promises = Object.entries(chartRefs.current).map(
      ([key, chart], index) => {
        if (!chart || !(chart instanceof HTMLElement)) {
          console.warn(`Chart ${key} is NOT a valid HTML element!`, chart);
          return Promise.resolve();
        }

        return html2canvas(chart, {
          scale: 2,
          useCORS: true,
          willReadFrequently: true,
          backgroundColor: '#ffffff',
        })
          .then((canvas) => {
            const imgData = canvas.toDataURL("image/png");
            const imgWidth = 250;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            if (index !== 0) doc.addPage();

            doc.setFont("helvetica", "bold");
            doc.setFontSize(16);
            doc.text(key.toUpperCase() + " Chart", 10, 10);
            doc.addImage(imgData, "PNG", 10, 20, imgWidth, imgHeight);
          })
          .catch((err) => console.error(`Error capturing chart ${key}:`, err));
      }
    );

    Promise.all(promises)
      .then(() => {
        doc.save("SPC_Report.pdf");
      })
      .catch((err) => console.error("PDF generation error:", err));
  }, []);

  const cpStyle = getIndicatorStyle(processControlData?.cp ?? 0);
  const cpkStyle = getIndicatorStyle(processControlData?.cpk ?? 0);
  const ppStyle = getIndicatorStyle(processControlData?.pp ?? 0);
  const ppkStyle = getIndicatorStyle(processControlData?.ppk ?? 0);

  return (
    <div className="spc-container">
      <h1>Kalyani Transmission Technology - SPC Analysis</h1>

      <div className="form-containerr">
        <div className="form-groupp">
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
            <option value="kln_mul_intermediate_od_grt_1">Inter OD grt-1</option>
            <option value="kln_mul_intermediate_od_grt_2">Inter OD grt-2</option>
            <option value="kln_mul_pm_od">PM OD</option>
            <option value="kln_mul_pm_pcd">PM PCD</option>
          </select>
        </div>

        <div className="form-groupp">
          <label htmlFor="parameter" className="form-labell">
            Select Parameter:
          </label>
          <select
            value={selectedParameter}
            onChange={handleParameterChange}
            className="form-select"
          >
            <option value="">Select Parameter</option>
            {selectedMultigauge === "kln_mul_im_od" && (
              <>
                <option value="OD4 35.0 OVAL">OD4 35.0 OVAL</option>
                <option value="OD2 45.0 AT L1">OD2 45.0 AT L1</option>
                <option value="OD2 45.0 AT L1 R/O">OD2 45.0 AT L1 R/O</option>
                <option value="OD1 40.0 AT L1">OD1 40.0 AT L1</option>
                <option value="OD1 39.0 R/O">OD1 39.0 R/O</option>
                <option value="OD1 39.0 CYL">OD1 39.0 CYL</option>
                <option value="OD2 45.0 AT L2">OD2 45.0 AT L2</option>
                <option value="OD2 45.0 AT L2 R/O">OD2 45.0 AT L2 R/O</option>
                <option value="OD2 45.0 AT L3">OD2 45.0 AT L3</option>
                <option value="OD2 45.0 AT L3 R/O">OD2 45.0 AT L3 R/O</option>
                <option value="OD3 39.0 AT L1">OD3 39.0 AT L1</option>
                <option value="OD3 39.0 AT L1 OVAL">OD3 39.0 AT L1 OVAL</option>
                <option value="OD3 39.0 AT L2">OD3 39.0 AT L2</option>
                <option value="OD3 39.0 R/O">OD3 39.0 R/O</option>
                <option value="OD4 35.0">OD4 35.0</option>
                <option value="OD4 35.0 R/O">OD4 35.0 R/O</option>
                <option value="ID1 28.5 AT L1">ID1 28.5 AT L1</option>
                <option value="ID1 28.5 AT L2">ID1 28.5 AT L2</option>
                <option value="ID1 28.0 R/O">ID1 28.0 R/O</option>
                <option value="ID2 28.0 AT L1">ID2 28.0 AT L1</option>
                <option value="DIST2 65.9">DIST2 65.9</option>
                <option value="R/O OF FACE P27">R/O OF FACE P27</option>
                <option value="DIST1 170.0">DIST1 170.0</option>
              </>
            )}
            {selectedMultigauge === "kln_mul_im_pcd" && (
              <>
                <option value="PCD R/O">PCD R/O</option>
                <option value="DIP 22.788">DIP 22.788</option>
              </>
            )}
            {selectedMultigauge === "kln_input_mul_od" && (
              <>
                <option value="ID1 29.250 MM">ID1 29.250 MM</option>
                <option value="ID1 R/O">ID1 R/O</option>
                <option value="SC04 OD1 L1 40.021">SC04 OD1 L1 40.021</option>
                <option value="SC04 OD1 L2 40.021">SC04 OD1 L2 40.021</option>
                <option value="OD1 R/O">OD1 R/O</option>
                <option value="OD1 CYLIDRICITY">OD1 CYLIDRICITY</option>
                <option value="Od7 47.5 MM">Od7 47.5 MM</option>
                <option value="OD3 41.8 MM">OD3 41.8 MM</option>
                <option value="OD4 47.5 MM">OD4 47.5 MM</option>
                <option value="SC07 OD5 L1 40.0 MM">SC07 OD5 L1 40.0 MM</option>
                <option value="SC07 OD5 L2 40.0 MM">SC07 OD5 L2 40.0 MM</option>
                <option value="OD5 R/O">OD5 R/O</option>
                <option value="SC05 OD6 28.475 MM">SC05 OD6 28.475 MM</option>
                <option value="SC06 OD6 R/O OF 28.475">SC06 OD6 R/O OF 28.475</option>
                <option value="OD7 23.0 MM">OD7 23.0 MM</option>
                <option value="Id16 R/O">Id16 R/O</option>
                <option value="DIST1 31.0 MM">DIST1 31.0 MM</option>
                <option value="DIST2 18.5 MM">DIST2 18.5 MM</option>
                <option value="Id19 R/O">Id19 R/O</option>
                <option value="DIST3 59.5 MM">DIST3 59.5 MM</option>
                <option value="SC13 DIST4 105.5 MM">SC13 DIST4 105.5 MM</option>
                <option value="DIST5 123.5 MM">DIST5 123.5 MM</option>
                <option value="R/O FACE D P27">R/O FACE D P27</option>
                <option value="R/O FACE E P28">R/O FACE E P28</option>
                <option value="R/O TAPER FC P29">R/O TAPER FC P29</option>
                <option value="R/O FC C P24">R/O FC C P24</option>
              </>
            )}
            {selectedMultigauge === "kln_input_mul_pcd" && (
              <>
                <option value="TCE">TCE</option>
                <option value="TTCE">TTCE</option>
                <option value="FR">FR</option>
                <option value="Calculated DOP">Calculated DOP</option>
                <option value="PCD">PCD</option>
                <option value="OD 41.4 MM">OD 41.4 MM</option>
              </>
            )}
            {selectedMultigauge === "kln_mul_intermediate_od_grt_1" && (
              <>
                <option value="OD1 L1">OD1 L1</option>
                <option value="OD1 L2">OD1 L2</option>
                <option value="OD1 CYLINDRICITY">OD1 CYLINDRICITY</option>
                <option value="OD2 L2">OD2 L2</option>
                <option value="OD2 R/O L1">OD2 R/O L1</option>
                <option value="OD2 R/O L2">OD2 R/O L2</option>
                <option value="TCE 110T">TCE 110T</option>
                <option value="TTCE 110T">TTCE 110T</option>
                <option value="FR 110T">FR 110T</option>
                <option value="OBD">OBD</option>
                <option value="TCE 25T">TCE 25T</option>
                <option value="TTCE 25T">TTCE 25T</option>
                <option value="FR 25T">FR 25T</option>
              </>
            )}
            {selectedMultigauge === "kln_mul_intermediate_od_grt_2" && (
              <>
                <option value="OD1 L1">OD1 L1</option>
                <option value="OD1 L2">OD1 L2</option>
                <option value="OD1 CYLINDRICITY">OD1 CYLINDRICITY</option>
                <option value="OD2 L2">OD2 L2</option>
                <option value="OD2 R/O L1">OD2 R/O L1</option>
                <option value="OD2 R/O L2">OD2 R/O L2</option>
                <option value="TCE 110T">TCE 110T</option>
                <option value="TTCE 110T">TTCE 110T</option>
                <option value="FR 110T">FR 110T</option>
                <option value="OBD">OBD</option>
                <option value="TCE 25T">TCE 25T</option>
                <option value="TTCE 25T">TTCE 25T</option>
                <option value="FR 25T">FR 25T</option>
              </>
            )}
            {selectedMultigauge === "kln_mul_pm_od" && (
              <>
                <option value="OD1 39.0 AT L1">OD1 39.0 AT L1</option>
                <option value="OD1 39.0 AT L2">OD1 39.0 AT L2</option>
                <option value="OD1 39.0 R/O">OD1 39.0 R/O</option>
                <option value="OD1 39.0 CYL">OD1 39.0 CYL</option>
                <option value="OD2 45.0 AT L1">OD2 45.0 AT L1</option>
                <option value="OD2 45.0 AT L1 R/O">OD2 45.0 AT L1 R/O</option>
                <option value="OD2 45.0 AT L2">OD2 45.0 AT L2</option>
                <option value="OD2 45.0 AT L2 R/O">OD2 45.0 AT L2 R/O</option>
                <option value="OD2 45.0 AT L3">OD2 45.0 AT L3</option>
                <option value="OD2 45.0 AT L3 R/O">OD2 45.0 AT L3 R/O</option>
                <option value="OD3 39.0 AT L1">OD3 39.0 AT L1</option>
                <option value="OD3 39.0 AT L1 OVAL">OD3 39.0 AT L1 OVAL</option>
                <option value="OD3 39.0 AT L2">OD3 39.0 AT L2</option>
                <option value="OD3 39.0 R/O">OD3 39.0 R/O</option>
                <option value="OD4 35.0">OD4 35.0</option>
                <option value="OD4 35.0 OVAL">OD4 35.0 OVAL</option>
                <option value="OD4 35.0 R/O">OD4 35.0 R/O</option>
                <option value="ID1 28.5 AT L1">ID1 28.5 AT L1</option>
                <option value="ID1 28.5 AT L2">ID1 28.5 AT L2</option>
                <option value="ID1 28.0 R/O">ID1 28.0 R/O</option>
                <option value="ID2 28.0 AT L1">ID2 28.0 AT L1</option>
                <option value="ID2 28.0 AT L2">ID2 28.0 AT L2</option>
                <option value="DIST2 65.9">DIST2 65.9</option>
                <option value="R/O OF FACE P27">R/O OF FACE P27</option>
                <option value="DIST1 170.0">DIST1 170.0</option>
              </>
            )}
            {selectedMultigauge === "kln_mul_pm_pcd" && (
              <>
                <option value="PCD R/O">PCD R/O</option>
                <option value="DIP 22.788">DIP 22.788</option>
              </>
            )}
          </select>
        </div>

        <div className="date-group">
          <div>
            <label htmlFor="startDate" className="form-labell">
              Start Date:
            </label>
            <input
              type="date"
              id="startDate"
              value={startDate}
              onChange={handleStartDateChange}
            />
          </div>
          <div>
            <label htmlFor="endDate" className="form-labell">
              End Date:
            </label>
            <input
              type="date"
              id="endDate"
              value={endDate}
              onChange={handleEndDateChange}
              min={startDate}
            />
          </div>
          {dateError && <div className="error-message">{dateError}</div>}
        </div>

        <div className="form-groupp">
          <span>Select Charts:</span>
          {Object.keys(selectedCharts).map((chartType) => (
            <label key={chartType}>
              <input
                type="checkbox"
                checked={selectedCharts[chartType]}
                onChange={() => handleChartSelectionChange(chartType)}
              />
              {chartType.replace("_", " ").toUpperCase()}
            </label>
          ))}
        </div>

        <div className="button-container">
          <button className="apply-filter-btn" onClick={applyFilters}>
            Submit
          </button>
          <button className="pdf-btn" onClick={generatePDF}>
            Download PDF
          </button>
        </div>
      </div>

      <div className="charts-container">
        {/* Loading indicator */}
        {isSubmitted && initialLoading && (
          <div className="global-loading">
            <div className="spinner"></div>
            <p>Loading Data...</p>
          </div>
        )}

        {/* Render Charts */}
        {!initialLoading && processControlData && (
          <>
            {/* Process Capability Indicators */}
            <div className="capability-indicators">
              <div style={{
                padding: "12px 20px",
                backgroundColor: cpStyle.backgroundColor,
                border: `2px solid ${cpStyle.borderColor}`,
                borderRadius: "5px"
              }}>
                <strong>Cp:</strong> {processControlData.cp?.toFixed(3) || "N/A"}
              </div>
              <div style={{
                padding: "12px 20px",
                backgroundColor: cpkStyle.backgroundColor,
                border: `2px solid ${cpkStyle.borderColor}`,
                borderRadius: "5px"
              }}>
                <strong>Cpk:</strong> {processControlData.cpk?.toFixed(3) || "N/A"}
              </div>
              <div style={{
                padding: "12px 20px",
                backgroundColor: ppStyle.backgroundColor,
                border: `2px solid ${ppStyle.borderColor}`,
                borderRadius: "5px"
              }}>
                <strong>Pp:</strong> {processControlData.pp?.toFixed(3) || "N/A"}
              </div>
              <div style={{
                padding: "12px 20px",
                backgroundColor: ppkStyle.backgroundColor,
                border: `2px solid ${ppkStyle.borderColor}`,
                borderRadius: "5px"
              }}>
                <strong>Ppk:</strong> {processControlData.ppk?.toFixed(3) || "N/A"}
              </div>
              <div style={{ padding: "12px 20px", backgroundColor: "#e0e0e0", borderRadius: "5px" }}>
                <strong>PIST%:</strong> {processControlData.pist_percentage || "N/A"}%
              </div>
              <div style={{ padding: "12px 20px", backgroundColor: "#e0e0e0", borderRadius: "5px" }}>
                <strong>σ:</strong> {processControlData.std_dev?.toFixed(4) || "N/A"}
              </div>
            </div>

            <div className="charts-grid">
              {/* X-BAR Chart */}
              {selectedCharts.x_bar && chartsData?.x_bar && (
                <div className="chart-card">
                  <h3>X-Bar Chart</h3>
                  <div
                    className="chart-wrapper"
                    ref={(el) => (chartRefs.current.x_bar = el)}
                  >
                    <Line data={chartsData.x_bar} options={chartOptions} />
                  </div>
                </div>
              )}

              {/* R Chart */}
              {selectedCharts.r && chartsData?.r && (
                <div className="chart-card">
                  <h3>R Chart</h3>
                  <div
                    className="chart-wrapper"
                    ref={(el) => (chartRefs.current.r = el)}
                  >
                    <Line data={chartsData.r} options={chartOptions} />
                  </div>
                </div>
              )}

              {/* Scatter Plot */}
              {selectedCharts.scatter_plot && chartsData.scatter_plot && (
                <div className="chart-card">
                  <h3>Scatter Plot</h3>
                  <div
                    className="chart-wrapper"
                    ref={(el) => (chartRefs.current.scatter_plot = el)}
                  >
                    <Scatter data={chartsData.scatter_plot} options={scatterChartOptions} />
                  </div>
                </div>
              )}

              {/* Histogram Plot */}
              {selectedCharts.histogram_plot && data && (
                <div className="chart-card full-width">
                  <h3>Histogram with Normal Distribution</h3>
                  <div
                    className="chart-wrapper"
                    ref={(el) => (chartRefs.current.histogram_plot = el)}
                    style={{ height: "500px" }}
                  >
                    <Plot
                      data={[
                        {
                          x: data.binLabels,
                          y: data.bins,
                          type: "bar",
                          name: "Frequency",
                          marker: { color: "rgba(54, 162, 235, 0.7)" },
                          width: data.binLabels[1] - data.binLabels[0],
                        },
                        {
                          x: data.smoothXValues,
                          y: data.smoothYValues,
                          type: "scatter",
                          mode: "lines",
                          line: { color: "red", width: 2 },
                          name: "Normal Distribution",
                        },
                        {
                          x: [data.usl, data.usl],
                          y: [0, data.maxYValue * 1.1],
                          type: "scatter",
                          mode: "lines",
                          line: { color: "green", width: 2, dash: "dot" },
                          name: `USL (${data.usl?.toFixed(4)})`,
                        },
                        {
                          x: [data.lsl, data.lsl],
                          y: [0, data.maxYValue * 1.1],
                          type: "scatter",
                          mode: "lines",
                          line: { color: "blue", width: 2, dash: "dot" },
                          name: `LSL (${data.lsl?.toFixed(4)})`,
                        },
                        {
                          x: [data.cl, data.cl],
                          y: [0, data.maxYValue * 1.1],
                          type: "scatter",
                          mode: "lines",
                          line: { color: "orange", width: 2, dash: "dash" },
                          name: `Mean (${data.cl?.toFixed(4)})`,
                        },
                      ]}
                      layout={{
                        xaxis: { title: "Measurement Value" },
                        yaxis: { title: "Frequency" },
                        bargap: 0.05,
                        legend: {
                          orientation: "h",
                          x: 0.5,
                          xanchor: "center",
                          y: 1.15,
                        },
                      }}
                      style={{ width: "100%", height: "100%" }}
                    />
                  </div>
                </div>
              )}

              {/* IMR Charts */}
              {selectedCharts.imr && chartsData.individualChart && chartsData.movingRangeChart && (
                <>
                  <div className="chart-card">
                    <h3>Individual Chart (I-Chart)</h3>
                    <div
                      ref={(el) => {
                        if (el) chartRefs.current["imr"] = el;
                      }}
                      className="chart-wrapper"
                    >
                      <Line data={chartsData.individualChart} options={chartOptions} />
                    </div>
                  </div>
                  <div className="chart-card">
                    <h3>Moving Range Chart (MR-Chart)</h3>
                    <div
                      ref={(el) => {
                        if (el) chartRefs.current["Moving Range"] = el;
                      }}
                      className="chart-wrapper"
                    >
                      <Line data={chartsData.movingRangeChart} options={chartOptions} />
                    </div>
                  </div>
                </>
              )}
            </div>
          </>
        )}

        {/* No Data Message */}
        {isSubmitted && isNoDataAvailable && !initialLoading && (
          <div className="no-data-message">
            <p>No data available for the selected criteria.</p>
            <p>Please try different parameters or date range.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SPCpage;