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
// Register the necessary chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const dataKeys = [
  "fHb L1",
  "fHb R1",
  "fHb L2",
  "fHb R2",
  "fHb L3",
  "fHb R3",
  "fHb L4",
  "fHb R4",
  "fHbm L",
  "fHbm R",
  "fHb L max",
  "fHb R max",
  "fHb L min",
  "fHb R min",
  "Fb L1",
  "Fb R1",
  "Fb L2",
  "Fb R2",
  "Fb L3",
  "Fb R3",
  "Fb L4",
  "Fb R4",
  "Fb m L",
  "Fb m R",
  "Fb L max",
  "Fb R max",
  "Fb L min",
  "Fb R min",
  "ffb L1",
  "ffb R1",
  "ffb L2",
  "ffb R2",
  "ffb L3",
  "ffb R3",
  "ffb L4",
  "ffb R4",
  "ffbm L",
  "ffbm R",
  "ffb L max",
  "ffb R max",
  "ffb L min",
  "ffb R min",
  "Cb L1",
  "Cb R1",
  "Cb L2",
  "Cb R2",
  "Cb L3",
  "Cb R3",
  "Cb L4",
  "Cb R4",
  "Cbm L",
  "Cbm R",
  "Cb L max",
  "Cb R max",
  "Cb L min",
  "Cb R min",
  "fHa L1",
  "fHa R1",
  "fHa L2",
  "fHa R2",
  "fHa L3",
  "fHa R3",
  "fHa L4",
  "fHa R4",
  "fHam L",
  "fHam R",
  "fHa L max",
  "fHa R max",
  "fHa L min",
  "fHa R min",
  "Fa L1",
  "Fa R1",
  "Fa L2",
  "Fa R2",
  "Fa L3",
  "Fa R3",
  "Fa L4",
  "Fa R4",
  "Fa m L",
  "Fa m R",
  "Fa L max",
  "Fa R max",
  "Fa L min",
  "Fa R min",
  "ffa L1",
  "ffa R1",
  "ffa L2",
  "ffa R2",
  "ffa L3",
  "ffa R3",
  "ffa L4",
  "ffa R4",
  "ffam L",
  "ffam R",
  "ffa L max",
  "ffa R max",
  "ffa L min",
  "ffa R min",
  "Ca L1",
  "Ca R1",
  "Ca L2",
  "Ca R2",
  "Ca L3",
  "Ca R3",
  "Ca L4",
  "Ca R4",
  "Cam L",
  "Cam R",
  "Ca L max",
  "Ca R max",
  "Ca L min",
  "Ca R min",
  "fKo L1",
  "fKo R1",
  "fKo L2",
  "fKo R2",
  "fKo L3",
  "fKo R3",
  "fKo L4",
  "fKo R4",
  "fKo m L",
  "fKo m R",
  "fKo L max",
  "fKo R max",
  "fKo L min",
  "fKo R min",
  "Fuß m",
  "Fuß max",
  "Fuß min",
  "Kopf m",
  "Kopf max",
  "Kopf min",
  "Fp L",
  "Fp R",
  "Fr",
  "MdK",
  "MdKmin",
  "MdKmax",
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
  const [submit, setSubmit] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  const [searchOrderNo, setSearchOrderNo] = useState(""); // State for search input
  const [filteredData, setFilteredData] = useState([]); // State for filtered data
  const [searchMode, setSearchMode] = useState(false); // Track if we're in search mode
  const [foundLineName, setFoundLineName] = useState(""); // Track which line name had the data
  const [page, setPage] = useState(1);
  const chartsPerPage = 10;
  const startIndex = (page - 1) * chartsPerPage;
  const endIndex = startIndex + chartsPerPage;
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(50); // 50 items per page
  const [shouldFetch, setShouldFetch] = useState(false);

  const [displayedData, setDisplayedData] = useState([]);
  const [showAllCharts, setShowAllCharts] = useState(false);

  const chartDataConfigs = dataKeys.map((key) => ({
    id: `chart-${key}`,
    title: `${key} Chart`,
    dataKey: key,
  }));

  const visibleCharts = Array.isArray(chartDataConfigs)
    ? chartDataConfigs.slice(startIndex, endIndex)
    : [];

  const getCurrentPageData = () => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredData.slice(startIndex, endIndex);
  };

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const ChartWrapper = ({ config }) => {
    const ref = useRef();
    const [isVisible, setIsVisible] = useState(false);
    const [chartData, setChartData] = useState(null);

    useEffect(() => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && !chartData) {
            setChartData(generateChartData(config.dataKey));
            setIsVisible(true);
          }
        },
        { threshold: 0.1, rootMargin: "100px" }
      );
      if (ref.current) observer.observe(ref.current);
      return () => observer.disconnect();
    }, [config.dataKey]);

    return (
      <div ref={ref} style={{ minHeight: "300px", marginBottom: "20px" }}>
        {isVisible && chartData && (
          <Line
            data={chartData}
            options={chartOptions(config.title)}
            plugins={[backgroundPlugin]}
          />
        )}
      </div>
    );
  };

  // Mapping line names to their corresponding API endpoints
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
    "W68 Output Pinion Rev._A": "gmm_w68_output_rev_a",
  };

  // Helper function to format date in YYYY-MM-DD format
  const formatDate = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = (d.getMonth() + 1).toString().padStart(2, "0");
    const day = d.getDate().toString().padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // Function to search for order number across all APIs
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
            `https://ktflkhedcesrv.kalyanicorp.com/internal/${apiEndpoint}`,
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
        `Error searching for order number: ${
          error.response ? error.response.data : error.message
        }`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!shouldFetch) return; // 👈 sirf button click hone ke baad chalega

      if (!searchMode && (!lineName || !startDate || !endDate || !machine)) {
        alert("Please fill in all the fields before submitting!");
        setShouldFetch(false); // reset
        return;
      }

      if (searchMode) {
        // Skip fetchData if in search mode (handled by searchOrderNumber)
        setShouldFetch(false); // reset
        return;
      }

      setLoading(true);
      setError(null);

      const apiEndpoint = apiMapping[lineName];
      if (!apiEndpoint) {
        setError(`No API mapping found for lineName: ${lineName}`);
        setLoading(false);
        setShouldFetch(false); // reset
        return;
      }

      try {
        const response = await axios.get(
          `https://ktflkhedcesrv.kalyanicorp.com/internal/${apiEndpoint}`,
          {
            params: {
              start_date: formatDate(startDate),
              end_date: formatDate(endDate),
              machine: machine,
            },
          }
        );

        console.log("response", response);

        let fetchedData;
        if (typeof response.data === "string") {
          try {
            const cleanedData = response.data.replace(/\bNaN\b/g, "null");
            fetchedData = JSON.parse(cleanedData);
            console.log("Parsed and cleaned data:", fetchedData);
          } catch (parseError) {
            console.error("Error parsing response data:", parseError);
            setData([]);
            return;
          }
        } else {
          fetchedData = await response.data;
        }

        if (Array.isArray(fetchedData) && fetchedData.length > 0) {
          console.log("Fetched Data before setting state:", fetchedData);
          setData(fetchedData);
        } else {
          console.error(
            "Fetched data is not an array or is empty",
            fetchedData
          );
          setData([]);
        }
      } catch (error) {
        setError(
          `Error fetching data: ${
            error.response ? error.response.data : error.message
          }`
        );
      } finally {
        setLoading(false);
        setShouldFetch(false); // reset
      }
    };

    fetchData();
  }, [shouldFetch, searchMode]); // 👈 ab sirf button press pe chalega

  useEffect(() => {
    if (!searchMode) {
      if (searchOrderNo.trim() === "") {
        setFilteredData(data);
        setCurrentPage(1); // Reset to first page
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
        setCurrentPage(1); // Reset to first page
      }
    }
  }, [searchOrderNo, data, searchMode]);

  // 8. MEMORY CLEANUP KE LIYE YE useEffect ADD KARO:
  useEffect(() => {
    return () => {
      // Cleanup when component unmounts
      setData([]);
      setFilteredData([]);
      setDisplayedData([]);
    };
  }, []);
  const handleSubmit = (e) => {
    e.preventDefault();

    if (searchOrderNo.trim()) {
      searchOrderNumber(searchOrderNo); // order number search
      return;
    }

    if (!lineName || !startDate || !endDate || !machine) {
      alert("Please fill in all the fields before submitting!");
      return;
    }

    setShouldFetch(true); // 👈 API fetch trigger karo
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
            const orderNo = data?.[index]?.["Order No."] || "N/A";
            const value = context?.raw;
            return `Order No: ${orderNo}, Value: ${value}`;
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

  //Chart Data Display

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
    const labels = data.map((item) => item.Date ?? "Unknown Date");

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
          pointBackgroundColor: pointBackgroundColors,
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

  const convertToCSV = (jsonData) => {
    if (jsonData.length < 2) {
      alert("Not enough data to skip the first row!");
      return "";
    }

    const headers = Object.keys(jsonData[1]).join(","); // Extract keys for headers
    const rows = jsonData
      .slice(1) // Skip the first row
      .map((row) =>
        Object.values(row)
          .map((value) => `"${value}"`) // Wrap values in quotes to handle commas
          .join(",")
      )
      .join("\n");

    return `${headers}\n${rows}`;
  };

  // Download CSV
  const downloadCSV = () => {
    if (data.length === 0) {
      alert("No data available to download!");
      return;
    }

    data.sort((a, b) => new Date(a.Date) - new Date(b.Date));

    const headers = ["Order No.", "Date", ...dataKeys];
    const csvRows = [];

    // Create header row
    const headerRow = headers.join(",");
    csvRows.push(headerRow);

    // Create data rows
    data.forEach((row) => {
      const rowData = headers.map((header) => {
        if (header === "Order No.") {
          return row["Order No."] || "";
        } else if (header === "Date") {
          return row["Date"] || "";
        } else {
          return row.hasOwnProperty(header) ? row[header] : "";
        }
      });
      csvRows.push(rowData.join(","));
    });

    const csv = csvRows.join("\n");

    // Create the Blob and download
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const renderTable = () => {
    if (!Array.isArray(filteredData) || filteredData.length === 0) {
      return null;
    }

    const currentData = getCurrentPageData(); // Use paginated data
    const headers = Object.keys(filteredData[0]);

    return (
      <div style={{ marginBottom: "20px", overflowX: "auto" }}>
        {/* Pagination Controls */}
        <div style={{ marginBottom: "10px", textAlign: "center" }}>
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            style={{ margin: "0 5px", padding: "5px 10px" }}
          >
            Previous
          </button>
          <span>
            Page {currentPage} of {totalPages} (Total: {filteredData.length}{" "}
            records)
          </span>
          <button
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
            style={{ margin: "0 5px", padding: "5px 10px" }}
          >
            Next
          </button>
        </div>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginBottom: "20px",
          }}
        >
          <thead>
            <tr>
              {headers.map((header) => (
                <th
                  key={header}
                  style={{
                    border: "1px solid #ddd",
                    padding: "8px",
                    backgroundColor: "#f2f2f2",
                    textAlign: "left",
                  }}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentData.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {headers.map((header) => (
                  <td
                    key={header}
                    style={{
                      border: "1px solid #ddd",
                      padding: "8px",
                      textAlign: "left",
                    }}
                  >
                    {row[header] || "N/A"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div>
      <header class="hero">
        <h1 class="title">
          <span class="icon" aria-hidden="true"></span>
          GMM Inspection Dashboard
        </h1>
      </header>

      <div className="">
        <form onSubmit={handleSubmit} className="filters-container">
          <div className="filter-item">
            <label htmlFor="searchOrderNo">Search Order No.:</label>
            <input
              id="searchOrderNo"
              type="text"
              value={searchOrderNo}
              onChange={(e) => setSearchOrderNo(e.target.value)}
              placeholder="Enter Order No."
              className="filter-input"
            />
            <label htmlFor="lineName">Line Name:</label>
            <select
              id="lineName"
              value={lineName}
              onChange={(e) => setLineName(e.target.value)}
              className="filter-select"
            >
              <option value="">Select Line Name</option>
              <option value="Intermediate Rev. _D_">
                Intermediate Rev. _D_(LHS)
              </option>
              <option value="Intermediate Rev. _F_">
                Intermediate Rev. _F_(LHS)
              </option>
              <option value="Intermediate Rev. _H_">
                Intermediate Rev. _H_(LHS)
              </option>
              <option value="Intermediate Rev. _I_">
                Intermediate Rev. _I_(LHS)
              </option>
              <option value="Intermediate Rev. _B_">
                Intermediate Rev. _B_(RHS)
              </option>
              <option value="Input Pinion Rev._D_">
                Input Pinion Rev._D_(LHS)
              </option>
              <option value="Input Pinion Rev._E_">
                Input Pinion Rev._E_(LHS)
              </option>
              <option value="Input Pinion Rev._F_">
                Input Pinion Rev._F_(LHS)
              </option>
              <option value="Input Pinion Rev._G_">
                Input Pinion Rev._G_(LHS)
              </option>
              <option value="Input Pinion Rev._B_">
                Input Pinion Rev._B_(RHS)
              </option>
              <option value="Output Pinion Rev._D_">
                Output Pinion Rev._D_(LHS)
              </option>
              <option value="Output Pinion Rev._C_">
                Output Pinion Rev._C_(LHS)
              </option>
              <option value="Output Pinion Rev._A_">
                Output Pinion Rev._A_(RHS)
              </option>
              <option value="W68 Output Pinion Rev._A">
                W68 Output Pinion Rev._A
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
            <label htmlFor="machine">Machine:</label>
            <select
              id="machine"
              value={machine}
              onChange={(e) => setMachine(e.target.value)}
              className="filter-select"
            >
              <option value="">Select Machine</option>
              {machines.map((machine) => (
                <option key={machine} value={machine}>
                  {machine}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            style={{
              marginLeft: "12px",
              padding: "8px 16px",
              background: "#1a00f8",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            Search
          </button>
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
        {renderTable()}
        {Array.isArray(filteredData) && filteredData.length > 0 ? (
          <div>
            {/* Show Charts Button */}
            <button
              onClick={() => setShowAllCharts(!showAllCharts)}
              style={{
                margin: "20px 0",
                padding: "10px 20px",
                background: showAllCharts ? "red" : "green",
                color: "white",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer",
              }}
            >
              {showAllCharts
                ? "Hide Charts"
                : `Show All Charts (${chartDataConfigs.length})`}
            </button>

            {/* Render Charts Only When Button Clicked */}
            {showAllCharts && (
              <div>
                {chartDataConfigs.slice(0, 10).map((config) => (
                  <ChartWrapper key={config.id} config={config} />
                ))}

                {chartDataConfigs.length > 10 && (
                  <button
                    onClick={() => {
                      // Load more charts
                      const nextBatch = chartDataConfigs.slice(10, 20);
                      // Add logic to load more
                    }}
                    style={{
                      margin: "10px",
                      padding: "8px 16px",
                      background: "blue",
                      color: "white",
                      border: "none",
                      borderRadius: "5px",
                      cursor: "pointer",
                    }}
                  >
                    Load More Charts
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div style={{ textAlign: "center", margin: "20px", color: "red" }}>
            No data available to display.
          </div>
        )}
      </div>
    </div>
  );
};

export default Perodicinspectionpage;
