import React from "react";
import Plot from "react-plotly.js";

const Histogram = ({ data }) => {
  const { x, y, stats } = data;

  // Calculate mean and standard deviation
  const mean = y.reduce((acc, val) => acc + val, 0) / y.length;
  const stdDev = Math.sqrt(
    y.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / y.length
  );

  // Generate x values for the bell curve
  const bellCurveX = Array.from({ length: 100 }, (_, i) => mean - 3 * stdDev + (i * 6 * stdDev) / 99);

  // Calculate the corresponding y values for the bell curve (normal distribution formula)
  const bellCurveY = bellCurveX.map((x) => {
    return (
      (1 / (stdDev * Math.sqrt(2 * Math.PI))) *
      Math.exp(-0.5 * Math.pow((x - mean) / stdDev, 2))
    );
  });

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      {/* Heading */}
      <h2
        style={{
          textAlign: "center",
          fontSize: "24px",
          marginBottom: "20px",
          color: "#FF4500",
        }}
      >
        Histogram with Control Limits & Bell Curve
      </h2>

      {/* Statistical Labels Below the Heading */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          marginBottom: "20px",
        }}
      >
        {Object.keys(stats).map((key) => (
          <div key={key} style={{ margin: "0 20px", textAlign: "center" }}>
            <span style={{ fontSize: "16px", fontWeight: "bold" }}>
              {key}: {stats[key]}
            </span>
          </div>
        ))}
      </div>

      {/* Chart */}
      <Plot
        data={[
          // Histogram Bars
          {
            type: "bar",
            x: x,
            y: y,
            marker: {
              color: y.map((value) =>
                value > stats.xdb ? "blue" : "red"
              ),
            },
            name: "Readings",
          },
          // Bell Curve
          {
            type: "scatter",
            mode: "lines",
            x: bellCurveX,
            y: bellCurveY,
            line: {
              color: "black",
              width: 2,
              dash: "solid",
            },
            name: "Normal Distribution",
          },
        ]}
        layout={{
          title: {
            text: "Histogram with Control Limits and Bell Curve",
            font: { size: 18 },
            x: 0.5,
            xanchor: "center",
          },
          xaxis: {
            title: "Sample Points",
            tickvals: x,
          },
          yaxis: {
            title: "Frequency",
            range: [0, Math.max(...y) * 1.1],
          },
          shapes: [
            { // UTL line
              type: "line",
              x0: 1,
              x1: x.length,
              y0: stats.utl,
              y1: stats.utl,
              line: { color: "green", dash: "solid", width: 2 },
            },
            { // LTL line
              type: "line",
              x0: 1,
              x1: x.length,
              y0: stats.ltl,
              y1: stats.ltl,
              line: { color: "red", dash: "solid", width: 2 },
            },
            { // +3S line
              type: "line",
              x0: 1,
              x1: x.length,
              y0: stats.plus3S,
              y1: stats.plus3S,
              line: { color: "blue", dash: "solid", width: 2 },
            },
            { // -3S line
              type: "line",
              x0: 1,
              x1: x.length,
              y0: stats.minus3S,
              y1: stats.minus3S,
              line: { color: "blue", dash: "solid", width: 2 },
            },
            { // XDBAR line
              type: "line",
              x0: 1,
              x1: x.length,
              y0: stats.xdb,
              y1: stats.xdb,
              line: { color: "orange", dash: "solid", width: 2 },
            },
          ],
          annotations: [
            { // UTL annotation
              x: x[x.length - 1],
              y: stats.utl,
              text: `UTL [${stats.utl}]`,
              showarrow: false,
              font: { color: "green" },
            },
            { // LTL annotation
              x: x[x.length - 1],
              y: stats.ltl,
              text: `LTL [${stats.ltl}]`,
              showarrow: false,
              font: { color: "red" },
            },
            { // +3S annotation
              x: x[x.length - 1],
              y: stats.plus3S,
              text: `+3S [${stats.plus3S}]`,
              showarrow: false,
              font: { color: "blue" },
            },
            { // -3S annotation
              x: x[x.length - 1],
              y: stats.minus3S,
              text: `-3S [${stats.minus3S}]`,
              showarrow: false,
              font: { color: "blue" },
            },
            { // XDBAR annotation
              x: x[x.length - 1],
              y: stats.xdb,
              text: `XDBAR [${stats.xdb}]`,
              showarrow: false,
              font: { color: "orange" },
            },
          ],
          margin: { t: 40, b: 60, l: 50, r: 50 },
          autosize: true,
        }}
        config={{ responsive: true }}
        style={{ width: "100%", height: "500px" }}
      />
    </div>
  );
};

export default Histogram;
