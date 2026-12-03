import React, { useEffect, useState } from "react";
import axios from "axios";
import Plot from "react-plotly.js";

const IncomingInspectionPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedParameter, setSelectedParameter] = useState("");
  const [selectedMultigauge, setSelectedMultigauge] = useState("");
  const [selectedCharts, setSelectedCharts] = useState({
    histogram: true,
    control: false,
  });

  const handleParameterChange = (e) => {
    setSelectedParameter(e.target.value);
  };

  const handleChartSelectionChange = (chartType) => {
    setSelectedCharts({
      ...selectedCharts,
      [chartType]: !selectedCharts[chartType],
    });
  };

  const applyFilters = async () => {
    setLoading(true);
    setError(null);
    try {
      await fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const generatePDF = () => {
    console.log("Generating PDF...");
  };

  const fetchData = async () => {
    try {
      const response = await axios.get("http://localhost:8080/internal/new_chart_histogram_plot", {
        params: {
          multigauge: selectedMultigauge,
          parameter: selectedParameter,
          start_date: startDate,
          end_date: endDate,
        },
      });

      const apiData = response.data;

      if (!apiData) {
        throw new Error("No data received from API");
      }

      if (!Array.isArray(apiData)) {
        throw new Error("API response is not in expected array format");
      }

      if (apiData.length === 0) {
        throw new Error("No data points available for the selected criteria");
      }

      const rawData = apiData.map((item) => item.raw_data).filter(Boolean);
      const usl = apiData[0]?.usl;
      const lsl = apiData[0]?.lsl;
      const cl = apiData[0]?.cl;

      const binLabels = apiData.map((item) => item.hist_bin_edges);
      const bins = apiData.map((item) => item.hist_values);
      const smoothXValues = apiData.map((item) => item.bell_curve_x);
      const smoothYValues = apiData.map((item) => item.bell_curve_y);

      console.log("rawdata", rawData, "binlabels", binLabels, "bins", bins)

     setData({ rawData, binLabels, bins, smoothXValues, smoothYValues, usl, lsl, cl });

      setLoading(false);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError(err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedMultigauge && selectedParameter) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [selectedMultigauge, selectedParameter]);

  const handleSelectedMultigauge = (e) => {
    setSelectedMultigauge(e.target.value);
    setSelectedParameter("");
  };

  return (
    <div style={{ width: "700px", margin: "auto" }}>
      <div className="form-container">
        <div className="form-group">
          <label htmlFor="multigauge" className="form-label">
            Select Multigauge:
          </label>
          <select id="multigauge" className="form-select" onChange={handleSelectedMultigauge} value={selectedMultigauge}>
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
        <div className="form-group">
          <label htmlFor="parameter" className="form-label">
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
          <label htmlFor="startDate" className="form-label">
            Start Date:
          </label>
          <input type="date" id="startDate" className="form-control" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          <label htmlFor="endDate" className="form-label">
            End Date:
          </label>
          <input type="date" id="endDate" className="form-control" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
        <div className="form-group">
          <span>Select Charts:</span>
          {Object.keys(selectedCharts).map((chartType) => (
            <label key={chartType} className="checkbox-label">
              <input type="checkbox" checked={selectedCharts[chartType]} onChange={() => handleChartSelectionChange(chartType)} />
              {chartType.replace("_", " ").toUpperCase()} Chart
            </label>
          ))}
        </div>
        <div className="button-container">
          <button className="apply-filter-btn" onClick={applyFilters}>
            Submit
          </button>
          <button className="download-btn" onClick={generatePDF}>
            Download PDF
          </button>
        </div>
      </div>
        {loading ? (
          <p>Loading data...</p>
        ) : error ? (
          <div className="error-message">Error: {error}</div>
        ) : data ? (
        <div className="chart-container">
          {selectedCharts.histogram && (
          <Plot
            data={[
              {
              x: data.binLabels,
              y: data.bins,
              type: "bar",
              name: "Histogram",
              marker: { color: "green", opacity: 0.6 },
              width: data.binLabels[1] - data.binLabels[0],
              },
              {
                x:  data.smoothXValues,
                y:  data.smoothYValues,
                type: "scatter",
                mode: "lines",
                line: { color: "red", width: 2 },
                name: "Gaussian Curve",
              },
              {
                x: [data.usl, data.usl],
                y: [0, Math.max(...data.smoothYValues) * 1.1],
                type: "scatter",
                mode: "lines",
                line: { color: "green", width: 2, dash: "dash" },
                name: `LSL (${data.usl})`,
              },
              {
                x: [data.lsl, data.lsl],
                y: [0, Math.max(...data.smoothYValues) * 1.1],
                type: "scatter",
                mode: "lines",
                line: { color: "blue", width: 2, dash: "dash" },
                name: `USL (${data.lsl})`,
              },
              {
                x: [data.cl, data.cl],
                y: [0, Math.max(...data.smoothYValues) * 1.1],
                type: "scatter",
                mode: "lines",
                line: { color: "orange", width: 2, dash: "dash" },
                name: `CL (${data.cl})`,
              },
            ]}
            layout={{
              title: "Histogram with Specification Limits",
              xaxis: { title: "Value" },
              yaxis: { title: "Density" },
              bargap: 0.1,
              legend: {
                orientation: "h",
                x: 0.5,
                xanchor: "center",
                y: 1.15,
              },
            }}
            style={{ width: "100%", height: "500px" }}
          />
        )}
      </div>
      ) : (
        <p>Select multigauge, parameter, and date range to view data</p>
      )}
    </div>
  );
};

export default IncomingInspectionPage;
