import { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/kln_im_pm_box_master";

export default function MyComponent() {
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log("Fetching data from:", API_URL);
        const response = await axios.get(API_URL);
        console.log("Data fetched successfully:", response.data);

        // Extract specific fields directly
        const rawData = response.data.objects || [];
        const filteredData = rawData.map((item) => ({
          box_id: item.box_id,
          date_time: item.date_time,
          qty_1: item.qty_1,
        }));

        setData(filteredData);
      } catch (err) {
        console.error("Failed to fetch data:", err);
        setError(err.message || "An error occurred while fetching data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div style={{ color: "red" }}>Error: {error}</div>
      ) : (
        <pre style={{ background: "#f4f4f4", padding: "10px", borderRadius: "5px" }}>
          {data.map((item, index) => (
            <div key={index}>
              {item.box_id}, {item.date_time}, {item.qty_1}
            </div>
          ))}
        </pre>
      )}
    </div>
  );
}
