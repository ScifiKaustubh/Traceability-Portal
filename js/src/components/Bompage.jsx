import { useEffect, useState, useCallback } from "react";
import { MdPictureAsPdf } from "react-icons/md";
import { FaImages } from "react-icons/fa";
import axios from "axios";
import "./bom.css";
import { IoMdDownload } from "react-icons/io";

function Bompage() {
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);
  const [selectedLine, setSelectedLine] = useState("");
  const [selectedRev, setSelectedRev] = useState("");
  const [revisions, setRevisions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Modal state
  const [currentPreviewUrl, setCurrentPreviewUrl] = useState(null);
  const [currentPreviewType, setCurrentPreviewType] = useState(""); // 'pdf' or 'image'
  const [modalLoading, setModalLoading] = useState(false);

  const handleLineChange = (e) => {
    const newLine = e.target.value;
    setSelectedLine(newLine);
    setRevisions([]);
    setSelectedRev("");
    setData([]);
    setError(null);
    // clean up any previous preview URL
    if (currentPreviewUrl) URL.revokeObjectURL(currentPreviewUrl);
    setCurrentPreviewUrl(null);
  };

  // Fetch revisions when line changes
  useEffect(() => {
    if (!selectedLine) return;

    const fetchMeta = async () => {
      try {
        setLoading(true);
        const url = `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/kln_portal_bom?$filter=line_name eq '${selectedLine}'&$orderby=date_time desc`;
        const response = await axios.get(url);
        const sortedData = response.data.objects || [];

        if (sortedData.length === 0) {
          setError(new Error("No data found for selected line"));
          setRevisions([]);
          return;
        }

        // extract UNIQUE revision numbers, preserving the date-desc order
        // (one option per rev_no even though multiple parts share a revision)
        const revList = [...new Set(sortedData.map((item) => item.rev_no).filter(Boolean))];
        setRevisions(revList);
        setSelectedRev(revList[0]);
        setError(null);
      } catch (e) {
        console.error("Error fetching revisions:", e);
        setError(e);
        setRevisions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMeta();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLine]);

  // Fetch BOM data when line & revision are selected
  useEffect(() => {
    if (!selectedLine || !selectedRev) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        const url = `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/kln_portal_bom?$filter=line_name eq '${selectedLine}' and rev_no eq '${selectedRev}'`;
        const res = await axios.get(url);
        setData(res.data.objects || []);
        setError(null);
      } catch (e) {
        console.error("Error fetching BOM:", e);
        setError(e);
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedLine, selectedRev]);

  // Helper to find file ID by type
  const getFileId = (targets, type) => {
    if (!targets) return null;
    const found = targets.find(
      (t) => t.cdbf_type?.toUpperCase() === type.toUpperCase()
    );
    return found?.cdb_object_id || null;
  };

  // Preview handler (works for both PDF and image)
  const handleFilePreview = async (id, targets, type) => {
  // Find the file target object for this ID
  const target = targets?.find(t => t.cdb_object_id === id);
  // Prefer the official system:ui_link, otherwise fallback to constructed URL
  const apiUrl = target?.["system:ui_link"]
    || `https://ktflkhedcesrv.kalyanicorp.com/internal/uisupport/file/${id}`;

  if (!id || !apiUrl) {
    alert(`${type.toUpperCase()} not available for this item`);
    return;
  }

  setModalLoading(true);
  try {
    const response = await fetch(apiUrl);
    if (!response.ok) throw new Error("File could not be loaded");

    const rawBlob = await response.blob();
    // Force the correct MIME type. Images render via <img> which sniffs content,
    // but <iframe> only renders a PDF inline when the blob is typed as
    // application/pdf — if the server returns octet-stream the iframe stays
    // blank / triggers a download. Use the file's known content type, falling
    // back by the requested type.
    const contentType =
      target?.["system:content_type"] ||
      (type === "pdf" ? "application/pdf" : "image/jpeg");
    const typedBlob = new Blob([rawBlob], { type: contentType });
    const url = URL.createObjectURL(typedBlob);

    if (currentPreviewUrl) URL.revokeObjectURL(currentPreviewUrl);
    setCurrentPreviewUrl(url);
    setCurrentPreviewType(type);
    setIsOpen(true);
  } catch (err) {
    console.error("Preview error:", err);
    alert(`Error loading ${type.toUpperCase()} preview`);
  } finally {
    setModalLoading(false);
  }
};

  // Download handler
  const handleDownload = () => {
    if (!currentPreviewUrl) {
      alert("No file to download");
      return;
    }
    const extension = currentPreviewType === "pdf" ? "pdf" : "jpg";
    const link = document.createElement("a");
    link.href = currentPreviewUrl;
    link.download = `BOM_document.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Close modal & clean up
  const closeModal = () => {
    setIsOpen(false);
    if (currentPreviewUrl) {
      URL.revokeObjectURL(currentPreviewUrl);
      setCurrentPreviewUrl(null);
    }
    setCurrentPreviewType("");
  };

  return (
    <div id="bom-overlay">
      {error && (
        <div className="error-banner">
          <span>⚠ {error.message || "An error occurred"}</span>
        </div>
      )}

      <div className="bom-container">
        <div className="select-wrapper">
          <label className="select-label">
            <span>Line</span>
            <select
              value={selectedLine}
              onChange={handleLineChange}
              className="modern-select"
            >
              <option value="" disabled>
                Select Line
              </option>
              <option value="Everest Rotorshaft IM">Everest Rotorshaft IM</option>
              <option value="Everest Rotorshaft PM">Everest Rotorshaft PM</option>
              <option value="Everest Intermediate Assembly">
                Everest Intermediate Assembly
              </option>
              <option value="Everest Input Pinion">Everest Input Pinion</option>
              <option value="W68 Intermediate Assembly">
                W68 Intermediate Assembly
              </option>
              <option value="W68 Input Pinion">W68 Input Pinion</option>
              <option value="W68 Rotorshaft">W68 Rotor Shaft</option>
              <option value="4DU Rotorshaft">4DU Rotorshaft</option>
              <option value="3DU Input Pinion">3DU Input Pinion</option>
            </select>
          </label>

          <label className="select-label">
            <span>Revision</span>
            <select
              value={selectedRev}
              onChange={(e) => setSelectedRev(e.target.value)}
              className="modern-select"
              disabled={revisions.length === 0}
            >
              <option value="" disabled>
                {revisions.length === 0 ? "No revisions" : "Select Revision"}
              </option>
              {revisions.map((rev) => (
                <option key={rev} value={rev}>
                  {rev}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="table-wrapper">
          {loading && !data.length && (
            <div className="loading-state">Loading data…</div>
          )}

          {!loading && data.length === 0 && !error && selectedLine && (
            <div className="empty-state">
              No BOM records found for this revision
            </div>
          )}

          {data.length > 0 && (
            <table className="bom-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Tier</th>
                  <th>Part Number</th>
                  <th>Part Description</th>
                  <th>Qty</th>
                  <th>Drawing Rev & Date</th>
                  <th>Raw Material</th>
                  <th>Supplier</th>
                  <th>Location</th>
                  <th className="icon-col">PPAP PDF</th>
                  <th className="icon-col">Image</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item, index) => {
                  const targets = item["relship:files"]?.targets || [];
                  const pdfId = getFileId(targets, "PDF");
                  const imageId = getFileId(targets, "JPG") || getFileId(targets, "PNG") || getFileId(targets, "JPEG");

                  return (
                    <tr key={item.part_id || index}>
                      <td className="serial">{index + 1}</td>
                      <td>{item["tier_level"]}</td>
                      <td className="part-number">{item["part_id"]}</td>
                      <td className="desc">{item["part_description"]}</td>
                      <td className="qty">{item["qty_per_assem"]}</td>
                      <td>
                        <span className="drawing-rev">
                          {item["drawing_rev_no"]}
                        </span>
                        <span className="drawing-date">
                          {item["drawing_date_time"]
                            ? new Date(
                                item["drawing_date_time"]
                              ).toLocaleDateString()
                            : ""}
                        </span>
                      </td>
                      <td>{item["raw_material"]}</td>
                      <td>{item["supplier_name"]}</td>
                      <td>{item["supplier_location"]}</td>
                      <td className="icon-cell">
                        <MdPictureAsPdf
                          className={`action-icon ${!pdfId ? "disabled" : ""}`}
                          title={pdfId ? "View PDF" : "PDF not available"}
                          onClick={() => handleFilePreview(pdfId, targets, "pdf")}
                          style={{ opacity: pdfId ? 1 : 0.3, cursor: pdfId ? "pointer" : "not-allowed" }}
                        />
                      </td>
                      <td className="icon-cell">
                        <FaImages
                          className={`action-icon ${!imageId ? "disabled" : ""}`}
                          title={imageId ? "View Image" : "Image not available"}
                          onClick={() => handleFilePreview(imageId, targets, "image")}
                          style={{ opacity: imageId ? 1 : 0.3, cursor: imageId ? "pointer" : "not-allowed" }}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {isOpen && (
        <>
          <div className="bom-modal-overlay" onClick={closeModal}></div>
          <div className="bom-modal-container">
            <div className="bom-modal-content">
              <button
                className="modal-close"
                onClick={closeModal}
                aria-label="Close"
              >
                ✕
              </button>

              {modalLoading && <div className="loading-state">Loading preview…</div>}

              {!modalLoading && currentPreviewType === "pdf" && currentPreviewUrl && (
                <>
                  <iframe
                    src={currentPreviewUrl}
                    title="PDF Preview"
                    className="preview-iframe"
                  ></iframe>
                  <button
                    className="modal-download-btn"
                    onClick={handleDownload}
                    title="Download file"
                  >
                    <IoMdDownload />
                  </button>
                </>
              )}

              {!modalLoading && currentPreviewType === "image" && currentPreviewUrl && (
                <div className="image-preview-wrapper">
                  <img
                    src={currentPreviewUrl}
                    alt="Preview"
                    className="preview-image"
                  />
                  <button
                    className="modal-download-btn"
                    onClick={handleDownload}
                    title="Download file"
                  >
                    <IoMdDownload />
                  </button>
                </div>
              )}

              {!modalLoading && !currentPreviewUrl && (
                <p className="no-preview">No preview available</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Bompage;