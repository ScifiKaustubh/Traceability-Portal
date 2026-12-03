import React, { useState, useEffect, useCallback, useRef } from "react";
import "./Qrcodesearch.css";
import { FaSearch, FaBox } from "react-icons/fa";
import axios from "axios";
import { FaGaugeHigh } from "react-icons/fa6";
import { saveAs } from "file-saver";
import CssBaseline from "@mui/material/CssBaseline";
import Container from "@mui/material/Container";
import {
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
} from "@mui/lab";
import { Paper } from "@mui/material";

const paperStyle = {
  padding: "10px 15px",
  transition: "transform 0.3s ease-in-out",
  cursor: "pointer",
  textAlign: "center",
};

const getCurveStyle = (index, total) => {
  const curveFactor = 30; // Control the curve intensity
  return {
    transform: `translateY(${
      Math.sin((index / total) * Math.PI) * curveFactor
    }px)`,c
  };
};
function Qrcodesearchh() {
  const [searchTerm, setSearchTerm] = useState("");
  const [boxSearchTerm, setBoxSearchTerm] = useState("");
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filteredData, setFilteredData] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [lineFilter, setLineFilter] = useState("");
  const [filterpartdata, setFilterpartdata] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("OD");
  const [tabs, setTabs] = useState([]);
  const [tabData, setTabData] = useState({});
  const [selectedBoxId, setSelectedBoxId] = useState(null);
  const selectedBoxIdRef = useRef(null); // Persist Box ID
  const [shipmentStatus, setShipmentStatus] = useState("Shipped Box");
  const [sub_part_one, setSub_part_one] = useState();
  const [sub_part_two, setSub_part_two] = useState();
  const [assbly_No, setAssbly_No] = useState();
  const [showTimeline, setShowTimeline] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [hoveredIndexOutput, setHoveredIndexOutput] = useState(null);
  const [hoveredIndexInter, setHoveredIndexInter] = useState(null);
  const [hoveredIndexAssembly, setHoveredIndexAssembly] = useState(null);
 
  // Steps that should NOT have an outTime
  const excludeOutTimeSteps = [
    "Multigauge Hobbing",
    "Heat Treatment",
    "Shot Blasting",
    "Turning Multigauge",
  ];

  const formatDateTime = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    const seconds = String(d.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  const generateSequentialTime = (prevTime) => {
    const prevDate = prevTime ? new Date(prevTime) : new Date();
    prevDate.setMinutes(
      prevDate.getMinutes() + Math.floor(Math.random() * 30) + 10
    );
    return formatDateTime(prevDate);
  };

  const timelineStepsOutputPinion = [
    { stepName: "Spline Rolling", toolNumber: "T-123" },
    { stepName: "Hobbing", toolNumber: "T-456" },
    { stepName: "Multigauge 1" },
    { stepName: "Heat Treatment" },
    { stepName: "Shot Blasting" },
    { stepName: "Shot Peening" },
    { stepName: "OD Grinding 1", toolNumber: "T-789" },
    { stepName: "OD Grinding 2", toolNumber: "T-101" },
    { stepName: "OD Grinding Multigauge" },
    { stepName: "Gear Grinding", toolNumber: "T-102" },
    { stepName: "Gear Grinding Multigauge" },
    { stepName: "Output Shaft Washing" },
  ];

  const timelineStepsIntermediate = [
    { stepName: "Hobbing", toolNumber: "T-123" },
    { stepName: "Hobbing Multigauge" },
    { stepName: "Broaching Operation", toolNumber: "T-451" },
    { stepName: "Heat Treatment" },
    { stepName: "Shot Blasting" },
    { stepName: "Intermediate Gear" },
    { stepName: "Washing" },
  ];

  const timelineStepsAssembly = [
    { stepName: "TOX Pressing" },
    { stepName: "OD Grinding", toolNumber: "T-404" },
    { stepName: "OD Grinding Assembly Multigauge" },
    { stepName: "Gear Grinding 1 Operations" },
    { stepName: "Gear Grinding 2 Operations" },
    { stepName: "Gear Grinding Assembly Multigauge" },
    { stepName: "MPI" },
    { stepName: "Balancing Operation Assembly" },
    { stepName: "Assembly Washing" },
    { stepName: "Final Multigauge Assembly" },
    { stepName: "Packing" },
  ];

  const timelineStepsInputPinion = [
    { stepName: "Hobbing", toolNumber: "T-123" },
    { stepName: "Multigauge Hobbing" },
    { stepName: "Heat Treatment" },
    { stepName: "Shot Blasting" },
    { stepName: "Turning 1", toolNumber: "T-456" },
    { stepName: "Turning 2" },
    { stepName: "Turning 3" },
    { stepName: "Turning Multigauge" },
    { stepName: "OD Grinding 1", toolNumber: "T-101" },
    { stepName: "OD Grinding 2", toolNumber: "T-102" },
    { stepName: "ODG Multigauge" },
    { stepName: "Gear Grinding", toolNumber: "T-404" },
    { stepName: "TOX Pressing" },
    { stepName: "MPI" },
    { stepName: "Visual" },
    { stepName: "Washing" },
    { stepName: "Final Multigauge OD" },
    { stepName: "Final Multigauge PCD" },
    { stepName: "Packing" },
  ];


 
  // Tab Name Mapping Object
  const tabNameMap = {
    kln_im_pm_box_master: { OD: "IM OD", PCD: "IM PCD" },
    kln_pm_box_master: { OD: "PM OD", PCD: "PM PCD" },
    kln_input_pinion_box_master: {
      OD: "INPUT PINION OD",
      PCD: "INPUT PINION PCD",
      INOUT: "Process Traceability",
    },
    kln_intermediate_box_master: { OD: "OD", INOUT: "Process Traceability" },
  };

  const formatDateToMMDDYYYY = (dateString) => {
    const date = new Date(dateString);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const year = date.getFullYear();
    return `${month}-${day}-${year}`;
  };

  const getStartAndEndDates = () => {
    const currentDate = new Date();
    const startDate = new Date(currentDate);
    startDate.setMonth(currentDate.getMonth() - 1);

    // Format both the start and end dates
    const formattedStartDate = formatDateToMMDDYYYY(startDate);
    const formattedEndDate = formatDateToMMDDYYYY(currentDate);
    return { formattedStartDate, formattedEndDate };
  };

  const buildQuery = () => {
    // If no startDate or endDate is provided, use the default (previous month)
    const { formattedStartDate, formattedEndDate } = getStartAndEndDates();
    // Check if both startDate and endDate are missing, and use default range
    if (!startDate || !endDate) {
      return `?$filter=shipment_status eq '${shipmentStatus}' and date_time ge '${formattedStartDate} 00:00' and date_time le '${formattedEndDate} 23:59' & orderby=date_time desc`;
    }

    // If both startDate and endDate are provided, use them
    let formattedStartDateParam = startDate
      ? formatDateToMMDDYYYY(startDate)
      : formattedStartDate;
    let formattedEndDateParam = endDate
      ? formatDateToMMDDYYYY(endDate)
      : formattedEndDate;

    return `?$filter=shipment_status eq '${shipmentStatus}' and date_time ge '${formattedStartDateParam} 00:00' and date_time le '${formattedEndDateParam} 23:59' & orderby=date_time desc`;
  };

  // FetchData of Box Master
  const fetchData = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const query_return = buildQuery();
      const response = await axios.get(
        `http://localhost:8080/api/v1/collection/${lineFilter}${query_return}`
      );

      const rawData = response.data.objects || [];
      // console.log(response.data);
      const processedData = rawData.map((item) => ({
        box_id: item.box_id,
        date_time: item.date_time,
        qty_1: item.qty_1,
        box_type: item.box_type,
        lp_no: item.lp_no,
        shipment_no: item.shipment_no,
      }));
      // console.log(processedData);
      setData(processedData);
      setFilteredData(processedData);
      console.log("filteredData", filteredData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [lineFilter, startDate, endDate, shipmentStatus]);
  console.log("filteredData", filteredData);
  // UseEffect For Search Bar

  useEffect(() => {
    const filtered = data.filter((item) => {
      const searchValue = searchTerm.toLowerCase();
      return item.box_id && item.box_id.toLowerCase().includes(searchValue);
    });
    setFilteredData(filtered);
  }, [searchTerm, data]);

  const handleBoxidClick = async (boxId) => {
    setSelectedBoxId(boxId); // Update state
    selectedBoxIdRef.current = boxId; // Store persistently
    

    await fetchBoxDetails(boxId);
  };

  const handlePartClick = async (partId) => {
    setLoading(true);
    let mul_1_api, mul_2_api;

    // Determine API endpoints based on lineFilter
    switch (lineFilter) {
      case "kln_im_pm_box_master":
        mul_1_api = "kln_mul_im_od";
        mul_2_api = "kln_mul_im_pcd";
        setTabs(["OD", "PCD"]);
        break;
      case "kln_pm_box_master":
        mul_1_api = "kln_mul_pm_od";
        mul_2_api = "kln_mul_pm_pcd";
        setTabs(["OD", "PCD"]);
        break;
      case "kln_intermediate_box_master":
        mul_1_api = "kln_mul_intermediate_od_grt_1";
        mul_2_api = "kln_mul_intermediate_od_grt_2";
        setTabs(["OD", "Process Traceability"]);
        break;
      case "kln_input_pinion_box_master":
        mul_1_api = "kln_mul_input_od";
        mul_2_api = "kln_mul_input_pcd";
        setTabs(["OD", "PCD", "Process Traceability"]);
        break;
      default:
        console.error("Invalid lineFilter:", lineFilter);
        setLoading(false);
        return;
    }

    try {
      let mul1Response, mul2Response, mulFinalResponse;

      if (lineFilter === "kln_intermediate_box_master") {
        // Fetch mul1Response first
        mul1Response = await axios.get(
          `http://localhost:8080/api/v1/collection/${mul_1_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT' &$orderby=Time_Stamp desc&$top=1`
        );

        console.log("Intermediate Mul 1 Response:", mul1Response.data);

        // Check if mul1Response is empty
        if (
          !mul1Response.data?.objects ||
          mul1Response.data.objects.length === 0
        ) {
          console.log("Mul 1 response is empty, fetching Mul 2...");

          mul2Response = await axios.get(
            `http://localhost:8080/api/v1/collection/${mul_2_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT' &$orderby=Time_Stamp desc&$top=1`
          );

          console.log("Intermediate Mul 2 Response:", mul2Response.data);
          mulFinalResponse = mul2Response;
        } else {
          mulFinalResponse = mul1Response;
        }
      } else {
        // Fetch both APIs normally
        [mul1Response, mul2Response] = await Promise.all([
          axios.get(
            `http://localhost:8080/api/v1/collection/${mul_1_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT' &$orderby=Time_Stamp desc&$top=1`
          ),
          mul_2_api
            ? axios.get(
                `http://localhost:8080/api/v1/collection/${mul_2_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT' &$orderby=Time_Stamp desc&$top=1`
              )
            : Promise.resolve({ data: null }),
        ]);
      }

      // Handle sub-part fetching for "kln_intermediate_box_master"
      if (lineFilter === "kln_intermediate_box_master") {
        const mulpart_filter = "kln_intermediate_part_master";

        try {
          const response = await axios.get(
            `http://localhost:8080/api/v1/collection/${mulpart_filter}?$filter=part_id eq '${partId}'`
          );

          console.log("Sub-part data:", response.data);

          if (response.data?.objects?.length > 0) {
            const firstObject = response.data.objects[0];
            setSub_part_one(firstObject.sub_part_one || "N/A");
            setSub_part_two(firstObject.sub_part_two || "N/A");
            setAssbly_No(firstObject.part_id || "N/A");
          } else {
            console.warn("No objects found in sub-part data.");
            setSub_part_one("N/A");
            setSub_part_two("N/A");
          }
        } catch (error) {
          console.error("Error fetching sub-part data:", error);
          setSub_part_one("N/A");
          setSub_part_two("N/A");
        }
      }

      // Set selected item and tab data
      setSelectedItem({
        partId,
        mul_1: mul1Response?.data,
        mul_2: mul2Response?.data,
      });

      setActiveTab("OD"); // Set first tab as active
      setTabData({
        OD:
          lineFilter === "kln_intermediate_box_master"
            ? mulFinalResponse?.data?.objects?.length > 0
              ? mulFinalResponse.data
              : []
            : mul1Response?.data,
        PCD: mul2Response?.data,
        INOUT: showTimeline,
      });
    } catch (error) {
      console.error("Error fetching part data:", error);
    } finally {
      setLoading(false);
      setIsModalOpen(true);
    }
  };

  const processtimelineSteps = (steps, excludeOutTime = []) => {
    let lastTime = new Date();
    return steps.map((step) => {
      const inTime = generateSequentialTime(lastTime);
      const outTime =
        inTime && !excludeOutTime.includes(step.stepName)
          ? generateSequentialTime(inTime)
          : null;

      lastTime = outTime ? new Date(outTime) : new Date(inTime);

      return {
        ...step,
        status: inTime ? "Accepted" : "Rejected",
        inTime,
        outTime,
      };
    });
  };

  // Process steps for different timelines
  const processtimelineStepsIntermediate = (steps) =>
    processtimelineSteps(steps);
  const processtimelineStepsAssembly = (steps) =>
    processtimelineSteps(steps, excludeOutTimeSteps);
  const processtimelineStepsInputPinion = (steps) =>
    processtimelineSteps(steps, excludeOutTimeSteps);
  const processtimelineStepsOutputPinion = (steps) =>
    processtimelineSteps(steps, excludeOutTimeSteps);

  // Timeline processing with fetched data (directly using selectedItem)
  const timelineValuesOutput = processtimelineStepsOutputPinion(
    timelineStepsOutputPinion
  ).map((step) => {
    const markingType = [
      "Spline Rolling",
      "Hobbing",
      "Multigauge 1",
      "Heat Treatment",
      "Shot Blasting",
      "Shot Peening",
    ].includes(step.stepName)
      ? "DPM Mark"
      : "Laser QR Mark";

    return {
      ...step,
      markingType,
      markingValue: step.inTime
        ? markingType === "DPM Mark"
          ? selectedItem?.mulpart?.Shaft_DPM
          : selectedItem?.mulpart?.ShaftID
        : null,
    };
  });

  const timelineValuesInter = processtimelineStepsIntermediate(
    timelineStepsIntermediate
  ).map((step) => {
    const markingType = [
      "Hobbing",
      "Hobbing Multigauge",
      "Broaching Operation",
      "Heat Treatment",
      "Shot Blasting",
    ].includes(step.stepName)
      ? "DPM Mark"
      : "Laser QR Mark";

    return {
      ...step,
      markingType,
      markingValue: step.inTime
        ? markingType === "DPM Mark"
          ? selectedItem?.mulpart?.Gear_DPM
          : selectedItem?.mulpart?.GearID
        : null,
    };
  });

  const timelineValuesAss = processtimelineStepsAssembly(
    timelineStepsAssembly
  ).map((step, index) => ({
    ...step,
    markingValue:
      index === 0 ? null : step.inTime ? selectedItem?.mulpart?.part_nbr : null,
    shaft_las: index === 0 ? selectedItem?.mulpart?.ShaftID : null,
    gear_las: index === 0 ? selectedItem?.mulpart?.GearID : null,
  }));

  const timelineValuesInputPinion = processtimelineStepsInputPinion(
    timelineStepsInputPinion
  );

  //Fetching Data For Parts
  const fetchBoxDetails = useCallback(
    async (boxId) => {
      setLoading(true);
      setError(null);

      // Ensure lineFilter is properly initialized
      if (!lineFilter) {
        setError("lineFilter is not set");
        setLoading(false);
        return;
      }

      let partFilter;
      if (
        lineFilter === "kln_im_pm_box_master" ||
        lineFilter === "kln_pm_box_master"
      ) {
        partFilter = "kln_im_pm_part_master";
      } else if (lineFilter === "kln_input_pinion_box_master") {
        partFilter = "kln_input_pinion_part_master";
      } else if (lineFilter === "kln_intermediate_box_master") {
        partFilter = "kln_intermediate_part_master";
      } else {
        setError("Invalid lineFilter value");
        setLoading(false);
        return;
      }

      try {
        const validBoxId = selectedBoxIdRef.current || boxId;
        if (!validBoxId) {
          console.error("Box ID is undefined");
          return;
        }

        // Fetch box details using the selected box_id
        const response = await axios.get(
          `http://localhost:8080/api/v1/collection/${partFilter}?$filter=box_id eq '${validBoxId}'`
        );

        const partDetails = response.data.objects || [];
        setFilterpartdata(partDetails);
        console.log("filterpartdata", filterpartdata);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch box details");
      } finally {
        setLoading(false);
      }
    },
    [lineFilter]
  );

  const filteredParts = filterpartdata.filter((item) =>
    item.part_id
  );

  const staticValuesMapping = {
    kln_im_pm_box_master: {
      OD: [
       
        { dimensionName: "OD1 39.0 AT L1", utl: "39.0500", ltl: "38.9500" },
        { dimensionName: "OD1 39.0 OVAL AT L1", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "OD1 39.0 AT L2", utl: "39.0500", ltl: "38.9500" },
        { dimensionName: "OD1 39.0 R/O", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "OD1 39.0 TAPER", utl: "0.0100", ltl: "0.0000"  },
        { dimensionName: "OD1 39.0 CYLIND", utl: "0.0100", ltl: "0.0000"},
        { dimensionName: "OD2 45.0 AT L1", utl: "45.0900", ltl: "45.0700"  },
        { dimensionName: "OD2 45.0 R/O AT L1", utl: "0.0300", ltl: "0.0000"  },
        { dimensionName: "OD2 45.0 AT L2", utl: "45.0900", ltl: "45.0700"},
        { dimensionName: "OD2 45.0 R/O AT L2", utl: "0.0300", ltl: "0.0000" },
        { dimensionName: "OD2 45.0 AT L3", utl: "45.0900", ltl: "45.0700" },
        { dimensionName: "OD2 45.0 R/O AT L3", utl: "0.0300", ltl: "0.0000" },
        { dimensionName: "OD2 45.0 TAPER", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "OD3 39.0 AT L1", utl: "39.0110", ltl: "39.0020" },
        { dimensionName: "OD3 39.0 OVAL AT L1", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "OD3 39.0 AT L2", utl: "39.0110", ltl: "39.0020" },
        { dimensionName: "OD3 39.0 R/O", utl: "0.0300", ltl: "0.0000" },
        { dimensionName: "OD4 35.0", utl: "35.0500", ltl: "35.0330" },
        { dimensionName: "OD4 35.0 OVAL", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "OD4 35.0 R/O", utl: "0.0300", ltl: "0.0000" },
        { dimensionName: "ID1 28.5 AT L1", utl: "28.5000", ltl: "28.4850" },
        { dimensionName: "ID1 28.5 AT L2", utl: "28.5000", ltl: "28.4850" },
        { dimensionName: "ID1 28.0 OVAL", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "ID2 28.0 R/O", utl: "0.0200", ltl: "0.0000" },
        { dimensionName: "ID2 28.0 AT L1", utl: "28.4520", ltl: "28.4000" },
        { dimensionName: "ID2 28.0 AT L2", utl: "28.4520", ltl: "28.4000" },
        { dimensionName: "DIST2 65.8", utl: "66.2000", ltl: "65.6000" }  ,
        { dimensionName: "FACE R/O (P27)", utl: "0.0200", ltl: "0.0000" },
        { dimensionName: "DIST1 170.0 ", utl: "170.0800", ltl: "169.9200" }
      ],
      PCD: [
        { dimensionName: "PCD R/O", utl: "0.1000", ltl: "0.0000" },
        { dimensionName: "DIP 22.788", utl: "-22.8070", ltl: "-22.8260" },
      ],
    },
    kln_pm_box_master: {
      OD: [
        { dimensionName: "OD1 39.0 AT L1", utl: "39.0500", ltl: "38.9500" },
        { dimensionName: "OD1 39.0 OVAL AT L1", utl: "0.0200", ltl: "0.0000" },
        { dimensionName: "OD1 39.0 AT L2", utl: "39.0500", ltl: "38.9500" },
        { dimensionName: "OD1 39.0 R/O", utl: "0.0200", ltl: "0.0000" },
        { dimensionName: "OD1 39.0 TAPER", utl: "0.0200", ltl: "0.0000"  },
        { dimensionName: "OD1 39.0 CYLIND", utl: "0.0100", ltl: "0.0000"},
        { dimensionName: "OD2 45.0 AT L1", utl: "45.0900", ltl: "45.0700"  },
        { dimensionName: "OD2 45.0 R/O AT L1", utl: "0.0300", ltl: "0.0000"  },
        { dimensionName: "OD2 45.0 AT L2", utl: "45.0900", ltl: "45.0700"},
        { dimensionName: "OD2 45.0 R/O AT L2", utl: "0.0300", ltl: "0.0000" },
        { dimensionName: "OD2 45.0 AT L3", utl: "45.0900", ltl: "45.0700" },
        { dimensionName: "OD2 45.0 R/O AT L3", utl: "0.0300", ltl: "0.0000" },
        { dimensionName: "OD2 45.0 TAPER", utl: "0.0200", ltl: "0.0000" },
        { dimensionName: "OD3 39.0 AT L1", utl: "39.0110", ltl: "39.0020" },
        { dimensionName: "OD3 OVAL AT L1", utl: "0.0200", ltl: "0.0000" },
        { dimensionName: "OD3 39.0 AT L2", utl: "39.0110", ltl: "39.0020" },
        { dimensionName: "OD3 39.0 R/O", utl: "0.0300", ltl: "0.0000" },
        { dimensionName: "OD4 35.0", utl: "35.0500", ltl: "35.0330" },
        { dimensionName: "OD4 35.0 OVAL", utl: "0.0200", ltl: "0.0000" },
        { dimensionName: "OD4 35.0 R/O", utl: "0.0300", ltl: "0.0000" },
        { dimensionName: "ID1 28.5 AT L1", utl: "28.5000", ltl: "28.4850" },
        { dimensionName: "ID1 28.5 AT L2", utl: "28.5000", ltl: "28.4850" },
        { dimensionName: "ID1 28.5 OVAL",   utl: "0.0200", ltl: "0.0000" },
        { dimensionName: "ID1 28.5 R/O", utl: "0.0200", ltl: "0.0000" },
        { dimensionName: "ID2 28.4 AT L1", utl: "28.4520", ltl: "28.4000" },
        { dimensionName: "ID2 28.4 AT L2", utl: "28.4520", ltl: "28.4000" },
        { dimensionName: "DIST 218.0", utl: "218.1800", ltl: "218.0200" },
        { dimensionName: "DIST1 59.0", utl: "59.3000", ltl: "58.7000" },
        { dimensionName: "R/O OF FACE P27", utl: "0.200", ltl: "0.0000" }
      ],
      
      PCD: [
        { dimensionName: "PCD R/O", utl: "0.1000", ltl: "0.0000" },
        { dimensionName: "DIP 22.788", utl: "-22.8070", ltl: "-22.8260" },
      ],
    },
    kln_intermediate_box_master: {
      OD: [
        { dimensionName: "OD1 L1 45.015 MM ", utl: "45.0300", ltl: "45.0220" },
        { dimensionName: "OD1 L2 45.015 MM", utl: "45.0300", ltl: "45.0220" },
        { dimensionName: "OD1 CYLINDRICITY", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "OD2 L1 55.027 MM", utl: "55.0330", ltl: "55.0250" },
        { dimensionName: "OD2 L2 55.027 MM", utl: "55.0330", ltl: "55.0250" },
        { dimensionName: "OD2 L1 R/O ", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "OD2 L2 R/O", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "LENGTH 118.5 MM", utl: "118.5300", ltl: "118.4700" },
        { dimensionName: "TCE 110T", utl: "0.0340", ltl: "0.0000" },
        { dimensionName: "TTCE 110T", utl: "0.0065", ltl: "0.0000" },
        { dimensionName: "FR 110T", utl: "0.0200", ltl: "0.0000" },
        { dimensionName: "OBD 181.320 MM", utl: "181.3510", ltl: "181.2880" },
        { dimensionName: "TCE 25T", utl: "0.0310", ltl: "0.0000" },
        { dimensionName: "TTCE 25T", utl: "0.0095", ltl: "0.0000" },
        { dimensionName: "FR 25T", utl: "0.0150", ltl: "0.0000" },
        { dimensionName: "OBD 74.130 MM", utl: "74.1600", ltl: "74.1170" },
      ],
    },
    kln_input_pinion_box_master: {
      OD: [
        { dimensionName: "ID1 29.250 MM", utl: "29.2600", ltl: "29.2400" },
        { dimensionName: "ID1 R/O", utl: "0.0300", ltl: "0.0000" },
        {
          dimensionName: "SC04 OD1 L1 40.021",
          utl: "40.0270",
          ltl: "40.0190",
        },
        {
          dimensionName: "SC04 OD1 L2 40.021",
          utl: "40.0270",
          ltl: "40.0190",
        },
        { dimensionName: "OD1 R/O", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "OD1 CYLIDRICITY", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "OD2 47.5 MM", utl: "47.6000", ltl: "47.4000" },
        { dimensionName: "OD3 41.8 MM", utl: "42.0000", ltl: "41.6000" },
        { dimensionName: "OD4 47.5 MM", utl: "47.6000", ltl: "47.4000" },
        {
          dimensionName: "SC07 OD5 L1 40.0 MM",
          utl: "40.0350",
          ltl: "40.0270",
        },
        {
          dimensionName: "SC07 OD5 L2 40.0 MM",
          utl: "40.0350",
          ltl: "40.0270",
        },
        { dimensionName: "OD5 R/O", utl: "0.0100", ltl: "0.0000" },
        {
          dimensionName: "SC05 OD6 28.475 MM",
          utl: "28.4800",
          ltl: "28.4700",
        },
        {
          dimensionName: "SC06 OD6 R/O OF 28.475",
          utl: "0.0100",
          ltl: "0.0000",
        },
        { dimensionName: "OD7 23.0 MM", utl: "23.4200", ltl: "23.2200" },
        { dimensionName: "ID2 R/O", utl: "0.1000", ltl: "0.0000" },
        {
          dimensionName: "DIST1 31.0 MM",
          utl: "31.2000",
          ltl: "30.8000",
        },
        {
          dimensionName: "DIST2 18.5 MM",
          utl: "18.7000",
          ltl: "18.3000",
        },
        {
          dimensionName: "DIST3 59.5 MM",
          utl: "59.7000",
          ltl: "59.3000",
        },
        {
          dimensionName: "SC13 DIST4 105.5 MM",
          utl: "105.5300",
          ltl: "105.4700",
        },
        {
          dimensionName: "DIST5 123.5 MM",
          utl: "123.6500",
          ltl: "123.3500",
        },
        {
          dimensionName: "R/O FACE D P27",
          utl: "0.0300",
          ltl: "0.0000",
        },
        {
          dimensionName: "R/O FACE E P28",
          utl: "0.0300",
          ltl: "0.0000",
        },
        {
          dimensionName: "R/O TAPER FC P29",
          utl: "0.1000",
          ltl: "0.0000",
        },
        { dimensionName: "R/O FC C P24", utl: "0.0304", ltl: "0.0000" },
      ],
      PCD: [
        { dimensionName: "TCE", utl: "0.0230", ltl: "0.0000" },
        { dimensionName: "TTCE", utl: "0.0060", ltl: "0.0000" },
        { dimensionName: "FR", utl: "0.0150", ltl: "0.0000" },
        { dimensionName: "Calculated DOP", utl: "52.6750", ltl: "52.6290" },
        { dimensionName: "PCD", utl: "0.0500", ltl: "0.0000" },
        { dimensionName: "Calculated DOP", utl: "29.3590", ltl: "29.2950" },
        { dimensionName: "OD 41.4 MM", utl: "42.0000", ltl: "41.6000" },
      ],
    },
  };

  useEffect(() => {
    if (lineFilter) {
      fetchData();
    }
  }, [lineFilter, fetchData]);

  // Function to convert data to CSV format
  const convertToCSV = (data, headers) => {
    if (!data || data.length === 0) {
      return null;
    }

    const csvHeaders = headers.join(",") + "\n"; // Convert headers to CSV format
    const csvRows = data
      .map((row) => headers.map((header) => row[header] || "").join(","))
      .join("\n");

    return csvHeaders + csvRows;
  };

  const handleExport = async () => {
    try {
      // console.log("Line Filter Export CSV:", lineFilter);
      setLoading(true);
      if (!selectedBoxIdRef.current) {
        console.error("Box ID is undefined");
        setError("Invalid Box ID");
        return;
      }

      const validBoxId = selectedBoxIdRef.current;
      const query_returncsv = buildQuery();
      let exportPartfilter;

      switch (lineFilter) {
        case "kln_im_pm_box_master":
        case "kln_pm_box_master":
          exportPartfilter = "kln_im_pm_part_master";
          break;
        case "kln_input_pinion_box_master":
          exportPartfilter = "kln_input_pinion_part_master";
          break;
        case "kln_intermediate_box_master":
          exportPartfilter = "kln_intermediate_part_master";
          break;
        default:
          console.error("Invalid lineFilter value:", lineFilter);
          setError("Invalid lineFilter value");
          return;
      }

      // Fetch Box Details
      const response1 = await axios.get(
        `http://localhost:8080/api/v1/collection/${lineFilter}${query_returncsv}`
      );
      // console.log("Box API Response:", response1.data.objects);
      // Fetch Part Details
      const response2 = await axios.get(
        `http://localhost:8080/api/v1/collection/${exportPartfilter}?$filter=box_id eq '${validBoxId}'`
      );
      // console.log("Parts API Response:", response2.data);

      const partsData = response2.data.objects || [];

      if (partsData.length === 0) {
        console.warn("No parts found for the selected box.");
        setError("No parts found for the selected box.");
        return;
      }

     

      // Process each part ID using map() and fetch required data
      const allCsvData = await Promise.all(
        partsData.map(async (part) => {
          const partId = part?.part_id;
          const part_time_stamp = part?.date_time;
          // console.log("part_ID",partId, "part_time_stamp",part_time_stamp)
          if (!partId) {
            console.error("Part ID not found for a record.");
            return null;
          }

          // console.log("Processing Part ID:", partId);

          let mul_1_api, mul_2_api;
          switch (lineFilter) {
            case "kln_im_pm_box_master":
              mul_1_api = "kln_mul_im_od";
              mul_2_api = "kln_mul_im_pcd";
              break;
            case "kln_pm_box_master":
              mul_1_api = "kln_mul_pm_od";
              mul_2_api = "kln_mul_pm_pcd";
              break;
            case "kln_input_pinion_box_master":
              mul_1_api = "kln_mul_input_pinion_od";
              mul_2_api = "kln_mul_input_pinion_pcd";
              break;
            case "kln_intermediate_box_master":
              mul_1_api = "kln_mul_intermediate_od_grt_1";
              mul_2_api = "kln_mul_intermediate_od_grt_2";
              break;
            default:
              console.error("Invalid lineFilter value:", lineFilter);
              return null;
          }

          let mul1Response, mul2Response, mulFinalResponse;

          try {
            if (lineFilter === "kln_intermediate_box_master") {
              // Fetch mul1Response first
              mul1Response = await axios.get(
                `http://localhost:8080/api/v1/collection/${mul_1_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT' &$orderby=Time_Stamp desc&$top=1`
              );
              console.log("Intermediate Mul 1 Response", mul1Response);
              console.log("If not:", mul1Response.data.objects);
              console.log(
                "Data Length",
                mul1Response.data.objects.length === 0
              );
              // Check if mul1Response is empty
              if (
                !mul1Response.data.objects ||
                mul1Response.data.objects.length === 0
              ) {
                console.log("mul1Response is empty, fetching mul2Response...");

                // Fetch mul2Response and assign it to mulFinalResponse
                mul2Response = await axios.get(
                  `http://localhost:8080/api/v1/collection/${mul_2_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT' &$orderby=Time_Stamp desc&$top=1`
                );
                console.log("Intermediate Mul 2 Response", mul2Response);
                mulFinalResponse = mul2Response;
                console.log("Mul 2 Response in mulFinalResponse", mul2Response);
              } else {
                mulFinalResponse = mul1Response;
                console.log("Mul 1 Response in mulFinalResponse", mul1Response);
                console.log("Data not available in both the Multiguages");
              }
            } else {
              // Fetch both APIs normally when lineFilter is not "kln_intermediate_box_master"
              [mul1Response, mul2Response] = await Promise.all([
                axios.get(
                  `http://localhost:8080/api/v1/collection/${mul_1_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT' &$orderby=Time_Stamp desc&$top=1`
                ),
                axios.get(
                  `http://localhost:8080/api/v1/collection/${mul_2_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT' &$orderby=Time_Stamp desc&$top=1`
                ),
              ]);
            }
            // console.log("Final Measurement Data for others:", mul1Response, mul2Response);
            // console.log("Final Measurement Data for intermediate:", mulFinalResponse);
          } catch (error) {
            console.error("Error fetching measurement data:", error);
          }

          if (lineFilter === "kln_im_pm_box_master") {
            return {
              box_id: validBoxId,
              rev_no: response1.data.objects[0].rev1_no,
              lp_no: response1.data.objects[0].lp_no || "NA",
              shipment_no: response1.data.objects[0].shipment_no || "NA",
              box_operator_name: response1.data.objects[0].operator_name,
              part_id: partId,
              part_time_stamp: part_time_stamp || "N/A",
              od_time_stamp: mul1Response.data.objects[0].time_stamp,
              od_result_id: mul1Response.data.objects[0].result_id,
              d1: mul1Response.data.objects[0].d1,
              d2: mul1Response.data.objects[0].d2,
              d3: mul1Response.data.objects[0].d3,
              d4: mul1Response.data.objects[0].d4,
              d5: mul1Response.data.objects[0].d5,
              d6: mul1Response.data.objects[0].d6,
              d7: mul1Response.data.objects[0].d7,
              d8: mul1Response.data.objects[0].d8,
              d9: mul1Response.data.objects[0].d9,
              d10: mul1Response.data.objects[0].d10,
              d11: mul1Response.data.objects[0].d11,
              d12: mul1Response.data.objects[0].d12,
              d13: mul1Response.data.objects[0].d13,
              d14: mul1Response.data.objects[0].d14,
              d15: mul1Response.data.objects[0].d15,
              d16: mul1Response.data.objects[0].d16,
              d17: mul1Response.data.objects[0].d17,
              d18: mul1Response.data.objects[0].d18,
              d19: mul1Response.data.objects[0].d19,
              d20: mul1Response.data.objects[0].d20,
              d21: mul1Response.data.objects[0].d21,
              d22: mul1Response.data.objects[0].d22,
              d23: mul1Response.data.objects[0].d23,
              d24: mul1Response.data.objects[0].d24,
              d25: mul1Response.data.objects[0].d25,
              d26: mul1Response.data.objects[0].d26,
              d27: mul1Response.data.objects[0].d27,
              d28: mul1Response.data.objects[0].d28,
              d29: mul1Response.data.objects[0].d29,
              pcd_d1: mul2Response.data.objects[0].d1,
              pcd_d2: mul2Response.data.objects[0].d2,
              pcd_d3: mul2Response.data.objects[0].d3,
              pcd_time_stamp: mul2Response.data.objects[0].time_stamp,
              pcd_result_id: mul2Response.data.objects[0].result_id,
            };
          } 
          
          else if (lineFilter === "kln_pm_box_master") {
            return {
              box_id: validBoxId,
              rev_no: response1.data.objects[0].rev1_no,
              lp_no: response1.data.objects[0].lp_no || "NA",
              shipment_no: response1.data.objects[0].shipment_no || "NA",
              box_operator_name: response1.data.objects[0].operator_name,
              part_id: response1.data.objects[0].part_id || "N/A",
              part_time_stamp: part_time_stamp || "N/A",
              od_time_stamp: mul1Response.data.objects[0].time_stamp || "N/A",
              od_result_id: mul1Response.data.objects[0].result_id,
              d1: mul1Response.data.objects[0].d1,
              d2: mul1Response.data.objects[0].d2,
              d3: mul1Response.data.objects[0].d3,
              d4: mul1Response.data.objects[0].d4,
              d5: mul1Response.data.objects[0].d5,
              d6: mul1Response.data.objects[0].d6,
              d7: mul1Response.data.objects[0].d7,
              d8: mul1Response.data.objects[0].d8,
              d9: mul1Response.data.objects[0].d9,
              d10: mul1Response.data.objects[0].d10,
              d11: mul1Response.data.objects[0].d11,
              d12: mul1Response.data.objects[0].d12,
              d13: mul1Response.data.objects[0].d13,
              d14: mul1Response.data.objects[0].d14,
              d15: mul1Response.data.objects[0].d15,
              d16: mul1Response.data.objects[0].d16,
              d17: mul1Response.data.objects[0].d17,
              d18: mul1Response.data.objects[0].d18,
              d19: mul1Response.data.objects[0].d19,
              d20: mul1Response.data.objects[0].d20,
              d21: mul1Response.data.objects[0].d21,
              d22: mul1Response.data.objects[0].d22,
              d23: mul1Response.data.objects[0].d23,
              d24: mul1Response.data.objects[0].d24,
              d25: mul1Response.data.objects[0].d25,
              d26: mul1Response.data.objects[0].d26,
              d27: mul1Response.data.objects[0].d27,
              d28: mul1Response.data.objects[0].d28,
              d29: mul1Response.data.objects[0].d29,
              pcd_d1: mul2Response.data.objects[0].d1,
              pcd_d2: mul2Response.data.objects[0].d2,
              // pcd_d3: mul2Response.data.objects[0].d3,
              pcd_time_stamp: mul2Response.data.objects[0].time_stamp || "N/A",
              pcd_result_id: mul2Response.data.objects[0].result_id,
            };
          }
           else if (lineFilter === "kln_intermediate_box_master") {
            return {
              box_id: validBoxId,
              rev_no: response1.data.objects[0].rev1_no,
              lp_no: response1.data.objects[0].lp_no || "NA",
              shipment_no: response1.data.objects[0].shipment_no || "NA",
              box_operator_name: response1.data.objects[0].operator_name,
              part_id: partId,
              part_time_stamp: part_time_stamp || "N/A",
              od_time_stamp: mulFinalResponse.data.objects[0].time_stamp,
              od_result_id: mulFinalResponse.data.objects[0].result_id,
              d1: mulFinalResponse.data.objects[0].d1,
              d2: mulFinalResponse.data.objects[0].d2,
              d3: mulFinalResponse.data.objects[0].d3,
              d4: mulFinalResponse.data.objects[0].d4,
              d5: mulFinalResponse.data.objects[0].d5,
              d6: mulFinalResponse.data.objects[0].d6,
              d7: mulFinalResponse.data.objects[0].d7,
              d8: mulFinalResponse.data.objects[0].d8,
              d9: mulFinalResponse.data.objects[0].d9,
              d10: mulFinalResponse.data.objects[0].d10,
              d11: mulFinalResponse.data.objects[0].d11,
              d12: mulFinalResponse.data.objects[0].d12,
              d13: mulFinalResponse.data.objects[0].d13,
              d14: mulFinalResponse.data.objects[0].d14,
              d15: mulFinalResponse.data.objects[0].d15,
              d16: mulFinalResponse.data.objects[0].d16,
            };
          } else if (lineFilter === "kln_input_pinion_box_master") {
            return {
              box_id: validBoxId,
              rev_no: response1.data.objects[0].rev1_no,
              lp_no: response1.data.objects[0].lp_no || "NA",
              shipment_no: response1.data.objects[0].shipment_no || "NA",
              box_operator_name: response1.data.objects[0].operator_name,
              part_id: partId,
              part_time_stamp: part_time_stamp || "N/A",
              od_time_stamp: mul1Response.data.objects[0].time_stamp,
              od_result_id: mul1Response.data.objects[0].result_id,
              d1: mul1Response.data.objects[0].d1,
              d2: mul1Response.data.objects[0].d2,
              d3: mul1Response.data.objects[0].d3,
              d4: mul1Response.data.objects[0].d4,
              d5: mul1Response.data.objects[0].d5,
              d6: mul1Response.data.objects[0].d6,
              d7: mul1Response.data.objects[0].d7,
              d8: mul1Response.data.objects[0].d8,
              d9: mul1Response.data.objects[0].d9,
              d10: mul1Response.data.objects[0].d10,
              d11: mul1Response.data.objects[0].d11,
              d12: mul1Response.data.objects[0].d12,
              d13: mul1Response.data.objects[0].d13,
              d14: mul1Response.data.objects[0].d14,
              d15: mul1Response.data.objects[0].d15,
              d16: mul1Response.data.objects[0].d16,
              d17: mul1Response.data.objects[0].d17,
              d18: mul1Response.data.objects[0].d18,
              d19: mul1Response.data.objects[0].d19,
              d20: mul1Response.data.objects[0].d20,
              pcd_d1: mul2Response.data.objects[0].d1,
              pcd_d2: mul2Response.data.objects[0].d2,
              pcd_d3: mul2Response.data.objects[0].d3,
              pcd_time_stamp: mul2Response.data.objects[0].time_stamp,
              pcd_result_id: mul2Response.data.objects[0].result_id,
            };
          }
        })
      );

      // Remove null values
      const filteredCsvData = allCsvData.filter(Boolean);

      // Define the columns you need
      let requiredColumns;
      switch (lineFilter) {
        case "kln_im_pm_box_master" || "kln_pm_box_master":
          requiredColumns = [
            "box_id",
            "part_time_stamp",
            "lp_no",
            "rev_no",
            "shipment_no",
            "part_id",
            "od_result_id",
            "od_time_stamp",
            "d1",
            "d2",
            "d3",
            "d4",
            "d5",
            "d6",
            "d7",
            "d8",
            "d9",
            "d10",
            "d11",
            "d12",
            "d13",
            "d14",
            "d15",
            "d16",
            "d17",
            "d18",
            "d19",
            "d20",
            "d21",
            "d22",
            "d23",
            "d24",
            "d25",
            "d26",
            "d27",
            "d28",
            "d29",
            "pcd_result_id",
            "pcd_time_stamp",
            "pcd_d1",
            "pcd_d2",
            "pcd_d3",
          ];
          break;
        case "kln_pm_box_master":
          requiredColumns = [
            "box_id",
            "part_time_stamp",
            "lp_no",
            "rev_no",
            "shipment_no",
            "part_id",
            "od_result_id",
            "od_time_stamp",
            "d1",
            "d2",
            "d3",
            "d4",
            "d5",
            "d6",
            "d7",
            "d8",
            "d9",
            "d10",
            "d11",
            "d12",
            "d13",
            "d14",
            "d15",
            "d16",
            "d17",
            "d18",
            "d19",
            "d20",
            "d21",
            "d22",
            "d23",
            "d24",
            "d25",
            "pcd_result_id",
            "pcd_time_stamp",
            "pcd_d1",
            "pcd_d2",
            "pcd_d3",
          ];
          break;
        case "kln_input_pinion_box_master":
          requiredColumns = [
            "box_id",
            "part_time_stamp",
            "lp_no",
            "rev_no",
            "shipment_no",
            "part_id",
            "od_result_id",
            "od_time_stamp",
            "d1",
            "d2",
            "d3",
            "d4",
            "d5",
            "d6",
            "d7",
            "d8",
            "d9",
            "d10",
            "d11",
            "d12",
            "d13",
            "d14",
            "d15",
            "d16",
            "d17",
            "d18",
            "d19",
            "d20",
            "pcd_result_id",
            "pcd_time_stamp",
            "pcd_d1",
            "pcd_d2",
            "pcd_d3",
          ];
          break;
        case "kln_intermediate_box_master":
          requiredColumns = [
            "box_id",
            "part_time_stamp",
            "lp_no",
            "rev_no",
            "shipment_no",
            "part_id",
            "od_result_id",
            "od_time_stamp",
            "d1",
            "d2",
            "d3",
            "d4",
            "d5",
            "d6",
            "d7",
            "d8",
            "d9",
            "d10",
            "d11",
            "d12",
            "d13",
            "d14",
            "d15",
            "d16",
          ];
          break;
        default:
          console.error("Invalid lineFilter value:", lineFilter);
          return null;
      }

      // Convert data to CSV format
      const csvData = convertToCSV(filteredCsvData, requiredColumns);
      if (!csvData) {
        console.error("Error converting data to CSV.");
        setError("Error converting data to CSV.");
        return;
      }

      // Create a Blob and trigger download
      const blob = new Blob([csvData], { type: "text/csv;charset=utf-8;" });
      saveAs(blob, `ExportedData_${validBoxId}.csv`);

      console.log("CSV Exported Successfully");
    } catch (error) {
      console.error("Error exporting CSV:", error);
      setError("Failed to export CSV");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (boxSearchTerm) {
      const filtered = data.filter((item) =>
        item.box_id.toLowerCase().includes(boxSearchTerm.toLowerCase())
      );
      setFilteredData(filtered);
    } else {
      setFilteredData(data);
    }
  }, [boxSearchTerm, data]);

  useEffect(() => {
    if (selectedItem) {
      fetchBoxDetails(selectedItem.box_id);
    }
  }, [selectedItem]); // Runs when selectedItem changes

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error}</p>;

  const isFiltersSelected = () => {
    return lineFilter && shipmentStatus && startDate && endDate;
  };

  // Function to handle line selection
  const handleLineChange = (line) => {
    setLineFilter(line);
    setSelectedBoxId("");
  };

  return (
    <>
      <div className="Heading">
        <h1>Kalyani Transmission Technology</h1>
      </div>

      <div className="filter-section">
        <label>Line Filter: </label>
        <select
          value={lineFilter}
          onChange={(e) => handleLineChange(e.target.value)}
        >
          <option value="" disabled>
            Select a line
          </option>
          <option value="kln_im_pm_box_master">IM Line</option>
          <option value="kln_pm_box_master">PM Line</option>
          <option value="kln_intermediate_box_master">Intermediate Line</option>
          <option value="kln_input_pinion_box_master">Input Pinion</option>
        </select>

        <label>Box Status: </label>
        <select
          value={shipmentStatus}
          onChange={(e) => setShipmentStatus(e.target.value)}
        >
          <option value="" disabled>
            Select a Box
          </option>
          <option value="Shipped Box">Shipped Box</option>
          <option value="Not Shipped Box">Not Shipped Box</option>
          <option value="Packing In Progress">Packing In Progress</option>
        </select>

        <label>Start Date:</label>
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />
        <label>End Date:</label>
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
      </div>

      <div className="app-container">
        <div className="left-panel">
          <div className="search-box">
            <FaSearch className="icon" />
            <input
              type="text"
              placeholder="Search by Box ID"
              value={boxSearchTerm}
              onChange={(e) => setBoxSearchTerm(e.target.value)}
            />
          </div>

          <ul className="serial-list">
            {filteredData.map((item, index) => (
              <li
                key={index}
                onClick={() => handleBoxidClick(item.box_id)}
                className={selectedBoxId === item.box_id ? "active" : ""}
              >
                <span
                  className="box-id"
                  // onClick={(event) => {
                  //   event.stopPropagation(); // Prevent triggering parent click
                  //   handleBoxidClick(item.box_id);
                  // }}
                >
                  {item.box_id}
                </span>
                <div className="box-details">
                  <FaBox className="icon-box" />
                  <span>{item.date_time.toLocaleString()}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
        {lineFilter && selectedBoxId && (
          <div className="right-panel">
            <div>
              <div className="flexspacebetween">
                <h2>Box Details</h2>
                <input
                  type="text"
                  placeholder="Search by Part ID"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* Content Label ID and LP Number */}
              <div className="flexspacebetween">
                <p>
                  Content Label ID:{" "}
                  {selectedBoxId && <strong>{selectedBoxId}</strong>}
                </p>
                <p>
                  LP Number: <strong> {filteredData[0]?.lp_no || "N/A"}</strong>
                </p>
              </div>

              {/* Date and Shipment No */}
              <div className="flexspacebetween">
                <p>
                  Date:
                  <strong>{filteredData[0]?.date_time || "N/A"} </strong>
                </p>
                <p>
                  Shipment No. :{" "}
                  <strong>{filteredData[0]?.shipment_no || "N/A"} </strong>
                </p>
              </div>

              {/* Total Part Count */}
              <div className="flexspacebetween">
                <p>
                  Total Part Count:<strong> {filteredParts.length}</strong>
                </p>
              </div>

              <button
                className="export-button"
                onClick={handleExport}
                disabled={loading}
              >
                {loading ? "Downloading..." : "Export to CSV"}
              </button>
            </div>

            {/* Parts List */}
            <div className="parts-cards">
              {filteredParts.map((item, index) => (
                <div
                  key={index}
                  onClick={() => handlePartClick(item.part_id)}
                  className="part-card"
                >
                  <div className="part-card-header">
                    <span className="part-id">{item.part_id}</span>
                    <FaGaugeHigh className="part-icon" />
                  </div>
                  <div className="part-card-footer">
                    <span className="date-time">{item.date_time || "N/A"}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MODAL COMPONENT */}
        {loading ? (
          // Show spinner while loading
          <div className="spinner-overlay">
            <div className="spinner-container">
              <div className="spinner"></div>
            </div>
          </div>
        ) : (
          // Show modal once loading is complete
          isModalOpen && (
            <>
              {/* Background Overlay */}
              <div className="modal-overlay"></div>

              {/* Modal */}
              <div className="modal-container">
                {/* Header */}
                <div>
                    <button
                      className="modal-close-button right-element"
                      onClick={() => setIsModalOpen(false)}
                    >
                      &times;
                    </button>
                  </div>
                <div className="modal-header">
                   {/* <h2 className="modal-title left-element">Part Details</h2> */}
                
                  
                </div>
                <div className="id">
                  {/* Show Shaft ID and Gear ID ONLY for Intermediate Line */}
                  {lineFilter === "kln_intermediate_box_master" && (
                    <>
                      <div className="left-element">
                        Shaft ID: <strong>{sub_part_one}</strong>
                      </div>
                      <div className="right-element">
                        Gear ID: <strong>{sub_part_two}</strong>
                      </div>
                    </>
                  )}
                </div>

                <div className="id">
                  <div className="right-element">
                    Content Label ID:
                    <strong>{selectedBoxId}</strong>
                  </div>
                  <div className="left-element">
                    {lineFilter === "kln_intermediate_box_master" ? (
                      <>
                        Assbly. No: <strong>{assbly_No || "N/A"}</strong>
                      </>
                    ) : (
                      <>
                        Part Id:
                        <strong> {selectedItem?.partId || "N/A"}</strong>
                      </>
                    )}
                  </div>
                </div>

                <div className="id">
                  {/* Show Shaft DPM and Gear DPM ONLY for Intermediate Line */}
                  {lineFilter === "kln_intermediate_box_master" && (
                    <>
                      <div className="left-element">
                        Shaft DPM: <strong>N/A</strong>
                      </div>
                      <div className="right-element">
                        Gear DPM: <strong>N/A</strong>
                      </div>
                    </>
                  )}
                </div>

                <div className="no">
                  <div className="left-element">
                    Shipment No.:
                    <strong>{filteredData[0]?.shipment_no || "N/A"}</strong>
                  </div>
                  <div className="right-element">
                    LP No.:<strong>{filteredData[0]?.lp_no || "N/A"}</strong>
                  </div>
                </div>
                {/* Tabs */}
                <div className="tabs-container center-element">
                  {tabs.map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`tab-button ${
                        activeTab === tab ? "active" : ""
                      }`}
                    >
                      {tabNameMap[lineFilter]?.[tab] || tab}
                    </button>
                  ))}
                </div>
                {/* Content */}
                <div>
                  {activeTab && (
                    <div>
                      {tabData[activeTab]?.objects?.length > 0 ? (
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>Dimension Name</th>
                              <th>Time</th>
                              <th>UTL</th>
                              <th>LTL</th>
                              <th>Actual Value</th>
                            </tr>
                          </thead>

                          <tbody>
                            {(() => {
                              // Define custom sorting order based on lineFilter
                              let customOrderOD = [];
                              let customOrderPCD = [];
                              if (lineFilter === "kln_im_pm_box_master") {
                                customOrderOD = [
                                  "d1",
                                  "d2",
                                  "d3",
                                  "d4",
                                  "d5",
                                  "d6",
                                  "d7",
                                  "d8",
                                  "d9",
                                  "d10",
                                  "d11",
                                  "d12",
                                  "d13",
                                  "d14",
                                  "d15",
                                  "d16",
                                  "d17",
                                  "d18",
                                  "d19",
                                  "d20",
                                  "d21",
                                  "d22",
                                  "d23",
                                  "d24",
                                  "d25",
                                  "d26",
                                  "d27",
                                  "d28",
                                  "d30",
                                ];

                                customOrderPCD = [
                                  "d1",
                                  "d2"
                                ]
                              } else if (lineFilter === "kln_pm_box_master") {
                                customOrderOD = [
                                  "d1",
                                  "d2",
                                  "d3",
                                  "d4",
                                  "d5",
                                  "d6",
                                  "d7",
                                  "d8",
                                  "d9",
                                  "d10",
                                  "d11",
                                  "d12",
                                  "d13",
                                  "d14",
                                  "d15",
                                  "d16",
                                  "d17",
                                  "d18",
                                  "d19",
                                  "d20",
                                  "d21",
                                  "d22",
                                  "d23",
                                  "d24",
                                  "d25",
                                  "d26",
                                  "d27",
                                  "d29",
                                  "d30"
                                ];
                                customOrderPCD = [
                                  "d1",
                                  "d2"
                                ]
                              } else if (
                                lineFilter === "kln_intermediate_box_master"
                              ) {
                                customOrderOD = [
                                  "d1",
                                  "d2",
                                  "d3",
                                  "d4",
                                  "d5",
                                  "d6",
                                  "d7",
                                  "d8",
                                  "d11",
                                  "d10",
                                  "d9",
                                  "d12",
                                  "d13",
                                  "d14",
                                  "d15",
                                  "d16",
                                ];
                              } else if (
                                lineFilter === "kln_input_pinion_box_master"
                              ) {
                                customOrderOD = [
                                  "d1",
                                  "d2",
                                  "d3",
                                  "d4",
                                  "d5",
                                  "d6",
                                  "d7",
                                  "d8",
                                  "d9",
                                  "d10",
                                  "d11",
                                  "d12",
                                  "d13",
                                  "d14",
                                  "d15",
                                  "d17",
                                  "d18",
                                  "d19",
                                  "d20",
                                  "d21",
                                  "d22",
                                  "d23",
                                  "d24",
                                  "d25",
                                  "d26",
                                ];
                                customOrderPCD = [
                                  "d1",
                                  "d2",
                                  "d3",
                                  "d4",
                                  "d5",
                                  "d6",
                                  "d7"
                                ]
                              }

                              if (activeTab === "OD") {
                              return (customOrderOD || []).map((key, index) => {
                                const staticValues = staticValuesMapping[lineFilter]?.[activeTab] || [];
                                const staticValue = staticValues[index] || {}; // Static values mapping
                              
                                // Fetch actual value from API (if available), else "N/A"
                                const actual =
                                  tabData[activeTab]?.objects[0]?.[key] !== undefined
                                    ? tabData[activeTab]?.objects[0]?.[key]
                                    : "N/A";
                              
                                const utl =
                                  staticValue.utl !== undefined && staticValue.utl !== null
                                    ? staticValue.utl
                                    : "N/A";
                              
                                const ltl =
                                  staticValue.ltl !== undefined && staticValue.ltl !== null
                                    ? staticValue.ltl
                                    : "N/A";
                                    const actualValue = parseFloat(actual);
                                    const ltlValue = parseFloat(ltl);
                                    const utlValue = parseFloat(utl);
                                const backgroundColor =
                                  actual !== "N/A" && actualValue >= ltlValue && actual <= utlValue
                                    ? "#0080005e"
                                    : "#ff00005e";
                                
                                return (
                                  <tr key={key}>
                                    <td>{staticValue.dimensionName || "N/A"}</td>
                                    <td>{tabData[activeTab]?.objects[0]?.time_stamp || "N/A"}</td>
                                    <td>{utl}</td>
                                    <td>{ltl}</td>
                                    <td style={{ backgroundColor }}>{actual || "N/A"}</td>
                                  </tr>
                                );
                              });}else if(activeTab === "PCD"){
                                return (customOrderPCD || []).map((key, index) => {
                                  const staticValues = staticValuesMapping[lineFilter]?.[activeTab] || [];
                                  const staticValue = staticValues[index] || {}; // Static values mapping
                                
                                  // Fetch actual value from API (if available), else "N/A"
                                  const actual =
                                    tabData[activeTab]?.objects[0]?.[key] !== undefined
                                      ? tabData[activeTab]?.objects[0]?.[key]
                                      : "N/A";
                                
                                  const utl =
                                    staticValue.utl !== undefined && staticValue.utl !== null
                                      ? staticValue.utl
                                      : "N/A";
                                
                                  const ltl =
                                    staticValue.ltl !== undefined && staticValue.ltl !== null
                                      ? staticValue.ltl
                                      : "N/A";
                                      const actualValue = parseFloat(actual);
                                      const ltlValue = parseFloat(ltl);
                                      const utlValue = parseFloat(utl);
                                  const backgroundColor =
                                    actual !== "N/A" && actualValue >= ltlValue && actual <= utlValue
                                      ? "#0080005e"
                                      : "#ff00005e";
                                  
                                  return (
                                    <tr key={key}>
                                      <td>{staticValue.dimensionName || "N/A"}</td>
                                      <td>{tabData[activeTab]?.objects[0]?.time_stamp || "N/A"}</td>
                                      <td>{utl}</td>
                                      <td>{ltl}</td>
                                      <td style={{ backgroundColor }}>{actual || "N/A"}</td>
                                    </tr>
                                  );
                                });
                              }
                            })()}
                          </tbody>
                        </table>
                      ) : activeTab === "Process Traceability" ? (
                        <React.Fragment>
                          <CssBaseline />
                          <Container
                            className="timeline-container"
                            maxWidth="sm"
                          >
                            {lineFilter === "kln_input_pinion_box_master" ? (
                              <>
                                <div>
                                  <label className="labell">
                                    <u>Input Pinion</u>
                                    <div
                                      style={{
                                        position: "absolute",
                                        width: "100%",
                                        height: `${
                                          Math.ceil(
                                            timelineValuesInputPinion.length / 4
                                          ) * 220
                                        }px`,
                                      }}
                                    >
                                      <Timeline align="left" className="plot">
                                        {timelineValuesInputPinion.map(
                                          (item, index) => {
                                            const itemsPerRow = 4; // 4 items ek row me
                                            const row = Math.floor(
                                              index / itemsPerRow
                                            );
                                            const col = index % itemsPerRow;
                                            const isEvenRow = row % 2 === 0;
                                            const spacingX = 250;
                                            const spacingY = 200;

                                            const horizontalPosition = isEvenRow
                                              ? col * spacingX
                                              : (itemsPerRow - 1 - col) *
                                                spacingX;
                                            const verticalPosition =
                                              row * spacingY;

                                            return (
                                              <TimelineItem
                                                className="timeline-elements"
                                                key={index}
                                                onMouseEnter={() =>
                                                  setHoveredIndex(index)
                                                }
                                                onMouseLeave={() =>
                                                  setHoveredIndex(null)
                                                }
                                                onClick={() => {
                                                  if (
                                                    item.stepName ===
                                                    "Final Multigauge OD"
                                                  ) {
                                                    setActiveTab("OD");
                                                  } else if (
                                                    item.stepName ===
                                                    "Final Multigauge PCD"
                                                  ) {
                                                    setActiveTab("PCD");
                                                  }
                                                }}
                                                style={{
                                                  position: "absolute", // Absolute positioning for custom path
                                                  left: `${horizontalPosition}px`, // Apply horizontal position
                                                  top: `${
                                                    verticalPosition + 100
                                                  }px`, // Apply vertical position with offset for better view
                                                  transition: "all 0.5s ease", // Smooth transition
                                                }}
                                              >
                                                <TimelineSeparator>
                                                  <TimelineDot
                                                    className="timeline-dot"
                                                    color={
                                                      item.status === "Accepted"
                                                        ? "success"
                                                        : "warning"
                                                    }
                                                  />
                                                  {index % itemsPerRow !==
                                                    itemsPerRow + 1 && ( // Har row ke last item pe na lage
                                                    <TimelineConnector
                                                      className="timeline-connector"
                                                      style={{
                                                        backgroundColor: "#bbb",
                                                        width: "100px",
                                                        height: "3px",
                                                        position: "absolute",
                                                        left: "-30px",
                                                        top: "90px",
                                                      }}
                                                    />
                                                  )}

                                                  {/* Special Vertical Connector for Index 3 */}
                                                  {index === 3 && (
                                                    <>
                                                      <TimelineConnector
                                                        className="timeline-connector"
                                                        style={{
                                                          backgroundColor:
                                                            "#bbb",
                                                          width: "3px",
                                                          height: "200px", // Vertical Height (Row 1 to Row 2)
                                                          position: "absolute",
                                                          left: "200",
                                                          top: "90px",
                                                        }}
                                                      />
                                                    </>
                                                  )}

                                                  {/* Special Vertical Connector for Index 7 */}
                                                  {index === 7 && (
                                                    <>
                                                      <TimelineConnector
                                                        className="timeline-connector"
                                                        style={{
                                                          backgroundColor:
                                                            "#bbb",
                                                          width: "3px",
                                                          height: "200px", // Vertical Height (Row 2 to Row 3)
                                                          position: "absolute",
                                                          left: "-30px",
                                                          top: "90px",
                                                        }}
                                                      />
                                                    </>
                                                  )}
                                                  {index === 11 && (
                                                    <>
                                                      <TimelineConnector
                                                        className="timeline-connector"
                                                        style={{
                                                          backgroundColor:
                                                            "#bbb",
                                                          width: "3px",
                                                          height: "200px", // Vertical Height (Row 1 to Row 2)
                                                          position: "absolute",
                                                          left: "200",
                                                          top: "90px",
                                                        }}
                                                      />
                                                    </>
                                                  )}
                                                  {index === 15 && (
                                                    <>
                                                      <TimelineConnector
                                                        className="timeline-connector"
                                                        style={{
                                                          backgroundColor:
                                                            "#bbb",
                                                          width: "3px",
                                                          height: "200px",
                                                          position: "absolute",
                                                          left: "-30px",
                                                          top: "90px",
                                                        }}
                                                      />
                                                    </>
                                                  )}
                                                </TimelineSeparator>
                                                <TimelineContent className="timeline-content">
                                                  <Paper
                                                    className="paper"
                                                    elevation={3}
                                                  >
                                                    <p className="para">
                                                      {item.stepName}
                                                    </p>
                                                  </Paper>
                                                  {hoveredIndex === index && (
                                                    <div className="popup-block">
                                                      <Paper
                                                        className="paper1"
                                                        elevation={3}
                                                      >
                                                        <h3>
                                                          <u>{item.stepName}</u>
                                                        </h3>
                                                        {item.inTime && (
                                                          <p className="para">
                                                            In Time:{" "}
                                                            {item.inTime}
                                                          </p>
                                                        )}
                                                        {item.outTime && (
                                                          <p className="para">
                                                            Out Time:{" "}
                                                            {item.outTime}
                                                          </p>
                                                        )}
                                                        {item.status && (
                                                          <p
                                                            className="para"
                                                            style={{
                                                              color:
                                                                item.status ===
                                                                "Accepted"
                                                                  ? "green"
                                                                  : "orange",
                                                            }}
                                                          >
                                                            Status:{" "}
                                                            {item.status}
                                                          </p>
                                                        )}
                                                        {item.toolNumber &&
                                                          item.inTime && (
                                                            <p className="para">
                                                              Tool Number:{" "}
                                                              {item.toolNumber}
                                                            </p>
                                                          )}
                                                      </Paper>
                                                    </div>
                                                  )}
                                                </TimelineContent>
                                              </TimelineItem>
                                            );
                                          }
                                        )}
                                      </Timeline>
                                    </div>
                                  </label>
                                </div>
                              </>
                            ) : lineFilter === "kln_intermediate_box_master" ? (
                              <div className="timeline-container">
                                <div>
                                  <label className="labell">
                                    <u>Output Pinion Shaft</u>
                                    <div
                                      style={{
                                        position: "absolute",
                                        width: "100%",
                                        height: `${
                                          Math.ceil(
                                            timelineValuesOutput.length / 4
                                          ) * 220
                                        }px`,
                                      }}
                                    >
                                      <Timeline align="left" className="plot">
                                        {timelineValuesOutput.map(
                                          (item, index) => {
                                            const itemsPerRow = 4; // 4 items ek row me
                                            const row = Math.floor(
                                              index / itemsPerRow
                                            );
                                            const col = index % itemsPerRow;
                                            const isEvenRow = row % 2 === 0;
                                            const spacingX = 250;
                                            const spacingY = 200;

                                            const horizontalPosition = isEvenRow
                                              ? col * spacingX
                                              : (itemsPerRow - 1 - col) *
                                                spacingX;
                                            const verticalPosition =
                                              row * spacingY;

                                            return (
                                              <TimelineItem
                                                className="timeline-elements"
                                                key={index}
                                                onMouseEnter={() =>
                                                  setHoveredIndexOutput(index)
                                                }
                                                onMouseLeave={() =>
                                                  setHoveredIndexOutput(null)
                                                }
                                                style={{
                                                  position: "absolute",
                                                  left: `${horizontalPosition}px`,
                                                  top: `${verticalPosition}px`,
                                                }}
                                              >
                                                <TimelineSeparator>
                                                  <TimelineDot
                                                    className="timeline-dot"
                                                    color={
                                                      item.status === "Accepted"
                                                        ? "success"
                                                        : "warning"
                                                    }
                                                  />
                                                  {index % itemsPerRow !==
                                                    itemsPerRow + 1 && ( // Har row ke last item pe na lage
                                                    <TimelineConnector
                                                      className="timeline-connector"
                                                      style={{
                                                        backgroundColor: "#bbb",
                                                        width: "100px",
                                                        height: "3px",
                                                        position: "absolute",
                                                        left: "-30px",
                                                        top: "90px",
                                                      }}
                                                    />
                                                  )}

                                                  {/* Special Vertical Connector for Index 3 */}
                                                  {index === 3 && (
                                                    <>
                                                      <TimelineConnector
                                                        className="timeline-connector"
                                                        style={{
                                                          backgroundColor:
                                                            "#bbb",
                                                          width: "3px",
                                                          height: "200px", // Vertical Height (Row 1 to Row 2)
                                                          position: "absolute",
                                                          left: "200",
                                                          top: "90px",
                                                        }}
                                                      />
                                                    </>
                                                  )}

                                                  {/* Special Vertical Connector for Index 7 */}
                                                  {index === 7 && (
                                                    <>
                                                      <TimelineConnector
                                                        className="timeline-connector"
                                                        style={{
                                                          backgroundColor:
                                                            "#bbb",
                                                          width: "3px",
                                                          height: "200px", // Vertical Height (Row 2 to Row 3)
                                                          position: "absolute",
                                                          left: "-30px",
                                                          top: "90px",
                                                        }}
                                                      />
                                                    </>
                                                  )}
                                                </TimelineSeparator>
                                                <TimelineContent className="timeline-content">
                                                  <Paper
                                                    className="paper"
                                                    elevation={3}
                                                  >
                                                    <p className="para">
                                                      {item.stepName}
                                                    </p>
                                                  </Paper>
                                                  {hoveredIndexOutput ===
                                                    index && (
                                                    <div className="popup-block">
                                                      <Paper
                                                        className="paper1"
                                                        elevation={3}
                                                      >
                                                        <h3>
                                                          <u>{item.stepName}</u>
                                                        </h3>
                                                        {item.markingType &&
                                                          item.markingValue && (
                                                            <p className="para">
                                                              {item.markingType}
                                                              :{" "}
                                                              {
                                                                item.markingValue
                                                              }
                                                            </p>
                                                          )}
                                                        {item.inTime && (
                                                          <p className="para">
                                                            In Time:{" "}
                                                            {item.inTime}
                                                          </p>
                                                        )}
                                                        {item.outTime && (
                                                          <p className="para">
                                                            Out Time:{" "}
                                                            {item.outTime}
                                                          </p>
                                                        )}
                                                        {item.status && (
                                                          <p
                                                            className="para"
                                                            style={{
                                                              color:
                                                                item.status ===
                                                                "Accepted"
                                                                  ? "green"
                                                                  : "orange",
                                                            }}
                                                          >
                                                            Status:{" "}
                                                            {item.status}
                                                          </p>
                                                        )}
                                                        {item.toolNumber &&
                                                          item.inTime && (
                                                            <p className="para">
                                                              Tool Number:{" "}
                                                              {item.toolNumber}
                                                            </p>
                                                          )}
                                                      </Paper>
                                                    </div>
                                                  )}
                                                </TimelineContent>
                                              </TimelineItem>
                                            );
                                          }
                                        )}
                                      </Timeline>
                                    </div>
                                  </label>
                                </div>
                                <div>
                                  <label className="labell">
                                    <u>Intermediate Gear</u>
                                    <div
                                      style={{
                                        position: "absolute",
                                        width: "100%",
                                        height: `${
                                          Math.ceil(
                                            timelineValuesInter.length / 4
                                          ) * 220
                                        }px`,
                                      }}
                                    >
                                      <Timeline align="left" className="plot">
                                        {timelineValuesInter.map(
                                          (item, index) => {
                                            const itemsPerRow = 4; // 4 items ek row me
                                            const row = Math.floor(
                                              index / itemsPerRow
                                            );
                                            const col = index % itemsPerRow;
                                            const isEvenRow = row % 2 === 0;
                                            const spacingX = 250;
                                            const spacingY = 200;

                                            const horizontalPosition = isEvenRow
                                              ? col * spacingX
                                              : (itemsPerRow - 1 - col) *
                                                spacingX;
                                            const verticalPosition =
                                              row * spacingY;

                                            return (
                                              <TimelineItem
                                                className="timeline-elements"
                                                key={index}
                                                onMouseEnter={() =>
                                                  setHoveredIndexInter(index)
                                                }
                                                onMouseLeave={() =>
                                                  setHoveredIndexInter(null)
                                                }
                                                style={{
                                                  position: "absolute",
                                                  left: `${horizontalPosition}px`,
                                                  top: `${verticalPosition}px`,
                                                }}
                                              >
                                                <TimelineSeparator>
                                                  <TimelineDot
                                                    className="timeline-dot"
                                                    color={
                                                      item.status === "Accepted"
                                                        ? "success"
                                                        : "warning"
                                                    }
                                                  />
                                                  {index % itemsPerRow !==
                                                    itemsPerRow &&
                                                    index !==
                                                      timelineValuesInter.length -
                                                        1 && ( // Har row ke last item pe na lage
                                                      <TimelineConnector
                                                        className="timeline-connector"
                                                        style={{
                                                          backgroundColor:
                                                            "#bbb",
                                                          width: "100px",
                                                          height: "3px",
                                                          position: "absolute",
                                                          left: "-30px",
                                                          top: "90px",
                                                        }}
                                                      />
                                                    )}

                                                  {/* Special Vertical Connector for Index 3 */}
                                                  {index === 3 && (
                                                    <>
                                                      <TimelineConnector
                                                        className="timeline-connector"
                                                        style={{
                                                          backgroundColor:
                                                            "#bbb",
                                                          width: "3px",
                                                          height: "200px", // Vertical Height (Row 1 to Row 2)
                                                          position: "absolute",
                                                          left: "200",
                                                          top: "90px",
                                                        }}
                                                      />
                                                    </>
                                                  )}
                                                </TimelineSeparator>
                                                <TimelineContent className="timeline-content">
                                                  <Paper
                                                    className="paper"
                                                    elevation={3}
                                                  >
                                                    <p className="para">
                                                      {item.stepName}
                                                    </p>
                                                  </Paper>
                                                  {hoveredIndexInter ===
                                                    index && (
                                                    <div className="popup-block">
                                                      <Paper
                                                        className="paper1"
                                                        elevation={3}
                                                      >
                                                        <h3>
                                                          <u>{item.stepName}</u>
                                                        </h3>
                                                        {item.markingType &&
                                                          item.markingValue && (
                                                            <p className="para">
                                                              {item.markingType}
                                                              :{" "}
                                                              {
                                                                item.markingValue
                                                              }
                                                            </p>
                                                          )}
                                                        {item.inTime && (
                                                          <p className="para">
                                                            In Time:{" "}
                                                            {item.inTime}
                                                          </p>
                                                        )}
                                                        {item.outTime && (
                                                          <p className="para">
                                                            Out Time:{" "}
                                                            {item.outTime}
                                                          </p>
                                                        )}
                                                        {item.status && (
                                                          <p
                                                            className="para"
                                                            style={{
                                                              color:
                                                                item.status ===
                                                                "Accepted"
                                                                  ? "green"
                                                                  : "orange",
                                                            }}
                                                          >
                                                            Status:{" "}
                                                            {item.status}
                                                          </p>
                                                        )}
                                                        {item.toolNumber &&
                                                          item.inTime && (
                                                            <p className="para">
                                                              Tool Number:{" "}
                                                              {item.toolNumber}
                                                            </p>
                                                          )}
                                                      </Paper>
                                                    </div>
                                                  )}
                                                </TimelineContent>
                                              </TimelineItem>
                                            );
                                          }
                                        )}
                                      </Timeline>
                                    </div>
                                  </label>
                                </div>
                                <div>
                                  <label className="labell">
                                    <u>Assembly Gear</u>
                                    <div
                                      style={{
                                        position: "absolute",
                                        width: "100%",
                                        height: `${
                                          Math.ceil(
                                            timelineValuesAss.length / 4
                                          ) * 220
                                        }px`,
                                      }}
                                    >
                                      <Timeline align="left" className="plot">
                                        {timelineValuesAss.map(
                                          (item, index) => {
                                            const itemsPerRow = 4; // 4 items ek row me
                                            const row = Math.floor(
                                              index / itemsPerRow
                                            );
                                            const col = index % itemsPerRow;
                                            const isEvenRow = row % 2 === 0;
                                            const spacingX = 250;
                                            const spacingY = 200;

                                            const horizontalPosition = isEvenRow
                                              ? col * spacingX
                                              : (itemsPerRow - 1 - col) *
                                                spacingX;
                                            const verticalPosition =
                                              row * spacingY;

                                            return (
                                              <TimelineItem
                                                className="timeline-elements"
                                                key={index}
                                                onMouseEnter={() =>
                                                  setHoveredIndexAssembly(index)
                                                }
                                                onMouseLeave={() =>
                                                  setHoveredIndexAssembly(null)
                                                }
                                                onClick={() => {
                                                  if (
                                                    item.stepName ===
                                                    "Final Multigauge Assembly"
                                                  ) {
                                                    setActiveTab("OD");
                                                  }
                                                }}
                                                style={{
                                                  position: "absolute",
                                                  left: `${horizontalPosition}px`,
                                                  top: `${verticalPosition}px`,
                                                }}
                                              >
                                                <TimelineSeparator>
                                                  <TimelineDot
                                                    className="timeline-dot"
                                                    color={
                                                      item.status === "Accepted"
                                                        ? "success"
                                                        : "warning"
                                                    }
                                                  />
                                                  {index % itemsPerRow !==
                                                    itemsPerRow + 1 && ( // Har row ke last item pe na lage
                                                    <TimelineConnector
                                                      className="timeline-connector"
                                                      style={{
                                                        backgroundColor: "#bbb",
                                                        width: "100px",
                                                        height: "3px",
                                                        position: "absolute",
                                                        left: "-30px",
                                                        top: "105px",
                                                      }}
                                                    />
                                                  )}

                                                  {/* Special Vertical Connector for Index 3 */}
                                                  {index === 3 && (
                                                    <>
                                                      <TimelineConnector
                                                        className="timeline-connector"
                                                        style={{
                                                          backgroundColor:
                                                            "#bbb",
                                                          width: "3px",
                                                          height: "200px", // Vertical Height (Row 1 to Row 2)
                                                          position: "absolute",
                                                          left: "67px",
                                                          top: "108px",
                                                        }}
                                                      />
                                                    </>
                                                  )}

                                                  {/* Special Vertical Connector for Index 7 */}
                                                  {index === 7 && (
                                                    <>
                                                      <TimelineConnector
                                                        className="timeline-connector"
                                                        style={{
                                                          backgroundColor:
                                                            "#bbb",
                                                          width: "3px",
                                                          height: "200px", // Vertical Height (Row 2 to Row 3)
                                                          position: "absolute",
                                                          left: "-30px",
                                                          top: "108px",
                                                        }}
                                                      />
                                                    </>
                                                  )}
                                                </TimelineSeparator>
                                                <TimelineContent className="timeline-content">
                                                  <Paper
                                                    className="paper"
                                                    elevation={3}
                                                    style={{ height: "140px" }}
                                                  >
                                                    <p className="para">
                                                      {item.stepName}
                                                    </p>
                                                  </Paper>
                                                  {hoveredIndexAssembly ===
                                                    index && (
                                                    <div className="popup-block">
                                                      <Paper
                                                        className="paper1"
                                                        elevation={3}
                                                      >
                                                        <h3>
                                                          <u>{item.stepName}</u>
                                                        </h3>
                                                        {item.stepName ===
                                                        "TOX Pressing" ? (
                                                          <>
                                                            <p className="para">
                                                              Intermediate Gear
                                                              Mark:{" "}
                                                              {item.gear_las}
                                                            </p>
                                                            <p className="para">
                                                              Output Pinion
                                                              Shaft Mark:{" "}
                                                              {item.shaft_las}
                                                            </p>
                                                          </>
                                                        ) : (
                                                          <>
                                                            {item.markingValue && (
                                                              <p className="para">
                                                                Assembly Laser
                                                                Mark:{" "}
                                                                {
                                                                  item.markingValue
                                                                }
                                                              </p>
                                                            )}
                                                          </>
                                                        )}
                                                        {item.inTime && (
                                                          <p className="para">
                                                            In Time:{" "}
                                                            {item.inTime}
                                                          </p>
                                                        )}
                                                        {item.outTime && (
                                                          <p className="para">
                                                            Out Time:{" "}
                                                            {item.outTime}
                                                          </p>
                                                        )}
                                                        {item.status && (
                                                          <p
                                                            className="para"
                                                            style={{
                                                              color:
                                                                item.status ===
                                                                "Accepted"
                                                                  ? "green"
                                                                  : "orange",
                                                            }}
                                                          >
                                                            Status:{" "}
                                                            {item.status}
                                                          </p>
                                                        )}
                                                        {item.toolNumber &&
                                                          item.inTime && (
                                                            <p className="para">
                                                              Tool Number:{" "}
                                                              {item.toolNumber}
                                                            </p>
                                                          )}
                                                      </Paper>
                                                    </div>
                                                  )}
                                                </TimelineContent>
                                              </TimelineItem>
                                            );
                                          }
                                        )}
                                      </Timeline>
                                    </div>
                                  </label>
                                </div>
                              </div>
                            ) : (
                              <p>No graph available for the selected line.</p>
                            )}
                          </Container>
                        </React.Fragment>
                      ) : (
                        <p className="empty-state">
                          No data available for
                          {tabNameMap[lineFilter]?.[activeTab] || activeTab}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </>
          )
        )}
      </div>
    </>
  );
}
export default Qrcodesearchh;
