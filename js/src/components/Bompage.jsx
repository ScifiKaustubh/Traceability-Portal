import { useEffect, useState } from "react";
import { MdPictureAsPdf } from "react-icons/md"; // PDF icon
import { FaImages } from "react-icons/fa"; // Image icon
import axios from "axios"; // For making HTTP requests
import "./bom.css"; // CSS for styling
import { IoMdDownload } from "react-icons/io"; // Download icon

function Bompage() {
  // State variables
  const [data, setData] = useState([]); // Stores BOM data fetched from the API
  const [error, setError] = useState(null); // Stores any errors during API calls
  const [selectedLine, setSelectedLine] = useState(""); // S elected line from dropdown
  const [selectedRev, setSelectedRev] = useState(""); // Selected revision from dropdown
  const [revisions, setRevisions] = useState([]); // List of revisions for the selected line
  const [objectIdPdf, setObjectIdPdf] = useState(null); // Object ID for PDF file
  const [objectIdPng, setObjectIdPng] = useState(null); // Object ID for PNG file
  const [previewUrl, setPreviewUrl] = useState(null); // URL for preview (PDF or PNG)
  const [previewType, setPreviewType] = useState(""); // Type of preview (PDF or PNG)
  const [imageUrl, setImageUrl] = useState(null); // URL for image preview
  const [pdfUrl, setPdfUrl] = useState(null); // URL for PDF preview
  const [isOpen, setIsOpen] = useState(false); // Controls modal visibility

  // Handler for line selection change
  const handleLineChange = (e) => {
    const newLine = e.target.value;
    setSelectedLine(newLine);
    setRevisions([]); // Reset revisions when a new line is selected
    setSelectedRev(""); // Reset selected revision
  };

  // Fetch data when selected revision changes
  useEffect(() => {
    if (!selectedLine) return; // Exit if no line is selected

    const fetchData = async () => {
      try {
        // API URL to fetch BOM data for the selected line
        const url = `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/kln_portal_bom?$filter=line_name eq '${selectedLine}' &$orderby=date_time desc`;
        console.log("Fetching data from:", url);

        const response = await axios.get(url);
        console.log("Full API Response:", response.data);

        const sortedData = response.data.objects || []; // Extract objects from response

        if (sortedData.length === 0) {
          console.warn("No objects found in API response.");
        }

        // Log the structure of the first object for debugging
        console.log("First Object:", sortedData[0]);

        // Extract object IDs for PDF and PNG files
        const extractedObjectIdPdf =
          sortedData?.[0]?.["relship:files"]?.targets?.[0]?.cdb_object_id;
        console.log("Extracted Object ID:", extractedObjectIdPdf);

        const extractedObjectIdPng =
          sortedData?.[0]?.["relship:files"]?.targets?.[1]?.cdb_object_id;
        console.log("Extracted Object ID:", extractedObjectIdPng);

        // Set object IDs for PDF and PNG
        setObjectIdPdf(extractedObjectIdPdf || "Not Found");
        setObjectIdPng(extractedObjectIdPng || "Not Found");

        // Set revisions from the fetched data
        setRevisions(sortedData.map((item) => item.rev_no));

        // Set the first revision as selected by default
        if (sortedData.length > 0) {
          setSelectedRev(sortedData[0].rev_no);
        }
      } catch (e) {
        console.error("Error fetching data:", e);
        setError(e); // Set error state if API call fails
      }
    };

    fetchData();
  }, [selectedLine]);

  // Fetch revisions when selected line changes
  useEffect(() => {
    if (!selectedLine) return; // Exit if no line is selected

    const fetchRevisions = async () => {
      try {
        // API URL to fetch revisions for the selected line
        const url = `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/kln_portal_bom?$filter=line_name eq '${selectedLine}' &$orderby=date_time desc`;
        console.log("Fetching revisions:", url);
        const res = await axios.get(url);

        const sortedData = res.data.objects || []; // Extract objects from response
        setRevisions(sortedData.map((item) => item.rev_no)); // Set revisions

        // Set the first revision as selected by default
        if (sortedData.length > 0) {
          setSelectedRev(sortedData[0].rev_no);
        } else {
          // If no revisions available, reset selected revision and clear table data
          setSelectedRev("");
          setData([]); // Clear the table data
          setObjectIdPdf(null); // Reset PDF object ID
          setObjectIdPng(null); // Reset PNG object ID
          console.log("No revisions found for the selected line");
        }
      } catch (e) {
        console.error("Error fetching revisions:", e);
        setError(e); // Set error state if API call fails
        setData([]);
      }
    };

    fetchRevisions();
  }, [selectedLine]);

  // Fetch BOM data when selected revision changes
  useEffect(() => {
    if (!selectedLine || !selectedRev) return; // Exit if no line or revision is selected

    const fetchData = async () => {
      try {
        // API URL to fetch BOM data for the selected line and revision
        const url = `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/kln_portal_bom?$filter=line_name eq '${selectedLine}' and rev_no eq '${selectedRev}'`;
        console.log("Fetching data:", url);
        const res = await axios.get(url);
        setData(res.data.objects || []); // Set BOM data
      } catch (e) {
        console.error("Error fetching data:", e);
        setError(e); // Set error state if API call fails
        setData([]); // Clear data on error
      }
    };

    fetchData();
  }, [selectedLine, selectedRev]);

  // Handler for PDF preview
  const handlePdfPreview = async () => {
    if (!objectIdPdf) {
      alert("No valid Object ID found!");
      return;
    }

    const apiUrl = `https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/internal/uisupport/file/${objectIdPdf}`;

    try {
      console.log(`Fetching preview file from: ${apiUrl}`);
      const response = await fetch(apiUrl);
      if (response.ok) {
        const blob = await response.blob(); // Convert response to blob
        const pdfObjectURL = URL.createObjectURL(blob); // Create object URL for PDF
        console.log("PDF Object URL:", pdfObjectURL);
        setPdfUrl(pdfObjectURL); // Set PDF URL
        setPreviewType("pdf"); // Set preview type to PDF
        setIsOpen(true); // Open modal
      } else {
        alert(`No data available`);
      }
    } catch (error) {
      console.error(`Error fetching PDF preview:`, error);
      alert(`No file available`);
    }
  };

  // Handler for PNG preview
  const handlePngPreview = async () => {
    if (!objectIdPng) {
      alert("No valid Object ID found!");
      return;
    }

    const apiUrl = `https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/internal/uisupport/file/${objectIdPng}`;

    try {
      console.log(`Fetching preview file from: ${apiUrl}`);
      const response = await fetch(apiUrl);
      if (response.ok) {
        const blob = await response.blob(); // Convert response to blob
        const imageObjectURL = URL.createObjectURL(blob); // Create object URL for image
        console.log("Image Object URL:", imageObjectURL);
        setImageUrl(imageObjectURL); // Set image URL
        setPreviewType("png"); // Set preview type to PNG
        setIsOpen(true); // Open modal
      } else {
        alert(`No data available`);
      }
    } catch (error) {
      console.error(`Error fetching PNG preview:`, error);
      alert(`No file available`);
    }
  };

  // Handler for downloading the preview file
  const handleDownload = async () => {
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = previewType === "pdf" ? "document.pdf" : "image.jpg";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="overlayy">
      <h1 className="h1">Kalyani Transmission Technology</h1>
      {error && <p className="error">Error: {error.message}</p>}

      <div className="container">
        {/* Dropdowns for line and revision selection */}
        <div className="select-wrapper">
          <label>
            Line
            <select value={selectedLine} onChange={handleLineChange}>
              <option value="" disabled>
                Select Line
              </option>
              <option value="4DU">4DU</option>
              <option value="3DU">3DU</option>
              <option value="PM">PM Line</option>
              <option value="IM-PM">IM Line</option>
              <option value="Cyber Intermediate Assembly">
                Cyber Intermediate Assembly Line
              </option>
              <option value="Cyber Input Pinion">
                Cyber Input Pinion Line
              </option>
              <option value="W68 Intermediate Assembly Line">
                W68 Intermediate Assembly Line
              </option>
            </select>
          </label>

          <label>
            Revision
            <select
              value={selectedRev}
              onChange={(e) => setSelectedRev(e.target.value)}
            >
              <option value="" disabled>
                Select Revision
              </option>
              {revisions.map((rev) => (
                <option key={rev} value={rev}>
                  {rev}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Table to display BOM data */}
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Serial No</th>
                <th>Tier Label</th>
                <th>Part Number</th>
                <th>Part Description</th>
                <th>Quantity Per Assembly</th>
                <th>Drawing Revision No & Date</th>
                <th>Raw Material Name</th>
                <th>Supplier Name</th>
                <th>Supplier Location</th>
                <th>Sub-Component PPAP Status</th>
                <th>Traceability Grade</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item, index) => (
                <tr key={item.part_id || index}>
                  <td>{index + 1}</td>
                  <td>{item["tier_level"]}</td>
                  <td>{item["part_id"]}</td>
                  <td>{item["part_description"]}</td>
                  <td>{item["qty_per_assem"]}</td>
                  <td>
                    {item["drawing_rev_no"]} {item["drawing_date_time"]}
                  </td>
                  <td>{item["raw_material"]}</td>
                  <td>{item["supplier_name"]}</td>
                  <td>{item["supplier_location"]}</td>
                  <td>
                    <MdPictureAsPdf
                      className="svg-icon"
                      onClick={() => handlePdfPreview()}
                    />
                  </td>
                  <td>
                    <FaImages
                      className="svg-icon"
                      onClick={() => handlePngPreview()} // Pass the part_id for the preview
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Modal for previewing PDF or PNG */}
        {isOpen && (
          <>
            <div className="overlay" onClick={() => setIsOpen(false)}></div>
            <div className="modal-overlayy">
              <div className="modal-contentt">
                <button className="closebtn" onClick={() => setIsOpen(false)}>
                  ✖
                </button>

                {previewType === "pdf" && pdfUrl ? (
                  <iframe
                    src={pdfUrl}
                    title="PDF Preview"
                    className="preview-iframe"
                  ></iframe>
                ) : previewType === "png" && imageUrl ? (
                  <div className="image-container">
                    <img
                      src={imageUrl}
                      alt="Preview"
                      className="preview-image"
                    />
                    <button className="download-btn" onClick={handleDownload}>
                      <IoMdDownload className="download-icon" />
                    </button>
                  </div>
                ) : (
                  <p>No preview available</p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
export default Bompage;
