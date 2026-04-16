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

function CmmPage() {
  const containerRef = useRef(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [startDate, setStartDate] = useState(
    new Date().toISOString().split("T")[0]
  ); // Today's date
  const [endDate, setEndDate] = useState(
    new Date().toISOString().split("T")[0]
  ); // Today's date
  const [machine, setMachine] = useState("00_E");
  const [lineName, setLineName] = useState("CMM Input Pinion OP 150");
  const [partId, setPartId] = useState(""); // New state for part_id filter
  const [tableData, setTableData] = useState([]); // State to store table data
  const [machines] = useState(["00_E", "00-D"]);
  const [isLoading, setIsLoading] = useState(false);
  const [submit, setSubmit] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  const [searchOrderNo, setSearchOrderNo] = useState("");
  const [searchMode, setSearchMode] = useState(false);
  const [filteredData, setFilteredData] = useState([]); // State to store filtered data
  const [foundLineName, setFoundLineName] = useState(""); // State to store found line name

  // Mapping line names to their corresponding API endpoints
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
  };

  // Helper function to format date in YYYY-MM-DD format
  const formatDate = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = (d.getMonth() + 1).toString().padStart(2, "0");
    const day = d.getDate().toString().padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const searchOrderNumber = async (orderNo) => {
    if (!orderNo.trim()) {
      setSearchMode(false);
      setFilteredData([]); // Clear filtered data if search input is empty
      return;
    }

    setLoading(true);
    setError(null);
    setSearchMode(true);

    try {
      // Check all APIs one by one
      const apiKeys = Object.keys(apiMapping);
      let foundData = null;
      let foundApi = null;

      for (const key of apiKeys) {
        const apiEndpoint = apiMapping[key];
        try {
          const response = await axios.get(
            `https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/internal/${apiEndpoint}`,
            {
              params: {
                order_no: orderNo,
              },
            }
          );

          let fetchedData;
          if (typeof response.data === "string") {
            try {
              const cleanedData = response.data.replace(/\bNaN\b/g, "null");
              fetchedData = JSON.parse(cleanedData);
            } catch (parseError) {
              console.error("Error parsing response data:", parseError);
              continue; // Skip to next API if parsing fails
            }
          } else {
            fetchedData = response.data;
          }

          if (Array.isArray(fetchedData) && fetchedData.length > 0) {
            foundData = fetchedData;
            foundApi = key;
            break; // Stop searching if data is found
          }
        } catch (apiError) {
          console.error(`Error checking API ${apiEndpoint}:`, apiError);
          // Continue to next API if this one fails
        }
      }

      if (foundData) {
        setData(foundData);
        setFilteredData(foundData); // Update filteredData directly
        setFoundLineName(foundApi);
        setLineName(foundApi); // Set the line name that had the data
      } else {
        setData([]);
        setFilteredData([]); // Clear filteredData if no data is found
        setError(`No data found for order number: ${orderNo}`);
      }
    } catch (error) {
      setError(
        `Error searching for order number: ${error.response ? error.response.data : error.message
        }`
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);

      console.log("partId:", partId);
      console.log("lineName:", lineName);
      console.log("startDate:", startDate);
      console.log("endDate:", endDate);
      console.log("machine:", machine);

      try {
        let allFetchedData = [];
        let matchedApis = [];

        if (partId) {
          const apiKeys = Object.keys(apiMapping);

          for (const key of apiKeys) {
            const apiEndpoint = apiMapping[key];
            try {
              const response = await axios.get(
                `https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/internal/${apiEndpoint}`,
                { params: { part_id: partId } }
              );

              let data;
              if (typeof response.data === "string") {
                const cleanedData = response.data.replace(/\bNaN\b/g, "null");
                data = JSON.parse(cleanedData);
              } else {
                data = response.data;
              }

              if (Array.isArray(data) && data.length > 0) {
                const enrichedData = data.map((item) => ({
                  ...item,
                  matched_line: key, // add matched API name
                }));
                allFetchedData.push(...enrichedData);
                matchedApis.push(key);
              }
            } catch (apiError) {
              console.warn(
                `Skipped API due to error [${apiEndpoint}]:`,
                apiError.message
              );
              // continue to next API
            }
          }

          if (allFetchedData.length > 0) {
            setData(allFetchedData);
            setTableData(allFetchedData);
            const defaultGraphLine = matchedApis[0];
            setLineName(defaultGraphLine); // this must match dataKeysMapping keys
            setFoundLineName("Matched in: " + matchedApis.join(", "));
          } else {
            setData([]);
            setTableData([]);
            setError(`No data found for Part ID: ${partId}`);
          }
        } else if (lineName && startDate && endDate && machine) {
          const apiEndpoint = apiMapping[lineName];
          if (!apiEndpoint) {
            setError(`No API mapping found for lineName: ${lineName}`);
            setLoading(false);
            return;
          }

          const params = {
            start_date: formatDate(startDate),
            end_date: formatDate(endDate),
            rev_no: machine,
          };

          const response = await axios.get(
            `https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/internal/${apiEndpoint}`,
            { params }
          );

          let data;
          if (typeof response.data === "string") {
            const cleanedData = response.data.replace(/\bNaN\b/g, "null");
            data = JSON.parse(cleanedData);
          } else {
            data = response.data;
          }

          if (Array.isArray(data) && data.length > 0) {
            setData(data);
            setTableData(data);
          } else {
            setData([]);
            setTableData([]);
          }
        } else {
          setError("Please provide either Part ID or all required filters.");
        }
      } catch (error) {
        setError(
          `Error fetching data: ${error.response ? error.response.data : error.message
          }`
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [partId, startDate, endDate, machine, lineName]);

  useEffect(() => {
    if (!searchMode) {
      if (searchOrderNo.trim() === "") {
        setFilteredData(data);
      } else {
        const filtered = data.filter(
          (item) =>
            item["Order No."] &&
            item["Order No."]
              .toString()
              .toLowerCase()
              .includes(searchOrderNo.toLowerCase())
        );
        setFilteredData(filtered);
      }
    }
  }, [data, searchMode]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!lineName || !startDate || !endDate || !machine) {
      alert("Please fill in all the fields before submitting!");
      return;
    }

    // Trigger the state update or API call
    console.log("All fields are filled. Proceeding with data fetch...");
  };

  if (loading) {
    return <div className="spinner"></div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  const getMonthColor = (date) => {
    const month = new Date(date).getMonth(); // Get the month index (0 to 11)
    const monthColors = [
      "rgba(255, 99, 132, 0.2)", // January
      "rgba(54, 162, 235, 0.2)", // February
      "rgba(255, 206, 86, 0.2)", // March
      "rgba(75, 192, 192, 0.2)", // April
      "rgba(153, 102, 255, 0.2)", // May
      "rgba(255, 159, 64, 0.2)", // June
      "rgba(100, 255, 100, 0.2)", // July
      "rgba(255, 99, 255, 0.2)", // August
      "rgba(99,115,255,0.2)", // September
      "rgba(255, 255, 100, 0.2)", // October
      "rgba(255, 100, 255, 0.2)", // November
      "rgba(255,193,100,0.2)", // December
    ];
    return monthColors[month] || "rgba(0, 0, 0, 0.2)"; // Default to transparent if month not found
  };

  // Plugin to set background color based on month
  const backgroundPlugin = {
    id: "backgroundPlugin",
    beforeDraw: (chart) => {
      const {
        ctx,
        chartArea: { left, top, right, bottom },
      } = chart;
      const { labels } = chart.config.data;
      const monthWidth = (right - left) / labels.length;

      // Clear existing background
      ctx.save();
      ctx.clearRect(left, top, right - left, bottom - top);

      // Draw background color for each month
      labels.forEach((date, index) => {
        const monthColor = getMonthColor(date); // Get the color for the current month
        ctx.fillStyle = monthColor;
        ctx.fillRect(left + index * monthWidth, top, monthWidth, bottom - top);
      });
      ctx.restore();
    },
  };

  // Chart Options
  const getTextColor = (value) => {
    if (value >= 1 && value <= 1.33) return "rgba(255, 255, 0, 1)"; // Yellow
    if (value > 1.33) return "rgba(0, 255, 0, 1)"; // Green
    return "rgba(0, 0, 0, 1)"; // Black (default)
  };

  const chartOptions = (dynamicTitle = "") => ({
    responsive: true,
    plugins: {
      title: {
        display: !!dynamicTitle,
        text: dynamicTitle,
        font: {
          size: 16,
        },
        color: "#333",
      },
      legend: {
        labels: {
          usePointStyle: true,
          boxWidth: 6,
        },
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const index = context.dataIndex;
            const orderNo = data?.[index]?.["part_id"] || "N/A";
            const value = context?.raw;
            return `Part ID: ${orderNo}, Value: ${value}`;
          },
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: "Date",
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
          text: "Values in microns",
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
  });

  //Mapping title for the given graphs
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
  };

  // Mapping for dynamic dataKeys based on lineName
  const dataKeysMapping = {
    "CMM Input Pinion OP 150": ["val_11_cartesian_distance"],
    "CMM Input Pinion OP 160": ["val_01_runout", "val_09_top", "val_09_bot"],
    "CMM Input Pinion OP 170": ["val_07_top", "val_07_bot"],
    "CMM Input Pinion OP 180": [],
    "CMM Input Pinion OP 190": [
      "val_02_cylindricity1",
      "val_03_roundness1",
      "val_05_diametercircle_a1_gg",
      "val_05_diametercircle_a2_gg",
      "val_08_runout1",
    ],
    "CMM Input Pinion Finish": [
      "val_20_gg",
      "val_23_runout_sc_08",
      "val_35_y_sc_13",
      "val_gg_bot_sc_04",
      "val_gg_bot_sc_07",
      "val_gg_top_sc_04",
      "val_gg_high_point",
      "val_radial_runout_high_point",
    ],
    "CMM Intermediate Assembly OP 40": [
      "val_01_diametercircle_a1",
      "val_01_diametercircle_a2",
      "val_03_cylindricity",
    ],
    "CMM Output Pinion OP 80": [],
    "CMM Output Pinion OP 90": [],
  };

  // Get dataKeys based on lineName
  const dataKeys = dataKeysMapping[lineName] || [];
  console.log("This is data keys and line", dataKeys, lineName);

  const generateChartData = (key) => {
    if (!Array.isArray(data) || data.length === 0) {
      console.error("No valid data available for chart generation.");
      return null;
    }

    // Helper function to get the indicator style based on value
    const getIndicatorStyle = (value) => {
      if (value < 1) {
        return {
          backgroundColor: "rgba(255, 0, 0, 0.5)", // Light red fill
          borderColor: "rgba(255, 0, 0, 1)", // Red border
          borderWidth: 2,
        };
      }
      if (value >= 1 && value <= 1.33) {
        return {
          backgroundColor: "rgba(255, 255, 0, 0.5)", // Light yellow fill
          borderColor: "rgba(255, 255, 0, 1)", // Yellow border
          borderWidth: 2,
        };
      }
      return {
        backgroundColor: "rgba(0, 255, 0, 0.5)", // Light green fill
        borderColor: "rgba(0, 255, 0, 1)", // Green border
        borderWidth: 2,
      };
    };

    // Parse relevant values from the first item in the data
    const CpValue = parseFloat(data[0]?.[`${key}_cp`]);
    const CpKValue = parseFloat(data[0]?.[`${key}_CpK`]);
    const PISTValue = parseFloat(data[0]?.[`${key}_PIST`]);
    const StdCpk = parseFloat(data[0]?.[`${key}_std_CpK`]);
    const Maxvalue = parseFloat(data[0]?.[`${key}_max`]);
    const Minvalue = parseFloat(data[0]?.[`${key}_min`]);
    const Utl = parseFloat(data[0]?.[`${key}_utl`]);
    const Ltl = parseFloat(data[0]?.[`${key}_ltl`]);

    // Get styles for Cp and CpK
    const CpStyle = getIndicatorStyle(CpValue);
    const CpKStyle = getIndicatorStyle(CpKValue);

    // Map the data based on the key
    const mappedData = data.map((item) => item[key]);
    const sortedData = data.sort(
      (a, b) => new Date(a.date_time || 0) - new Date(b.date_time || 0)
    );
    const labels = sortedData.map((item) => item.date_time ?? "Unknown Date");

    console.log("sortedData", sortedData, "labels", labels);

    // Set point background color based on UTL and LTL limits
    const pointBackgroundColors = mappedData.map((value) =>
      value > Utl || value < Ltl ? "red" : "blue"
    );

    // Return the chart data structure
    return {
      labels: labels,
      datasets: [
        {
          label: `${key} Data`,
          data: mappedData,
          fill: true,
          borderColor: "rgba(153, 102, 255, 1)",
          backgroundColor: "rgba(0, 0, 0, 0)",
          tension: 0.1,
          pointStyle: "circle",
          spanGaps: true,
          pointBackgroundColor: pointBackgroundColors, // Apply conditional color
        },
        {
          label: `Cp: ${CpValue}`,
          borderColor: CpStyle.borderColor,
          backgroundColor: CpStyle.backgroundColor,
          borderWidth: CpStyle.borderWidth,
          pointStyle: "rect",
        },
        {
          label: `CpK: ${CpKValue}`,
          borderColor: CpKStyle.borderColor,
          backgroundColor: CpKStyle.backgroundColor,
          borderWidth: CpKStyle.borderWidth,
          pointStyle: "rect",
        },
        {
          label: `σ: ${StdCpk}`,
          borderColor: "rgba(0,0,0,1)",
          pointStyle: false,
        },
        {
          label: `PIST(%): ${PISTValue}`,
          borderColor: "rgba(0,0,0,1)",
          pointStyle: false,
        },
        {
          label: `UTL: ${Utl}`,
          data: new Array(data.length).fill(Utl),
          borderColor: "rgba(255, 0, 0, 1)",
          borderDash: [5, 5],
          pointStyle: "triangle",
        },
        {
          label: `LTL: ${Ltl}`,
          data: new Array(data.length).fill(Ltl),
          borderColor: "rgba(255, 0, 0, 1)",
          borderDash: [5, 5],
          pointStyle: "rect",
        },
        {
          label: `Max Value: ${Maxvalue}`,
          borderColor: "rgba(0,0,0,1)",
          pointStyle: "triangle",
          pointRadius: 10,
          // pointBackgroundColor: "rgba(0,0,0,1)",
          rotation: 0,
        },
        {
          label: `Min Value: ${Minvalue}`,
          borderColor: "rgba(0,0,0,1)",
          pointStyle: "triangle",
          pointRadius: 10,
          // pointBackgroundColor: "rgba(0,0,0,1)",
          rotation: 180,
        },
      ],
    };
  };

  // Generate chart configurations
  const chartDataConfigs = dataKeys.map((key) => ({
    id: `chart-${key}`,
    title: `${key} Chart`,
    dataKey: key,
  }));

  const downloadPDF = async () => {
    setIsLoading(true); // Set loading state to true
    try {
      const pdf = new jsPDF("p", "mm", "a4", true); // Create a new PDF document
      const container = containerRef.current; // Get the reference to the container
      const charts = container.querySelectorAll("div"); // Select all chart divs
      let yPosition = 10; // Initial vertical position in the PDF

      for (let chartWrapper of charts) {
        const chartTitle = chartWrapper.querySelector("h3")?.innerText; // Get chart title
        const chartCanvas = chartWrapper.querySelector("canvas"); // Get chart canvas

        if (!chartCanvas) continue; // Skip if no canvas is found (e.g., non-chart divs)

        // Add the chart title
        if (chartTitle) {
          pdf.setFontSize(12); // Set font size for title
          pdf.text(chartTitle, 10, yPosition);
          yPosition += 10; // Add space below the title
        }

        // Convert canvas to an image using html2canvas
        const canvas = await html2canvas(chartCanvas, { scale: 1 });
        const imgData = canvas.toDataURL("image/png");

        // Calculate image dimensions for the PDF
        const imgWidth = 190; // Fit within A4 width (210mm with 10mm margins)
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        // Check if the image fits on the current page, else add a new page
        if (yPosition + imgHeight > 297) {
          pdf.addPage();
          yPosition = 10; // Reset position for new page
        }

        // Add the chart image to the PDF
        pdf.addImage(imgData, "PNG", 10, yPosition, imgWidth, imgHeight);
        yPosition += imgHeight + 20; // Add space below the chart
      }

      // Save the PDF with a meaningful filename
      pdf.save("charts_with_labels.pdf");
    } catch (error) {
      console.error("Error generating PDF:", error);
    } finally {
      setIsLoading(false); // Set loading state to false
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  // Download CSV
  const downloadCSV = () => {
    if (!data || data.length === 0) {
      alert("No data available to download!");
      return;
    }

    // Define mapping object for data keys
    const dataKeysMapping = {
      cmm_input_pinion_op_150: ["val_11_cartesian_distance"],
      cmm_input_pinion_op_160: ["val_01_runout", "val_09_top", "val_09_bot"],
      cmm_input_pinion_op_170: ["val_07_top", "val_07_bot"],
      cmm_input_pinion_op_180: [],
      cmm_input_pinion_op_190: [
        "val_02_cylindricity1",
        "val_03_roundness1",
        "val_05_diametercircle_a1_gg",
        "val_05_diametercircle_a2_gg",
        "val_08_runout1",
      ],
      cmm_input_pinion_finish: [
        "val_20_gg",
        "val_23_runout_sc_08",
        "val_35_y_sc_13",
        "val_gg_bot_sc_04",
        "val_gg_bot_sc_07",
        "val_gg_top_sc_04",
        "val_gg_high_point",
        "val_radial_runout_high_point",
      ],
      cmm_intermediate_assem_op_40: [
        "val_01_diametercircle_a1",
        "val_01_diametercircle_a2",
        "val_03_cylindricity",
      ],
      cmm_output_pinion_op_80: [],
      cmm_output_pinion_op_90: [],
    };

    const dataKeys = dataKeysMapping[lineName] || [];

    // Define headers (Including static columns like  & Date)
    const headers = ["Part ID", "Date", ...dataKeys];
    const csvRows = [];

    // Create CSV header row
    csvRows.push(headers.join(","));

    // Create CSV data rows
    data.forEach((row) => {
      const rowData = headers.map((header) => {
        if (header === "Part ID") return row["part_id"] || "";
        if (header === "Date") return row["date_time"] || "";
        return row[header] !== undefined ? `"${row[header]}"` : '""'; // Ensure safe CSV formatting
      });
      csvRows.push(rowData.join(","));
    });

    // Combine rows into a CSV string
    const csv = csvRows.join("\n");

    // Create a Blob and trigger download
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data.csv";
    document.body.appendChild(a); // Required for Firefox
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const excludedKeys = [
    "val_11_cartesian_distance_std",
    "val_11_cartesian_distance_cp",
    "val_11_cartesian_distance_CpK",
    "val_11_cartesian_distance_PIST",
    "val_11_cartesian_distance_max",
    "val_11_cartesian_distance_min",
    "val_11_cartesian_distance_utl",
    "val_11_cartesian_distance_ltl",
  ];

  return (
    <div>
      <h1>CMM</h1>
      <div className="">
        <form onSubmit={handleSubmit} className="filters-container">
          <div className="filter-item">
            <label htmlFor="lineName">Line Name:</label>
            <select
              id="lineName"
              value={lineName}
              onChange={(e) => {
                console.log("lineName changed to:", e.target.value);
                setLineName(e.target.value);
              }}
              className="filter-select"
            >
              <option value="">Select Line Name</option>
              <option value="CMM Input Pinion OP 150">
                CMM Input Pinion OP 150
              </option>
              <option value="CMM Input Pinion OP 160">
                CMM Input Pinion OP 160
              </option>
              <option value="CMM Input Pinion OP 170">
                CMM Input Pinion OP 170
              </option>
              <option value="CMM Input Pinion OP 180">
                CMM Input Pinion OP 180
              </option>
              <option value="CMM Input Pinion OP 190">
                CMM Input Pinion OP 190
              </option>
              <option value="CMM Input Pinion Finish">
                CMM Input Pinion Finish
              </option>
              <option value="CMM Intermediate Assembly OP 40">
                CMM Intermediate Assembly OP 40
              </option>
              <option value="CMM Output Pinion OP 80">
                CMM Output Pinion OP 80
              </option>
              <option value="CMM Output Pinion OP 90">
                CMM Output Pinion OP 90
              </option>
            </select>
          </div>

          <div className="filter-item">
            <label htmlFor="startDate">Start Date:</label>
            <input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="filter-input"
            />
          </div>
          <div className="filter-item">
            <label htmlFor="endDate">End Date:</label>
            <input
              id="endDate"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="filter-input"
            />
          </div>
          <div className="filter-item">
            <label htmlFor="machine">Revision No:</label>
            <select
              id="machine"
              value={machine}
              onChange={(e) => setMachine(e.target.value)}
              className="filter-select"
            >
              <option value="">Select Revision</option>
              {machines.map((machine) => (
                <option key={machine} value={machine}>
                  {machine}
                </option>
              ))}
            </select>
          </div>
          <div className="filter-item">
            <label htmlFor="partId">Part ID:</label>
            <input
              id="partId"
              type="text"
              value={partId}
              onChange={(e) => setPartId(e.target.value)}
              className="filter-input"
              placeholder="Enter Part ID"
            />
          </div>
        </form>
      </div>
      <div>
        <button
          onClick={downloadCSV}
          style={{
            marginTop: "20px",
            padding: "10px 20px",
            background: "blue",
            marginRight: "12px",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          Download CSV
        </button>
        <button
          onClick={downloadPDF}
          style={{
            marginTop: "20px",
            padding: "10px 20px",
            background: "blue",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          {isLoading ? "Processing..." : "Download Charts as PDF"}
        </button>
        {isLoading && (
          <div style={{ marginTop: "20px", color: "blue", fontSize: "16px" }}>
            Generating PDF, please wait...
          </div>
        )}
      </div>
      <div ref={containerRef}>
        {Array.isArray(data) && data.length > 0 ? (
          chartDataConfigs.map((config) => {
            const customTitle = titleMapping[config.dataKey] || config.dataKey;
            console.log(
              "Rendering chart for:",
              config.dataKey,
              "Title:",
              customTitle
            );
            return (
              <div
                key={config.id}
                id={config.id}
                style={{ marginBottom: "20px" }}
              >
                {/* <h3>{customTitle}</h3> Custom title applied */}
                <Line
                  id={`chart-${config.dataKey}`}
                  data={generateChartData(config.dataKey)}
                  options={chartOptions(customTitle)}
                  plugins={[backgroundPlugin]}
                />
              </div>
            );
          })
        ) : (
          <div style={{ textAlign: "center", margin: "20px", color: "red" }}>
            No data available to display.
          </div>
        )}
      </div>
      {/* Table for displaying data */}
      {tableData.length > 0 && (
        <div style={{ marginTop: "20px" }}>
          <h2>Data Table</h2>
          <table
            border="1"
            style={{ width: "100%", borderCollapse: "collapse" }}
          >
            <thead>
              <tr>
                {Object.keys(tableData[0])
                  .filter((key) => !excludedKeys.includes(key)) // Exclude specific keys
                  .map((key) => (
                    <th key={key} style={{ padding: "8px", textAlign: "left" }}>
                      {key}
                    </th>
                  ))}
              </tr>
            </thead>
            <tbody>
              {tableData.map((row, index) => (
                <tr key={index}>
                  {Object.entries(row)
                    .filter(([key]) => !excludedKeys.includes(key)) // Exclude specific keys
                    .map(([key, value], idx) => (
                      <td key={idx} style={{ padding: "8px" }}>
                        {value}
                      </td>
                    ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default CmmPage;
