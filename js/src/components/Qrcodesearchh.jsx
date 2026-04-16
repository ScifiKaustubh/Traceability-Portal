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

const part = {
  IM_LINE: "kln_im_pm_part_master",
  PM_LINE: "kln_im_pm_part_master",
  INTERMEDIATE_LINE: "kln_intermediate_part_master",
  INPUT_PINION_LINE: "kln_input_pinion_part_master",
  W68_INTERMEDIATE_ASSEMBLY: "kln_w68_interinput_part_master",
  W68_INPUT_PINION: "kln_w68_interinput_part_master",
};

const line = {
  IM_LINE: "kln_im_pm_box_master",
  PM_LINE: "kln_pm_box_master",
  INTERMEDIATE_LINE: "kln_intermediate_box_master",
  INPUT_PINION_LINE: "kln_input_pinion_box_master",
  W68_INTERMEDIATE_ASSEMBLY: "kln_w68_inter_input_box_master",
  W68_INPUT_PINION: "kln_w68_inputpinion_box_master",
};

const SearchType = {
  DEFAULT: "",
  BOX_ID: "box_id",
  LP_NO: "lp_no",
  SHIPMENT_NO: "shipment_no",
  PART_ID: "part_id",
};

// Dimension field mapping configuration
const dimensionFieldMapping = {
  [line.IM_LINE]: {
    OD: { fieldCount: 20, fieldPrefix: 'd' },
    PCD: { fieldCount: 7, fieldPrefix: 'd' }
  },
  [line.PM_LINE]: {
    OD: { fieldCount: 29, fieldPrefix: 'd' },
    PCD: { fieldCount: 7, fieldPrefix: 'd' }
  },
  [line.INTERMEDIATE_LINE]: {
    OD: { fieldCount: 16, fieldPrefix: 'd' },
  },
  [line.INPUT_PINION_LINE]: {
    OD: { fieldCount: 29, fieldPrefix: 'd' },
    PCD: { fieldCount: 7, fieldPrefix: 'd' }
  },
  [line.W68_INTERMEDIATE_ASSEMBLY]: {
    OD_GRT: { fieldCount: 16, fieldPrefix: 'd' },
  },
  [line.W68_INPUT_PINION]: {
    OD: { fieldCount: 17, fieldPrefix: 'd' },
    PCD: { fieldCount: 7, fieldPrefix: 'd' }
  }
};

// Helper function to get dimension fields for a specific line and tab
const getDimensionFields = (lineFilter, activeTab) => {
  const mapping = dimensionFieldMapping[lineFilter]?.[activeTab];
  if (!mapping) return [];

  return Array.from({ length: mapping.fieldCount }, (_, i) =>
    `${mapping.fieldPrefix}${i + 1}`
  );
};

// Helper function to get all dimension field names for export
const getAllExportFields = (lineFilter) => {
  const fields = [];
  const lineMapping = dimensionFieldMapping[lineFilter];

  if (lineMapping?.OD) {
    fields.push(...Array.from({ length: lineMapping.OD.fieldCount }, (_, i) => `d${i + 1}`));
  }
  if (lineMapping?.PCD) {
    fields.push(...Array.from({ length: lineMapping.PCD.fieldCount }, (_, i) => `pcd_d${i + 1}`));
  }
  if (lineMapping?.OD_GRT) {
    fields.push(...Array.from({ length: lineMapping.OD_GRT.fieldCount }, (_, i) => `d${i + 1}`));
  }

  return fields;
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
  const selectedBoxIdRef = useRef(null);
  const [shipmentStatus, setShipmentStatus] = useState("");
  const [sub_part_one, setSub_part_one] = useState();
  const [sub_part_two, setSub_part_two] = useState();
  const [assbly_No, setAssbly_No] = useState();
  const [showTimeline, setShowTimeline] = useState(false);
  const [partData, setPartData] = useState(null);
  const [boxData, setBoxData] = useState([]);
  const [filteredBoxData, setFilteredBoxData] = useState([]);
  const [searchType, setSearchType] = useState(SearchType.DEFAULT);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedResult, setSelectedResult] = useState(null);
  const [currentBoxType, setCurrentBoxType] = useState(null);
  const [partSearchTerm, setPartSearchTerm] = useState("");
  // New state for W68 traceability data - now stores data per selected part
  const [currentTraceabilityData, setCurrentTraceabilityData] = useState([]);
  const [traceabilityLoading, setTraceabilityLoading] = useState(false);

  const searchInputRef = useRef(null);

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
    const seconds = String(d.getSeconds()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  const generateSequentialTime = (prevTime) => {
    const prevDate = prevTime ? new Date(prevTime) : new Date();
    prevDate.setMinutes(
      prevDate.getMinutes() + Math.floor(Math.random() * 30) + 10
    );
    return formatDateTime(prevDate);
  };

  // W68 Intermediate Assembly - Output Pinion Shaft Steps - NO hardcoded values
  const timelineStepsW68OutputPinionShaft = [
    {
      stepName: "Spline Rolling",
      toolNumber: "Spline Roll No:",
      fixtureNo: "Centre No:",
      fixtureNo2: "V-Rest No:",
    },
    {
      stepName: "Hobbing",
      toolNumber: "Hob No:",
      fixtureNo: "Hobbing Fixture No:",
    },
    {
      stepName: "Heat Treatment",
      toolNumber: "Batch ID:",
    },
    { stepName: "Shot Blasting" },
    { stepName: "Laser Marking" },
    {
      stepName: "OD1 Grinding",
      toolNumber: "Dresser No:",
      toolNumber2: "Grinding Wheel No:",
      fixtureNo: "Centre No:",
      fixtureNo2: "Carrier No:",
    },
    {
      stepName: "OD2 Grinding",
      toolNumber: "Dresser No:",
      toolNumber2: "Grinding Wheel No:",
      fixtureNo: "Centre No:",
      fixtureNo2: "Carrier No:",
    },
    {
      stepName: "Gear Grinding",
      toolNumber: "Dresser No:",
      toolNumber2: "Grinding Wheel No:",
      fixtureNo: "Fixture No:",
    },
  ];

  // W68 Intermediate Assembly - Intermediate Gear Steps
  const timelineStepsW68IntermediateGear = [
    {
      stepName: "Hobbing",
      toolNumber: "Hob No:",
      toolNumber2: "Chamfer Cutter :",
      toolNumber3: "Deburring Disk :",
      fixtureNo: "Hobbing Fixture :",
      fixtureNo2: "Chamf. Fixture :",
    },
    {
      stepName: "Broaching",
      toolNumber: "Broach :",
      fixtureNo: "Fixture :",
      fixtureNo2: "Puller :",
      fixtureNo3: "Lifter :",
    },
    {
      stepName: "Heat Treatment",
      toolNumber: "Batch ID :",
    },
    { stepName: "Shot Blasting" },
    { stepName: "Laser Marking" },
  ];

  // W68 Intermediate Assembly - Assembly Steps
  const timelineStepsW68IntermediateAssembly = [
    { stepName: "TOX Pressing" },
    { stepName: "Assly. Laser QR Code Marking" },
    {
      stepName: "OD Grinding",
      toolNumber: "Dresser No:",
      toolNumber2: "Grinding Wheel No:",
      fixtureNo: "Centre No:",
      fixtureNo2: "Carrier No:",
    },
    {
      stepName: "Gear Grinding",
      toolNumber: "Dresser No:",
      toolNumber2: "Grinding Wheel No:",
      fixtureNo: "Fixture No:",
    },
    { stepName: "MPI Operations" },
    { stepName: "Balancing Operation" },
    { stepName: "Visual Inspection" },
    { stepName: "Final Washing" },
    { stepName: "Final Multiguage Scanning" },
    { stepName: "SFT Inspection" },
  ];

  // W68 Input Pinion Steps
  const timelineStepsW68InputPinionTrace = [
    { stepName: "Hobbing Operation" },
    { stepName: "Turning 2" },
    { stepName: "Turning Multigauge" },
    { stepName: "Hobbing" },
    { stepName: "Heat Treatment" },
    { stepName: "Shot Blasting" },
    { stepName: "Washing" },
    { stepName: "Gear Grinding" },
    { stepName: "Final Multigauge" },
  ];

  const timelineStepsOutputPinion = [
    {
      stepName: "Spline Rolling",
      toolNumber: "Spline Roll No:",
      toolNo: "406589",
      fixtureNo: "Centre No:",
      fixtureNum: "SRL 3088 001 000",
      fixtureNo2: "V-Rest No:",
      fixtureNum2: "SRL 21024 002 000",
    },
    {
      stepName: "Hobbing",
      toolNumber: "Hob No:",
      toolNo: "NB-912",
      fixtureNo: "Hobbing Fixture No:",
      fixtureNum: "HF18002 195 000",
    },
    { stepName: "Multigauge 1" },
    { stepName: "Heat Treatment" },
    { stepName: "Shot Blasting" },
    { stepName: "Shot Peening" },
    {
      stepName: "OD Grinding 1",
      toolNumber: "Dresser No:",
      toolNo: "D513501",
      toolNumber2: "Grinding Wheel No:",
      toolNo2: "O513502",
      fixtureNo: "Centre No:",
      fixtureNum: "ODG 15017 026 000",
      fixtureNo2: "Carrier No:",
      fixtureNum2: "ODG 21023 019 003",
    },
    {
      stepName: "OD Grinding 2",
      toolNumber: "Dresser No:",
      toolNo: "D513501",
      toolNumber2: "Grinding Wheel No:",
      toolNo2: "O513502",
      fixtureNo: "Centre No:",
      fixtureNum: "ODG 07026 015 000",
      fixtureNo2: "Carrier No:",
      fixtureNum2: "ODG 21026 011 000",
    },
    { stepName: "OD Grinding Multigauge" },
    {
      stepName: "Gear Grinding",
      toolNumber: "Dresser No:",
      toolNo: "NR-11",
      toolNumber2: "Grinding Wheel No:",
      toolNo2: "G513501",
      fixtureNo: "Fixture No:",
      fixtureNum: "GF 21011 178 000",
    },
    { stepName: "Gear Grinding Multigauge" },
    { stepName: "Output Shaft Washing" },
  ];

  const timelineStepsIntermediate = [
    {
      stepName: "Hobbing",
      toolNumber: "Hob No:",
      toolNo: "ND-511",
      toolNumber2: "Chamfer Cutter No:",
      toolNo2: "C91791A",
      toolNumber3: "Deburring Disk No:",
      toolNo3: "DC91791A",
      fixtureNo: "Hobbing Fixture No:",
      fixtureNum: "HF 21027 247 000",
      fixtureNo2: "Chamf. Fixture No:",
      fixtureNum2: "HF 31001 248 000",
    },
    { stepName: "Hobbing Multigauge" },
    {
      stepName: "Broaching Operation",
      toolNumber: "Broach No:",
      toolNo: "56622",
      fixtureNo: "Fixture No:",
      fixtureNum: "BF 22004 038 000",
      fixtureNo2: "Puller No:",
      fixtureNum2: "BP 21023 047 000",
      fixtureNo3: "Lifter No:",
      fixtureNum3: "BL 21023 048 000",
    },
    { stepName: "Heat Treatment" },
    { stepName: "Shot Blasting" },
    { stepName: "Washing" },
  ];

  const timelineStepsAssembly = [
    { stepName: "TOX Pressing" },
    {
      stepName: "OD Grinding",
      toolNumber: "Dresser No:",
      toolNo: "D513501",
      toolNumber2: "Grinding Wheel No:",
      toolNo2: "O513501",
      fixtureNo: "Centre No:",
      fixtureNum: "ODG 21026 011 000",
      fixtureNo2: "Carrier No:",
      fixtureNum2: "ODG 5242 012 000",
    },
    { stepName: "OD Grinding Assembly Multigauge" },
    {
      stepName: "Gear Grinding 1 Operations",
      toolNumber: "Dresser No:",
      toolNo: "NR-01",
      toolNumber2: "Grinding Wheel No:",
      toolNo2: "G513501",
      fixtureNo: "Fixture No:",
      fixtureNum: "GF 21011 180 000",
    },
    {
      stepName: "Gear Grinding 2 Operations",
      toolNumber: "Dresser No:",
      toolNo: "NR-01",
      toolNumber2: "Grinding Wheel No:",
      toolNo2: "G513501",
      fixtureNo: "Fixture No:",
      fixtureNum: "GF 21011 180 000",
    },
    { stepName: "Gear Grinding Assembly Multigauge" },
    { stepName: "MPI" },
    { stepName: "Balancing Operation Assembly" },
    { stepName: "Assembly Washing" },
    { stepName: "Final Multigauge Assembly" },
    { stepName: "Packing" },
  ];

  const timelineStepsInputPinion = [
    {
      stepName: "Hobbing",
      toolNumber: "Hob Cutter No:",
      fixtureNo: "Hobbing Fixture No:",
    },
    { stepName: "Multigauge Hobbing" },
    { stepName: "Heat Treatment" },
    { stepName: "Shot Blasting" },
    {
      stepName: "Turning 1",
      toolNumber: "Insert No:",
      fixtureNo: "Top Tooling No:",
    },
    {
      stepName: "Turning 2",
      toolNumber: "Insert No:",
      fixtureNo: "Top Tooling No:",
    },
    {
      stepName: "Turning 3",
      toolNumber: "Insert No:",
      fixtureNo: "Top Tooling No:",
    },
    { stepName: "Turning Multigauge" },
    {
      stepName: "OD Grinding 1",
      toolNumber: "Dresser No:",
      toolNumber2: "Grinding Wheel No:",
      fixtureNo: "Centre No:",
      fixtureNo2: "Carrier No:",
    },
    {
      stepName: "OD Grinding 2",
      toolNumber: "Dresser No:",
      toolNumber2: "Grinding Wheel No:",
      fixtureNo: "Centre No:",
      fixtureNo2: "Carrier No:",
    },
    { stepName: "ODG Multigauge" },
    {
      stepName: "Gear Grinding",
      toolNumber: "Dresser No:",
      toolNumber2: "Grinding Wheel No:",
      fixtureNo: "Fixture No:",
    },
    { stepName: "TOX Pressing" },
    { stepName: "MPI" },
    { stepName: "Visual" },
    { stepName: "Washing" },
    { stepName: "Final Multigauge OD" },
    { stepName: "Final Multigauge PCD" },
    { stepName: "Packing" },
  ];

  const tabNameMap = {
    kln_im_pm_box_master: { OD: "IM OD", PCD: "IM PCD" },
    kln_pm_box_master: { OD: "PM OD", PCD: "PM PCD" },
    kln_input_pinion_box_master: {
      OD: "INPUT PINION OD",
      PCD: "INPUT PINION PCD",
      INOUT: "Process Traceability",
    },
    kln_intermediate_box_master: { OD: "OD", INOUT: "Process Traceability" },
    kln_w68_inter_input_box_master: {
      OD_GRT: "OD GRT",
      INOUT: "Process Traceability"
    },
    kln_w68_inputpinion_box_master: {
      OD: "OD",
      PCD: "PCD",
      INOUT: "Process Traceability"
    },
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
    const formattedStartDate = formatDateToMMDDYYYY(startDate);
    const formattedEndDate = formatDateToMMDDYYYY(currentDate);
    return { formattedStartDate, formattedEndDate };
  };

  const buildQuery = () => {
    const { formattedStartDate, formattedEndDate } = getStartAndEndDates();
    if (!startDate || !endDate) {
      return `?$filter=shipment_status eq '${shipmentStatus}' and date_time ge '${formattedStartDate} 00:00' and date_time le '${formattedEndDate} 23:59' & orderby=date_time desc`;
    }
    let formattedStartDateParam = startDate
      ? formatDateToMMDDYYYY(startDate)
      : formattedStartDate;
    let formattedEndDateParam = endDate
      ? formatDateToMMDDYYYY(endDate)
      : formattedEndDate;
    return `?$filter=shipment_status eq '${shipmentStatus}' and date_time ge '${formattedStartDateParam} 00:00' and date_time le '${formattedEndDateParam} 23:59' & orderby=date_time desc`;
  };

  // Function to fetch traceability data for a SINGLE part
  const fetchTraceabilityForPart = useCallback(async (partId) => {
    if (!partId) return [];

    // Extract actual part ID (the suffix after colon)
    const actualPartId = partId.includes(':') ? partId.split(':')[1] : partId;

    try {
      const response = await axios.get(
        `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/kln_w68_inter_traceability?$filter=actual_part_id eq '${actualPartId}'&$orderby=time_stamp asc`
      );

      return response.data.objects || [];
    } catch (err) {
      console.error(`Error fetching traceability for part ${actualPartId}:`, err);
      return [];
    }
  }, []);

  // Map traceability to steps with proper fixture mapping - ALL VALUES FROM API
  const mapTraceabilityToOutputPinionShaftSteps = (traceabilityData) => {
    return timelineStepsW68OutputPinionShaft.map(step => {
      // Find matching record with exact or partial operation name match
      const matchingRecord = traceabilityData.find(record => {
        if (!record.operation) return false;

        const operation = record.operation.toLowerCase();
        const stepName = step.stepName.toLowerCase();

        // Handle specific operation name variations
        if (stepName === 'od1 grinding' && operation.includes('od1')) return true;
        if (stepName === 'od2 grinding' && operation.includes('od2')) return true;
        if (stepName === 'heat treatment' && operation.includes('heat')) return true;
        if (stepName === 'shot blasting' && operation.includes('shot blasting')) return true;
        if (stepName === 'laser marking' && operation.includes('laser')) return true;
        if (stepName === 'hobbing' && operation.includes('hobbing')) return true;
        if (stepName === 'spline rolling' && operation.includes('spline')) return true;
        if (stepName === 'gear grinding' && operation.includes('gear')) return true;

        return operation.includes(stepName);
      });

      if (matchingRecord) {
        // Handle fixture mapping for OD Grinding operations
        let fixtureNum = matchingRecord.fix1id;
        let fixtureNum2 = matchingRecord.fix2id;

        if (step.stepName.includes('OD') && step.stepName.includes('Grinding')) {
          // For OD Grinding, centre number is in tool3id
          if (matchingRecord.tool3id) {
            fixtureNum = matchingRecord.tool3id;
          }
          // Carrier number is in fix1id
          if (matchingRecord.fix1id) {
            fixtureNum2 = matchingRecord.fix1id;
          }
        }

        return {
          ...step,
          status: "Completed",
          time_stamp: matchingRecord.time_stamp,
          toolNo: matchingRecord.tool1id || null,
          toolNo2: matchingRecord.tool2id || null,
          toolNo3: matchingRecord.tool3id || null,
          fixtureNum: fixtureNum || null,
          fixtureNum2: fixtureNum2 || null,
          fixtureNum3: matchingRecord.fix3id || null,
          hasData: true
        };
      }

      return { ...step, status: "Pending", hasData: false };
    });
  };

  const mapTraceabilityToIntermediateGearSteps = (traceabilityData) => {
    return timelineStepsW68IntermediateGear.map(step => {
      const matchingRecord = traceabilityData.find(record =>
        record.operation && record.operation.toLowerCase().includes(step.stepName.toLowerCase())
      );

      if (matchingRecord) {
        return {
          ...step,
          status: "Completed",
          time_stamp: matchingRecord.time_stamp,
//           operatorname: matchingRecord.operatorname,
//           shiftname: matchingRecord.shiftname,
//           machineid: matchingRecord.machineid,
          toolNo: matchingRecord.tool1id || null,
          toolNo2: matchingRecord.tool2id || null,
          toolNo3: matchingRecord.tool3id || null,
          fixtureNum: matchingRecord.fix1id || null,
          fixtureNum2: matchingRecord.fix2id || null,
          fixtureNum3: matchingRecord.fix3id || null,
          hasData: true
        };
      }

      return { ...step, status: "Pending", hasData: false };
    });
  };

  const mapTraceabilityToAssemblySteps = (traceabilityData) => {
    return timelineStepsW68IntermediateAssembly.map(step => {
      const matchingRecord = traceabilityData.find(record =>
        record.operation && record.operation.toLowerCase().includes(step.stepName.toLowerCase())
      );

      if (matchingRecord) {
        return {
          ...step,
          status: "Completed",
          time_stamp: matchingRecord.time_stamp,
          toolNo: matchingRecord.tool1id || null,
          toolNo2: matchingRecord.tool2id || null,
          toolNo3: matchingRecord.tool3id || null,
          fixtureNum: matchingRecord.fix1id || null,
          fixtureNum2: matchingRecord.fix2id || null,
          fixtureNum3: matchingRecord.fix3id || null,
          hasData: true
        };
      }

      return { ...step, status: "Pending", hasData: false };
    });
  };

  const mapTraceabilityToInputPinionSteps = (traceabilityData) => {
    return timelineStepsW68InputPinionTrace.map(step => {
      const matchingRecord = traceabilityData.find(record =>
        record.operation && record.operation.toLowerCase().includes(step.stepName.toLowerCase())
      );

      if (matchingRecord) {
        return {
          ...step,
          status: "Completed",
          time_stamp: matchingRecord.time_stamp,
          toolNo: matchingRecord.tool1id || null,
          toolNo2: matchingRecord.tool2id || null,
          toolNo3: matchingRecord.tool3id || null,
          fixtureNum: matchingRecord.fix1id || null,
          fixtureNum2: matchingRecord.fix2id || null,
          fixtureNum3: matchingRecord.fix3id || null,
          hasData: true
        };
      }

      return { ...step, status: "Pending", hasData: false };
    });
  };

  // Render W68 Intermediate Assembly Process Traceability with Grid Layout
    const renderW68IntermediateAssemblyTraceability = () => {
      // Filter data by partname
      const outputPinionData = currentTraceabilityData.filter(record => record.partname === "W68 Output Pinion Shaft");
      const intermediateGearData = currentTraceabilityData.filter(record => record.partname === "W68 Intermediate Gear");
      const assemblyData = currentTraceabilityData.filter(record => record.partname === "W68 Intermediate Assembly");

      const outputPinionSteps = mapTraceabilityToOutputPinionShaftSteps(outputPinionData);
      const intermediateGearSteps = mapTraceabilityToIntermediateGearSteps(intermediateGearData);
      const assemblySteps = mapTraceabilityToAssemblySteps(assemblyData);

      const hasOutputPinionData = outputPinionSteps.some(step => step.hasData);
      const hasIntermediateGearData = intermediateGearSteps.some(step => step.hasData);
      const hasAssemblyData = assemblySteps.some(step => step.hasData);

      // Helper function to render step cards in grid with flow connectors
      const renderStepCards = (steps, itemsPerRow = 4) => {
          const rows = [];

          for (let i = 0; i < steps.length; i += itemsPerRow) {
            const rowSteps = steps.slice(i, i + itemsPerRow);
            const isEvenRow = (i / itemsPerRow) % 2 === 0;
            const isLastRow = i + itemsPerRow >= steps.length;

            rows.push(
              <div key={i} className={`timeline-row ${!isEvenRow ? 'reverse' : ''}`}>
                {rowSteps.map((step, idx) => {
                  const globalIndex = i + idx;
                  const isLastInRow = idx === rowSteps.length - 1;

                  return (
                    <div
                      key={globalIndex}
                      className="timeline-item-wrapper"
                    >
                      {/* Step Number */}
                      <span className="timeline-step-number">
                        Step {globalIndex + 1}
                      </span>

                      {/* CARD */}
                      <div className={`timeline-card ${step.hasData ? 'completed' : 'pending'}`}>
                        <div className="timeline-card-header">
                          <h3>{step.stepName}</h3>
                        </div>

                        <div className="timeline-card-content">
                          {step.hasData ? (
                            <>
                              {step.time_stamp && (
                                <p><strong>Time:</strong> {new Date(step.time_stamp).toLocaleString()}</p>
                              )}
                            </>
                          ) : (
                            <p className="no-data-text">No data available</p>
                          )}
                        </div>
                      </div>

                      {/* ➡ Horizontal */}
                      {!isLastInRow && (
                        <div className="timeline-connector-line" />
                      )}

                      {/* ⬇ Vertical (ONLY last item of row) */}
                      {!isLastRow && isLastInRow && (
                        <div className="timeline-vertical-connector" />
                      )}
                    </div>
                  );
                })}
              </div>
            );
          }

          return rows;
        };

      return (
        <div className="w68-traceability-container">
          <div className="traceability-section">
            <h3 className="traceability-section-title">
              <u>W68 Output Pinion Shaft</u>
              {!hasOutputPinionData && <span className="no-data-badge">No Data Available</span>}
            </h3>
            {hasOutputPinionData && (
              <div className="timeline-flow-indicator">
                <div className="timeline-flow-arrow">
                  <span>Start</span>
                  <div className="arrow-group">
                    <span className="arrow-line"></span>
                    <span className="arrow-head"></span>
                  </div>
                  <div className="arrow-group">
                    <span className="arrow-line"></span>
                    <span className="arrow-head"></span>
                  </div>
                  <div className="arrow-group">
                    <span className="arrow-line"></span>
                    <span className="arrow-head"></span>
                  </div>
                  <span>End</span>
                </div>
              </div>
            )}
            {hasOutputPinionData ? (
              <div className="timeline-grid-container">
                {renderStepCards(outputPinionSteps, 4)}
              </div>
            ) : (
              <div className="no-traceability-data">
                <p>No traceability data available for W68 Output Pinion Shaft</p>
              </div>
            )}
          </div>

          <div className="traceability-section">
            <h3 className="traceability-section-title">
              <u>W68 Intermediate Gear</u>
              {!hasIntermediateGearData && <span className="no-data-badge">No Data Available</span>}
            </h3>
            {hasIntermediateGearData && (
              <div className="timeline-flow-indicator">
                <div className="timeline-flow-arrow">
                  <span>Start</span>
                  <div className="arrow-group">
                    <span className="arrow-line"></span>
                    <span className="arrow-head"></span>
                  </div>
                  <div className="arrow-group">
                    <span className="arrow-line"></span>
                    <span className="arrow-head"></span>
                  </div>
                  <div className="arrow-group">
                    <span className="arrow-line"></span>
                    <span className="arrow-head"></span>
                  </div>
                  <span>End</span>
                </div>
              </div>
            )}
            {hasIntermediateGearData ? (
              <div className="timeline-grid-container">
                {renderStepCards(intermediateGearSteps, 4)}
              </div>
            ) : (
              <div className="no-traceability-data">
                <p>No traceability data available for W68 Intermediate Gear</p>
              </div>
            )}
          </div>

          <div className="traceability-section">
            <h3 className="traceability-section-title">
              <u>W68 Intermediate Assembly</u>
              {!hasAssemblyData && <span className="no-data-badge">No Data Available</span>}
            </h3>
            {hasAssemblyData && (
              <div className="timeline-flow-indicator">
                <div className="timeline-flow-arrow">
                  <span>Start</span>
                  <div className="arrow-group">
                    <span className="arrow-line"></span>
                    <span className="arrow-head"></span>
                  </div>
                  <div className="arrow-group">
                    <span className="arrow-line"></span>
                    <span className="arrow-head"></span>
                  </div>
                  <div className="arrow-group">
                    <span className="arrow-line"></span>
                    <span className="arrow-head"></span>
                  </div>
                  <span>End</span>
                </div>
              </div>
            )}
            {hasAssemblyData ? (
              <div className="timeline-grid-container">
                {renderStepCards(assemblySteps, 4)}
              </div>
            ) : (
              <div className="no-traceability-data">
                <p>No traceability data available for Intermediate Assembly</p>
              </div>
            )}
          </div>
        </div>
      );
    };

    // Render W68 Input Pinion Process Traceability with Grid Layout
    const renderW68InputPinionTraceability = () => {
      const inputPinionData = currentTraceabilityData.filter(record => record.partname === "Input Pinion");
      const inputPinionSteps = mapTraceabilityToInputPinionSteps(inputPinionData);
      const hasData = inputPinionSteps.some(step => step.hasData);

      // Helper function to render step cards in grid with flow connectors
      const renderStepCards = (steps, itemsPerRow = 4) => {
          const rows = [];

          for (let i = 0; i < steps.length; i += itemsPerRow) {
            const rowSteps = steps.slice(i, i + itemsPerRow);
            const isEvenRow = (i / itemsPerRow) % 2 === 0;
            const isLastRow = i + itemsPerRow >= steps.length;

            rows.push(
              <div key={i} className={`timeline-row ${!isEvenRow ? 'reverse' : ''}`}>
                {rowSteps.map((step, idx) => {
                  const globalIndex = i + idx;
                  const isLastInRow = idx === rowSteps.length - 1;

                  return (
                    <div
                      key={globalIndex}
                      className="timeline-item-wrapper"
                    >
                      {/* Step Number */}
                      <span className="timeline-step-number">
                        Step {globalIndex + 1}
                      </span>

                      {/* CARD */}
                      <div className={`timeline-card ${step.hasData ? 'completed' : 'pending'}`}>
                        <div className="timeline-card-header">
                          <h3>{step.stepName}</h3>
                        </div>

                        <div className="timeline-card-content">
                          {step.hasData ? (
                            <>
                              {step.time_stamp && (
                                <p><strong>Time:</strong> {new Date(step.time_stamp).toLocaleString()}</p>
                              )}
                            </>
                          ) : (
                            <p className="no-data-text">No data available</p>
                          )}
                        </div>
                      </div>

                      {/* ➡ Horizontal */}
                      {!isLastInRow && (
                        <div className="timeline-connector-line" />
                      )}

                      {/* ⬇ Vertical (ONLY last item of row) */}
                      {!isLastRow && isLastInRow && (
                        <div className="timeline-vertical-connector" />
                      )}
                    </div>
                  );
                })}
              </div>
            );
          }

          return rows;
        };

      return (
        <div className="w68-traceability-container">
          <div className="traceability-section">
            <h3 className="traceability-section-title">
              <u>W68 Input Pinion Process Traceability</u>
              {!hasData && <span className="no-data-badge">No Data Available</span>}
            </h3>
            {hasData && (
              <div className="timeline-flow-indicator">
                <div className="timeline-flow-arrow">
                  <span>Start</span>
                  <div className="arrow-group">
                    <span className="arrow-line"></span>
                    <span className="arrow-head"></span>
                  </div>
                  <div className="arrow-group">
                    <span className="arrow-line"></span>
                    <span className="arrow-head"></span>
                  </div>
                  <div className="arrow-group">
                    <span className="arrow-line"></span>
                    <span className="arrow-head"></span>
                  </div>
                  <span>End</span>
                </div>
              </div>
            )}
            {hasData ? (
              <div className="timeline-grid-container">
                {renderStepCards(inputPinionSteps, 4)}
              </div>
            ) : (
              <div className="no-traceability-data">
                <p>No traceability data available for W68 Input Pinion</p>
              </div>
            )}
          </div>
        </div>
      );
    };

  useEffect(() => {
    console.log("Selected Box ID:", selectedBoxId);
    console.log("Filtered Part Data:", filterpartdata);
  }, [selectedBoxId, filterpartdata]);

  const fetchBoxDataByFilters = useCallback(async () => {
    setPartSearchTerm("");
    setSearchType(SearchType.DEFAULT);
    setSearchTerm("");
    setSelectedBoxId(null);
    setFilterpartdata([]);
    selectedBoxIdRef.current = null;

    if (!lineFilter || !shipmentStatus || !startDate || !endDate) {
      setFilteredData([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const query = buildQuery();
      const response = await axios.get(
        `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${lineFilter}${query}`
      );

      const rawData = response.data.objects || [];
      const processedData = rawData.map((item) => ({
        box_id: item.box_id,
        date_time: item.date_time,
        qty_1: item.qty_1,
        box_type: item.box_type,
        lp_no: item.lp_no,
        shipment_no: item.shipment_no,
        _table: lineFilter,
      }));

      setFilteredData(processedData);
      setFilteredBoxData(processedData);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError(err.message);
      setFilteredData([]);
      setFilteredBoxData([]);
    } finally {
      setLoading(false);
    }
  }, [lineFilter, startDate, endDate, shipmentStatus]);

  useEffect(() => {
    if (lineFilter) {
      fetchBoxDataByFilters();
    }
  }, [lineFilter, shipmentStatus, startDate, endDate, fetchBoxDataByFilters]);

  const performSearch = useCallback(async () => {
    if (!searchTerm.trim() || searchType === SearchType.DEFAULT) return;

    setLoading(true);
    setError(null);

    if (![SearchType.BOX_ID, SearchType.PART_ID].includes(searchType)) {
      setPartSearchTerm("");
    }

    try {
      const config = {
        [SearchType.BOX_ID]: {
          tables: Object.values(line),
          filterKey: "box_id",
        },
        [SearchType.LP_NO]: {
          tables: Object.values(line),
          filterKey: "lp_no",
        },
        [SearchType.SHIPMENT_NO]: {
          tables: Object.values(line),
          filterKey: "shipment_no",
        },
        [SearchType.PART_ID]: {
          tables: Object.values(part),
          filterKey: "part_id",
        },
      }[searchType];

      if (!config) {
        throw new Error("Invalid search type");
      }

      const searchPromises = config.tables.map(async (table) => {
        try {
          const response = await axios.get(
            `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${table}?$filter=${
              config.filterKey
            } eq '${searchTerm.trim()}'`
          );
          return (response.data.objects || []).map((item) => ({
            ...item,
            _table: table,
          }));
        } catch (err) {
          console.error(`Error searching ${table}:`, err);
          return [];
        }
      });

      const allResults = await Promise.all(searchPromises);
      const combinedResults = allResults.flat();

      const uniqueResults = combinedResults.reduce((acc, current) => {
        const existingBox = acc.find((item) => item.box_id === current.box_id);
        if (!existingBox) {
          return [...acc, current];
        }
        return acc;
      }, []);

      setSearchResults(uniqueResults);
      setFilteredData(uniqueResults);
      setFilteredBoxData(uniqueResults);
    } catch (err) {
      setError(err.message);
      setSearchResults([]);
      setFilteredData([]);
    } finally {
      setLoading(false);
    }
  }, [searchType, searchTerm]);

  const handleSearchTypeChange = (e) => {
    const newSearchType = e.target.value;
    setSearchType(newSearchType);
    setSearchTerm("");
    setSearchResults([]);
    setFilteredData([]);
    setFilteredBoxData([]);
    setEndDate("");
    setStartDate("");
    setShipmentStatus("");
    setSelectedBoxId(null);
    setPartSearchTerm("");
    setLineFilter("");
    setFilterpartdata([]);
    selectedBoxIdRef.current = null;
    searchInputRef.current?.focus();
  };

  useEffect(() => {
    const searchValue = searchTerm.toLowerCase();
    const filtered = data.filter((item) => {
      const matchesSearch =
        !searchValue ||
        (item.box_id && item.box_id.toLowerCase().includes(searchValue));
      const matchesLine = !lineFilter || item._table === lineFilter;
      return matchesSearch && matchesLine;
    });
    setFilteredData(filtered);
  }, [searchTerm, data, lineFilter]);

  const fetchBoxDetails = useCallback(async (boxId) => {
    setLoading(true);
    setError(null);

    try {
      const validBoxId = selectedBoxIdRef.current || boxId;
      if (!validBoxId) {
        console.error("Box ID is undefined");
        setError("No box ID provided");
        setLoading(false);
        return;
      }

      let partFilterTable;

      switch (lineFilter) {
        case line.IM_LINE:
        case line.PM_LINE:
          partFilterTable = part.IM_LINE;
          break;
        case line.INPUT_PINION_LINE:
          partFilterTable = part.INPUT_PINION_LINE;
          break;
        case line.INTERMEDIATE_LINE:
          partFilterTable = part.INTERMEDIATE_LINE;
          break;
        case line.W68_INTERMEDIATE_ASSEMBLY:
        case line.W68_INPUT_PINION:
          partFilterTable = part.W68_INTERMEDIATE_ASSEMBLY;
          break;
        default:
          console.error("Invalid lineFilter value:", lineFilter);
          setError("Invalid lineFilter value");
          setLoading(false);
          return;
      }

      const response = await axios.get(
        `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${partFilterTable}?$filter=box_id eq '${validBoxId}'`
      );

      setFilterpartdata(response.data.objects || []);
    } catch (err) {
      console.error("Error fetching box details:", err);
      setError("Failed to fetch box details");
    } finally {
      setLoading(false);
    }
  }, [lineFilter]);

  const handleBoxidClick = async (boxId) => {
    setSelectedBoxId(boxId);
    selectedBoxIdRef.current = boxId;

    // Reset traceability data when box changes
    setCurrentTraceabilityData([]);

    const foundBox =
      searchResults.find((item) => item.box_id === boxId) ||
      filteredBoxData.find((item) => item.box_id === boxId);

    if (foundBox) {
      const tableToLineFilter = {
        kln_im_pm_box_master: line.IM_LINE,
        kln_pm_box_master: line.PM_LINE,
        kln_intermediate_box_master: line.INTERMEDIATE_LINE,
        kln_input_pinion_box_master: line.INPUT_PINION_LINE,
        kln_w68_inter_input_box_master: line.W68_INTERMEDIATE_ASSEMBLY,
        kln_w68_inputpinion_box_master: line.W68_INPUT_PINION,
        kln_im_pm_part_master: line.IM_LINE,
        kln_input_pinion_part_master: line.INPUT_PINION_LINE,
        kln_intermediate_part_master: line.INTERMEDIATE_LINE,
        kln_w68_interinput_part_master: line.W68_INTERMEDIATE_ASSEMBLY,
      };

      const derivedLineFilter = tableToLineFilter[foundBox._table];
      if (derivedLineFilter) {
        setLineFilter(derivedLineFilter);
        selectedBoxIdRef.currentLineFilter = derivedLineFilter;
        await fetchBoxDetails(boxId);
      }
    }

    if (searchType === SearchType.PART_ID && searchTerm) {
      setPartSearchTerm(searchTerm);
    } else {
      setPartSearchTerm("");
    }
  };

  const handlePartClick = async (partId) => {
    setLoading(true);
    let mul_1_api, mul_2_api;

    switch (lineFilter) {
      case line.IM_LINE:
        mul_1_api = "kln_mul_im_od";
        mul_2_api = "kln_mul_im_pcd";
        setTabs(["OD", "PCD"]);
        break;
      case line.PM_LINE:
        mul_1_api = "kln_mul_pm_od";
        mul_2_api = "kln_mul_pm_pcd";
        setTabs(["OD", "PCD"]);
        break;
      case line.INTERMEDIATE_LINE:
        mul_1_api = "kln_mul_intermediate_od_grt_1";
        mul_2_api = "kln_mul_intermediate_od_grt_2";
        setTabs(["OD", "Process Traceability"]);
        break;
      case line.INPUT_PINION_LINE:
        mul_1_api = "kln_mul_input_od";
        mul_2_api = "kln_mul_input_pcd";
        setTabs(["OD", "PCD", "Process Traceability"]);
        break;
      case line.W68_INTERMEDIATE_ASSEMBLY:
        mul_1_api = "kln_mul_w68_inter_od_grt";
        mul_2_api = null;
        setTabs(["OD_GRT", "Process Traceability"]);
        // Fetch traceability only for the selected part
        setTraceabilityLoading(true);
        const traceData = await fetchTraceabilityForPart(partId);
        setCurrentTraceabilityData(traceData);
        setTraceabilityLoading(false);
        break;
      case line.W68_INPUT_PINION:
        mul_1_api = "kln_w68_input_mul_od";
        mul_2_api = "kln_w68_input_mul_pcd";
        setTabs(["OD", "PCD", "Process Traceability"]);
        // Fetch traceability only for the selected part
        setTraceabilityLoading(true);
        const inputTraceData = await fetchTraceabilityForPart(partId);
        setCurrentTraceabilityData(inputTraceData);
        setTraceabilityLoading(false);
        break;
      default:
        console.error("Invalid lineFilter:", lineFilter);
        setLoading(false);
        return;
    }

    try {
      let mul1Response, mul2Response;

      if (lineFilter === line.W68_INTERMEDIATE_ASSEMBLY) {
        mul1Response = await axios.get(
          `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${mul_1_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT' &$orderby=Time_Stamp desc&$top=1`
        );
      } else if (lineFilter === line.INTERMEDIATE_LINE) {
        mul1Response = await axios.get(
          `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${mul_1_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT' &$orderby=Time_Stamp desc&$top=1`
        );

        if (!mul1Response.data?.objects || mul1Response.data.objects.length === 0) {
          mul2Response = await axios.get(
            `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${mul_2_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT' &$orderby=Time_Stamp desc&$top=1`
          );
          mul1Response = mul2Response;
        }

        const mulpart_filter = part.INTERMEDIATE_LINE;
        try {
          const response = await axios.get(
            `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${mulpart_filter}?$filter=part_id eq '${partId}'`
          );
          if (response.data?.objects?.length > 0) {
            const firstObject = response.data.objects[0];
            setSub_part_one(firstObject.sub_part_one || "N/A");
            setSub_part_two(firstObject.sub_part_two || "N/A");
            setAssbly_No(firstObject.part_id || "N/A");
          }
        } catch (error) {
          console.error("Error fetching sub-part data:", error);
        }
      } else {
        [mul1Response, mul2Response] = await Promise.all([
          axios.get(
            `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${mul_1_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT' &$orderby=Time_Stamp desc&$top=1`
          ),
          mul_2_api
            ? axios.get(
                `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${mul_2_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT' &$orderby=Time_Stamp desc&$top=1`
              )
            : Promise.resolve({ data: null }),
        ]);
      }

      setSelectedItem({ partId: partId, mul_1: mul1Response?.data, mul_2: mul2Response?.data });

      if (lineFilter === line.W68_INTERMEDIATE_ASSEMBLY) {
        setActiveTab("OD_GRT");
      } else {
        setActiveTab("OD");
      }

      setTabData({
        OD: mul1Response?.data,
        PCD: mul2Response?.data,
        OD_GRT: mul1Response?.data,
        INOUT: showTimeline,
      });
    } catch (error) {
      console.error("Error fetching part data:", error);
      if (error.response?.status !== 404) {
        setError("Failed to fetch part measurement data");
      }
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
      return { ...step, status: inTime ? "Accepted" : "Rejected", inTime, outTime };
    });
  };

  const processtimelineStepsIntermediate = (steps) => processtimelineSteps(steps);
  const processtimelineStepsAssembly = (steps) => processtimelineSteps(steps, excludeOutTimeSteps);
  const processtimelineStepsInputPinion = (steps) => processtimelineSteps(steps, excludeOutTimeSteps);
  const processtimelineStepsOutputPinion = (steps) => processtimelineSteps(steps, excludeOutTimeSteps);

  const timelineValuesOutput = processtimelineStepsOutputPinion(timelineStepsOutputPinion).map((step) => {
    const markingType = ["Spline Rolling", "Hobbing", "Multigauge 1", "Heat Treatment", "Shot Blasting", "Shot Peening"].includes(step.stepName) ? "DPM Mark" : "Laser QR Mark";
    return { ...step, markingType, markingValue: step.inTime ? (markingType === "DPM Mark" ? selectedItem?.mulpart?.Shaft_DPM : selectedItem?.mulpart?.ShaftID) : null };
  });

  const timelineValuesInter = processtimelineStepsIntermediate(timelineStepsIntermediate).map((step) => {
    const markingType = ["Hobbing", "Hobbing Multigauge", "Broaching Operation", "Heat Treatment", "Shot Blasting"].includes(step.stepName) ? "DPM Mark" : "Laser QR Mark";
    return { ...step, markingType, markingValue: step.inTime ? (markingType === "DPM Mark" ? selectedItem?.mulpart?.Gear_DPM : selectedItem?.mulpart?.GearID) : null };
  });

  const timelineValuesAss = processtimelineStepsAssembly(timelineStepsAssembly).map((step, index) => ({
    ...step,
    markingValue: index === 0 ? null : step.inTime ? selectedItem?.mulpart?.part_nbr : null,
    shaft_las: index === 0 ? selectedItem?.mulpart?.ShaftID : null,
    gear_las: index === 0 ? selectedItem?.mulpart?.GearID : null,
  }));

  const timelineValuesInputPinion = processtimelineStepsInputPinion(timelineStepsInputPinion);

  const filteredParts = filterpartdata
    .filter((item) => item.part_id && item.part_id.toLowerCase().includes((partSearchTerm || "").toLowerCase()))
    .filter((item, index, self) => index === self.findIndex((t) => t.part_id === item.part_id));

  const staticValuesMapping = {
    [line.IM_LINE]: {
      OD: [
        { dimensionName: "OD1 39.0 AT L1", utl: "39.0500", ltl: "38.9500" },
        { dimensionName: "OD1 39.0 OVAL AT L1", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "OD1 39.0 AT L2", utl: "39.0500", ltl: "38.9500" },
        { dimensionName: "OD1 39.0 R/O", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "OD1 39.0 TAPER", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "OD1 39.0 CYLIND", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "OD2 45.0 AT L1", utl: "45.0900", ltl: "45.0700" },
        { dimensionName: "OD2 45.0 R/O AT L1", utl: "0.0300", ltl: "0.0000" },
        { dimensionName: "OD2 45.0 AT L2", utl: "45.0900", ltl: "45.0700" },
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
      ],
      PCD: [
        { dimensionName: "PCD R/O", utl: "0.1000", ltl: "0.0000" },
        { dimensionName: "DIP 22.788", utl: "-22.8070", ltl: "-22.8260" },
      ],
    },
    [line.PM_LINE]: {
      OD: [
        { dimensionName: "OD1 39.0 AT L1", utl: "39.0500", ltl: "38.9500" },
        { dimensionName: "OD1 39.0 OVAL AT L1", utl: "0.0200", ltl: "0.0000" },
        { dimensionName: "OD1 39.0 AT L2", utl: "39.0500", ltl: "38.9500" },
        { dimensionName: "OD1 39.0 R/O", utl: "0.0200", ltl: "0.0000" },
        { dimensionName: "OD1 39.0 TAPER", utl: "0.0200", ltl: "0.0000" },
        { dimensionName: "OD1 39.0 CYLIND", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "OD2 45.0 AT L1", utl: "45.0900", ltl: "45.0700" },
        { dimensionName: "OD2 45.0 R/O AT L1", utl: "0.0300", ltl: "0.0000" },
        { dimensionName: "OD2 45.0 AT L2", utl: "45.0900", ltl: "45.0700" },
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
        { dimensionName: "ID1 28.5 OVAL", utl: "0.0200", ltl: "0.0000" },
        { dimensionName: "ID1 28.5 R/O", utl: "0.0200", ltl: "0.0000" },
        { dimensionName: "ID2 28.4 AT L1", utl: "28.4520", ltl: "28.4000" },
        { dimensionName: "ID2 28.4 AT L2", utl: "28.4520", ltl: "28.4000" },
        { dimensionName: "DIST 218.0", utl: "218.1800", ltl: "218.0200" },
        { dimensionName: "DIST1 59.0", utl: "59.3000", ltl: "58.7000" },
        { dimensionName: "R/O OF FACE P27", utl: "0.200", ltl: "0.0000" },
      ],
      PCD: [
        { dimensionName: "PCD R/O", utl: "0.1000", ltl: "0.0000" },
        { dimensionName: "DIP 22.788", utl: "-22.8070", ltl: "-22.8260" },
      ],
    },
    [line.INTERMEDIATE_LINE]: {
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
    [line.INPUT_PINION_LINE]: {
      OD: [
        { dimensionName: "ID1 29.250 MM", utl: "29.2600", ltl: "29.2400" },
        { dimensionName: "ID1 R/O", utl: "0.0300", ltl: "0.0000" },
        { dimensionName: "SC04 OD1 L1 40.021", utl: "40.0270", ltl: "40.0190" },
        { dimensionName: "SC04 OD1 L2 40.021", utl: "40.0270", ltl: "40.0190" },
        { dimensionName: "OD1 R/O", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "OD1 CYLIDRICITY", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "OD2 47.5 MM", utl: "47.6000", ltl: "47.4000" },
        { dimensionName: "OD3 41.8 MM", utl: "42.0000", ltl: "41.6000" },
        { dimensionName: "OD4 47.5 MM", utl: "47.6000", ltl: "47.4000" },
        { dimensionName: "SC07 OD5 L1 40.0 MM", utl: "40.0350", ltl: "40.0270" },
        { dimensionName: "SC07 OD5 L2 40.0 MM", utl: "40.0350", ltl: "40.0270" },
        { dimensionName: "OD5 R/O", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "SC05 OD6 28.475 MM", utl: "28.4800", ltl: "28.4700" },
        { dimensionName: "SC06 OD6 R/O OF 28.475", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "OD7 23.0 MM", utl: "23.4200", ltl: "23.2200" },
        { dimensionName: "ID2 R/O", utl: "0.1000", ltl: "0.0000" },
        { dimensionName: "DIST1 31.0 MM", utl: "31.2000", ltl: "30.8000" },
        { dimensionName: "DIST2 18.5 MM", utl: "18.7000", ltl: "18.3000" },
        { dimensionName: "DIST3 59.5 MM", utl: "59.7000", ltl: "59.3000" },
        { dimensionName: "SC13 DIST4 105.5 MM", utl: "105.5300", ltl: "105.4700" },
        { dimensionName: "DIST5 123.5 MM", utl: "123.6500", ltl: "123.3500" },
        { dimensionName: "R/O FACE D P27", utl: "0.0300", ltl: "0.0000" },
        { dimensionName: "R/O FACE E P28", utl: "0.0300", ltl: "0.0000" },
        { dimensionName: "R/O TAPER FC P29", utl: "0.1000", ltl: "0.0000" },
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
    [line.W68_INTERMEDIATE_ASSEMBLY]: {
      OD_GRT: [
        { dimensionName: "OD1 L1", utl: "40.5360", ltl: "40.5250" },
        { dimensionName: "OD1 L2", utl: "40.5360", ltl: "40.5250" },
        { dimensionName: "OD1 CYLINDRICITY", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "OD2 L1", utl: "40.5320", ltl: "40.5210" },
        { dimensionName: "OD2 L2", utl: "40.5320", ltl: "40.5210" },
        { dimensionName: "OD2 R/O L1", utl: "0.010", ltl: "0.0000" },
        { dimensionName: "OD2 R/O L2", utl: "0.010", ltl: "0.0000" },
        { dimensionName: "LENGTH", utl: "80.5300", ltl: "80.4700" },
        { dimensionName: "TCE 98T", utl: "0.0340", ltl: "0.0000" },
        { dimensionName: "TTCE 98T", utl: "0.0065", ltl: "0.0000" },
        { dimensionName: "CAL FR 98T", utl: "0.0200", ltl: "0.0000" },
        { dimensionName: "CAL OBD 128.4", utl: "138.4730", ltl: "138.4040" },
        { dimensionName: "TCE 33T", utl: "0.0310", ltl: "0.0000" },
        { dimensionName: "TTCE 33T", utl: "0.0095", ltl: "0.0000" },
        { dimensionName: "CAL FR 33T", utl: "0.0150", ltl: "0.0000" },
        { dimensionName: "CAL OBD 63.1", utl: "63.1610", ltl: "63.1120" },
      ],
    },
    [line.W68_INPUT_PINION]: {
      OD: [
        { dimensionName: "ID1 14.00", utl: "14.2000", ltl: "13.8000" },
        { dimensionName: "ID1 R/O", utl: "0.3000", ltl: "0.0000" },
        { dimensionName: "OD1 AT L1", utl: "30.0340", ltl: "30.0230" },
        { dimensionName: "OD1 AT L2", utl: "30.0340", ltl: "30.0230" },
        { dimensionName: "OD1 CYLINDRICITY", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "OD2 37.5", utl: "37.6000", ltl: "37.4000" },
        { dimensionName: "OD3 AT L1", utl: "30.0250", ltl: "30.0160" },
        { dimensionName: "OD3 AT L2", utl: "30.2500", ltl: "30.0160" },
        { dimensionName: "OD3 R/O", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "OD4 23", utl: "23.0550", ltl: "23.0450" },
        { dimensionName: "OD4 R/O", utl: "0.0100", ltl: "0.0000" },
        { dimensionName: "OD5 18", utl: "19.1000", ltl: "18.9000" },
        { dimensionName: "DIST 18", utl: "18.2000", ltl: "17.8000" },
        { dimensionName: "DIST 65", utl: "65.8300", ltl: "65.7700" },
        { dimensionName: "DIST 81", utl: "81.8500", ltl: "81.7500" },
        { dimensionName: "R/O OF FACE (P31)", utl: "0.0300", ltl: "0.0000" },
        { dimensionName: "R/O OF FACE (P32)", utl: "0.0300", ltl: "0.0000" },
      ],
      PCD: [
        { dimensionName: "TCE", utl: "0.0160", ltl: "0.0000" },
        { dimensionName: "TTCE", utl: "0.0060", ltl: "0.0000" },
        { dimensionName: "FR", utl: "0.0150", ltl: "0.0000" },
        { dimensionName: "Calculated DOP 47", utl: "47.8380", ltl: "47.7910" },
        { dimensionName: "PCD", utl: "0.0500", ltl: "0.0000" },
        { dimensionName: "Calculated DOP 24", utl: "24.0380", ltl: "23.9750" },
        { dimensionName: "OD 32.00 MM", utl: "32.3000", ltl: "31.7000" },
      ],
    },
  };

  const convertToCSV = (data, headers) => {
    if (!data || data.length === 0) return null;
    const csvHeaders = headers.join(",") + "\n";
    const csvRows = data.map((row) => headers.map((header) => row[header] || "").join(",")).join("\n");
    return csvHeaders + csvRows;
  };

  const handleExport = async () => {
    try {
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
        case line.IM_LINE:
        case line.PM_LINE:
          exportPartfilter = part.IM_LINE;
          break;
        case line.INPUT_PINION_LINE:
          exportPartfilter = part.INPUT_PINION_LINE;
          break;
        case line.INTERMEDIATE_LINE:
          exportPartfilter = part.INTERMEDIATE_LINE;
          break;
        case line.W68_INTERMEDIATE_ASSEMBLY:
        case line.W68_INPUT_PINION:
          exportPartfilter = part.W68_INTERMEDIATE_ASSEMBLY;
          break;
        default:
          console.error("Invalid lineFilter value:", lineFilter);
          setError("Invalid lineFilter value");
          return;
      }

      const response1 = await axios.get(
        `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${lineFilter}${query_returncsv}`
      );
      const response2 = await axios.get(
        `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${exportPartfilter}?$filter=box_id eq '${validBoxId}'`
      );

      const partsData = response2.data.objects || [];

      if (partsData.length === 0) {
        console.warn("No parts found for the selected box.");
        setError("No parts found for the selected box.");
        return;
      }

      const allCsvData = await Promise.all(
        partsData.map(async (part) => {
          const partId = part?.part_id;
          if (!partId) return null;

          let mul_1_api, mul_2_api;
          switch (lineFilter) {
            case line.IM_LINE:
              mul_1_api = "kln_mul_im_od";
              mul_2_api = "kln_mul_im_pcd";
              break;
            case line.PM_LINE:
              mul_1_api = "kln_mul_pm_od";
              mul_2_api = "kln_mul_pm_pcd";
              break;
            case line.INPUT_PINION_LINE:
              mul_1_api = "kln_mul_input_od";
              mul_2_api = "kln_mul_input_pcd";
              break;
            case line.INTERMEDIATE_LINE:
              mul_1_api = "kln_mul_intermediate_od_grt_1";
              mul_2_api = "kln_mul_intermediate_od_grt_2";
              break;
            case line.W68_INTERMEDIATE_ASSEMBLY:
              mul_1_api = "w68_25m4540100_od_grt_assly";
              mul_2_api = null;
              break;
            case line.W68_INPUT_PINION:
              mul_1_api = "w68_25m4550100_od_input";
              mul_2_api = "w68_25m4560100_pcd_input";
              break;
            default:
              return null;
          }

          let mul1Response, mul2Response;

          if (lineFilter === line.INTERMEDIATE_LINE) {
            mul1Response = await axios.get(
              `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${mul_1_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT' &$orderby=Time_Stamp desc&$top=1`
            );
            if (!mul1Response.data.objects || mul1Response.data.objects.length === 0) {
              mul2Response = await axios.get(
                `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${mul_2_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT' &$orderby=Time_Stamp desc&$top=1`
              );
              mul1Response = mul2Response;
            }
          } else {
            [mul1Response, mul2Response] = await Promise.all([
              axios.get(
                `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${mul_1_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT' &$orderby=Time_Stamp desc&$top=1`
              ),
              mul_2_api
                ? axios.get(
                    `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${mul_2_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT' &$orderby=Time_Stamp desc&$top=1`
                  )
                : Promise.resolve({ data: null }),
            ]);
          }

          const baseData = {
            box_id: validBoxId,
            rev_no: response1.data.objects[0]?.rev1_no,
            lp_no: response1.data.objects[0]?.lp_no || "NA",
            shipment_no: response1.data.objects[0]?.shipment_no || "NA",
            box_operator_name: response1.data.objects[0]?.operator_name,
            part_id: partId,
          };

          if (lineFilter === line.W68_INTERMEDIATE_ASSEMBLY) {
            const odData = mul1Response.data?.objects[0] || {};
            return {
              ...baseData,
              od_time_stamp: odData.time_stamp || "N/A",
              od_result_id: odData.result_id || "N/A",
              d1: odData.d1, d2: odData.d2, d3: odData.d3, d4: odData.d4,
              d5: odData.d5, d6: odData.d6, d7: odData.d7, d8: odData.d8,
              d9: odData.d9, d10: odData.d10, d11: odData.d11, d12: odData.d12,
              d13: odData.d13, d14: odData.d14, d15: odData.d15, d16: odData.d16,
            };
          } else {
            const odData = mul1Response.data?.objects[0] || {};
            const pcdData = mul2Response?.data?.objects[0] || {};
            return {
              ...baseData,
              od_time_stamp: odData.time_stamp || "N/A",
              od_result_id: odData.result_id || "N/A",
              d1: odData.d1, d2: odData.d2, d3: odData.d3, d4: odData.d4,
              d5: odData.d5, d6: odData.d6, d7: odData.d7, d8: odData.d8,
              d9: odData.d9, d10: odData.d10, d11: odData.d11, d12: odData.d12,
              d13: odData.d13, d14: odData.d14, d15: odData.d15, d16: odData.d16,
              d17: odData.d17, d18: odData.d18, d19: odData.d19, d20: odData.d20,
              d21: odData.d21, d22: odData.d22, d23: odData.d23, d24: odData.d24,
              d25: odData.d25, d26: odData.d26, d27: odData.d27, d28: odData.d28,
              d29: odData.d29,
              pcd_time_stamp: pcdData.time_stamp || "N/A",
              pcd_result_id: pcdData.result_id || "N/A",
              pcd_d1: pcdData.d1, pcd_d2: pcdData.d2, pcd_d3: pcdData.d3,
              pcd_d4: pcdData.d4, pcd_d5: pcdData.d5, pcd_d6: pcdData.d6, pcd_d7: pcdData.d7,
            };
          }
        })
      );

      const filteredCsvData = allCsvData.filter(Boolean);
      let requiredColumns;

      if (lineFilter === line.W68_INTERMEDIATE_ASSEMBLY) {
        requiredColumns = [
          "box_id", "rev_no", "lp_no", "shipment_no", "box_operator_name",
          "part_id", "part_date_time", "od_result_id", "od_time_stamp",
          "d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8",
          "d9", "d10", "d11", "d12", "d13", "d14", "d15", "d16",
        ];
      } else {
        requiredColumns = [
          "box_id", "rev_no", "lp_no", "shipment_no", "box_operator_name",
          "part_id", "part_date_time", "od_result_id", "od_time_stamp",
          "d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8", "d9", "d10",
          "d11", "d12", "d13", "d14", "d15", "d16", "d17", "d18", "d19",
          "d20", "d21", "d22", "d23", "d24", "d25", "d26", "d27", "d28", "d29",
          "pcd_result_id", "pcd_time_stamp",
          "pcd_d1", "pcd_d2", "pcd_d3", "pcd_d4", "pcd_d5", "pcd_d6", "pcd_d7",
        ];
      }

      const csvData = convertToCSV(filteredCsvData, requiredColumns);
      if (!csvData) {
        console.error("Error converting data to CSV.");
        setError("Error converting data to CSV.");
        return;
      }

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

  const applyFilters = useCallback(() => {
    let filtered = data;
    if (searchTerm && searchType !== SearchType.DEFAULT) {
      const searchValue = searchTerm.toLowerCase();
      filtered = filtered.filter((item) => {
        switch (searchType) {
          case SearchType.BOX_ID:
            return item.box_id?.toLowerCase().includes(searchValue);
          case SearchType.LP_NO:
            return item.lp_no?.toLowerCase().includes(searchValue);
          case SearchType.SHIPMENT_NO:
            return item.shipment_no?.toLowerCase().includes(searchValue);
          case SearchType.PART_ID:
            return item.part_id?.toLowerCase().includes(searchValue);
          default:
            return true;
        }
      });
    }
    if (lineFilter) {
      filtered = filtered.filter((item) => item._table === lineFilter);
    }
    if (shipmentStatus) {
      filtered = filtered.filter((item) => item.shipment_status === shipmentStatus);
    }
    if (startDate || endDate) {
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;
      filtered = filtered.filter((item) => {
        if (!item.date_time) return false;
        const itemDate = new Date(item.date_time);
        return (!start || itemDate >= start) && (!end || itemDate <= end);
      });
    }
    if (searchTerm) {
      filtered = filtered.filter((item) =>
        item.box_id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    setFilteredData(filtered);
  }, [data, lineFilter, shipmentStatus, startDate, endDate, searchTerm, searchType]);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <>
      <div className="Heading">
        <h1>Part Id Search Dashboard</h1>
      </div>

      <div className="filter-section">
        <label>Line Filter: </label>
        <select
          value={lineFilter}
          onChange={(e) => setLineFilter(e.target.value)}
        >
          <option value="" disabled>Select a line</option>
          <option value={line.IM_LINE}>IM Line</option>
          <option value={line.PM_LINE}>PM Line</option>
          <option value={line.INTERMEDIATE_LINE}>Intermediate Line</option>
          <option value={line.INPUT_PINION_LINE}>Input Pinion</option>
          <option value={line.W68_INTERMEDIATE_ASSEMBLY}>W68 Intermediate Assembly</option>
          <option value={line.W68_INPUT_PINION}>W68 Input Pinion</option>
        </select>

        <label>Box Status: </label>
        <select
          value={shipmentStatus}
          onChange={(e) => setShipmentStatus(e.target.value)}
        >
          <option value="" disabled>Select a Box</option>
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
            <select
              value={searchType}
              onChange={handleSearchTypeChange}
              className="search-type-dropdown"
            >
              <option value={SearchType.DEFAULT} disabled>
                Select Search Type
              </option>
              {Object.entries(SearchType).map(([key, value]) => {
                if (key !== "DEFAULT") {
                  return (
                    <option key={value} value={value}>
                      {key.replace(/_/g, " ")}
                    </option>
                  );
                }
                return null;
              })}
            </select>

            <div className="search-container">
              <div className="search-box flex-grow relative">
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder={
                    searchType === SearchType.DEFAULT
                      ? "Search"
                      : `Search by ${searchType.replace("_", " ").toUpperCase()}`
                  }
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter" && searchType !== SearchType.DEFAULT) {
                      performSearch();
                    }
                  }}
                  className={`search-input w-full ${searchType === SearchType.DEFAULT ? "bg-gray-100 cursor-not-allowed" : ""}`}
                  disabled={searchType === SearchType.DEFAULT}
                />
                <FaSearch
                  className={`search-icon ${searchType === SearchType.DEFAULT ? "cursor-not-allowed text-gray-400" : "cursor-pointer"}`}
                  onClick={() => {
                    if (searchType !== SearchType.DEFAULT) {
                      performSearch();
                    }
                  }}
                />
              </div>
            </div>
          </div>

          <ul className="serial-list">
            {filteredBoxData.map((item, index) => (
              <li
                key={index}
                onClick={() => handleBoxidClick(item.box_id)}
                className={selectedBoxId === item.box_id ? "active" : ""}
              >
                <span className="box-id">{item.box_id}</span>
                <div className="box-details">
                  <FaBox className="icon-box" />
                  <span>{new Date(item.date_time).toLocaleString()}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {selectedBoxId && (
          <div className="right-panel">
            <div>
              <div className="flexspacebetween">
                <h2>Box Details</h2>
                <input
                  type="text"
                  placeholder="Search by Part ID"
                  value={partSearchTerm}
                  onChange={(e) => setPartSearchTerm(e.target.value)}
                  className="search-bar-input"
                />
              </div>

              <div className="flexspacebetween">
                <p>
                  Content Label ID:{" "}
                  {selectedBoxId && <strong>{selectedBoxId}</strong>}
                </p>
                <p>
                  LP Number:{" "}
                  <strong>{filteredBoxData[0]?.lp_no || "N/A"}</strong>
                </p>
              </div>

              <div className="flexspacebetween">
                <p>
                  Date:{" "}
                  <strong>
                    {filteredBoxData[0]?.date_time
                      ? new Date(filteredBoxData[0].date_time).toLocaleString()
                      : "N/A"}
                  </strong>
                </p>
                <p>
                  Shipment No.:{" "}
                  <strong>{filteredBoxData[0]?.shipment_no || "N/A"}</strong>
                </p>
              </div>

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

            <div className="parts-cards">
              {filteredParts.map((item, index) => {
                const partDate = item.time_stamp || item.date_time;
                return (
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
                      <span className="date-time">
                        {partDate ? new Date(partDate).toLocaleString() : "N/A"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {loading ? (
          <div className="spinner-overlay">
            <div className="spinner-container">
              <div className="spinner"></div>
            </div>
          </div>
        ) : (
          isModalOpen && (
            <>
              <div className="modal-overlay"></div>
              <div className="modal-container">
                <div>
                  <button
                    className="modal-close-button"
                    onClick={() => setIsModalOpen(false)}
                  >
                    &times;
                  </button>
                </div>
                <div className="modal-header"></div>
                <div className="id">
                  {lineFilter === line.INTERMEDIATE_LINE && (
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
                    Content Label ID: <strong>{selectedBoxId}</strong>
                  </div>
                  <div className="left-element">
                    {lineFilter === line.INTERMEDIATE_LINE ? (
                      <>
                        Assbly. No: <strong>{assbly_No || "N/A"}</strong>
                      </>
                    ) : (
                      <>
                        Part Id: <strong>{selectedItem?.partId || "N/A"}</strong>
                      </>
                    )}
                  </div>
                </div>

                <div className="id">
                  {lineFilter === line.INTERMEDIATE_LINE && (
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
                    Shipment No.: <strong>{filteredBoxData[0]?.shipment_no || "N/A"}</strong>
                  </div>
                  <div className="right-element">
                    LP No.: <strong>{filteredBoxData[0]?.lp_no || "N/A"}</strong>
                  </div>
                </div>

                <div className="tabs-container center-element">
                  {tabs.map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`tab-button ${activeTab === tab ? "active" : ""}`}
                    >
                      {tabNameMap[lineFilter]?.[tab] || tab}
                    </button>
                  ))}
                </div>

                <div>
                  {activeTab && (
                    <div>
                      {tabData[activeTab]?.objects?.length > 0 ? (
                        <div className="table-container">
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
                                const dimensionFields = getDimensionFields(lineFilter, activeTab);
                                const staticValues = staticValuesMapping[lineFilter]?.[activeTab] || [];
                                const measurementData = tabData[activeTab]?.objects[0] || {};

                                return dimensionFields.map((field, index) => {
                                  const staticValue = staticValues[index] || {};
                                  const actual = measurementData[field] !== undefined
                                    ? measurementData[field]
                                    : "N/A";
                                  const utl = staticValue.utl !== undefined && staticValue.utl !== null
                                    ? staticValue.utl
                                    : "N/A";
                                  const ltl = staticValue.ltl !== undefined && staticValue.ltl !== null
                                    ? staticValue.ltl
                                    : "N/A";

                                  let backgroundColor = "transparent";
                                  if (actual !== "N/A" && utl !== "N/A" && ltl !== "N/A") {
                                    const actualValue = parseFloat(actual);
                                    const ltlValue = parseFloat(ltl);
                                    const utlValue = parseFloat(utl);
                                    if (!isNaN(actualValue) && !isNaN(ltlValue) && !isNaN(utlValue)) {
                                      backgroundColor = actualValue >= ltlValue && actualValue <= utlValue
                                        ? "#0080005e"
                                        : "#ff00005e";
                                    }
                                  }

                                  return (
                                    <tr key={field}>
                                      <td>{staticValue.dimensionName || field.toUpperCase() || "N/A"}</td>
                                      <td>{measurementData.time_stamp || "N/A"}</td>
                                      <td>{utl}</td>
                                      <td>{ltl}</td>
                                      <td style={{ backgroundColor, fontWeight: 'bold' }}>
                                        {actual !== "N/A" ? Number(actual).toFixed(4) : "N/A"}
                                      </td>
                                    </tr>
                                  );
                                });
                              })()}
                            </tbody>
                          </table>
                        </div>
                      ) : activeTab === "Process Traceability" ? (
                        <React.Fragment>
                          <CssBaseline />
                          <Container className="timeline-container" maxWidth="xl">
                            {lineFilter === line.INPUT_PINION_LINE ? (
                              <div className="legacy-timeline-container">
                                <label className="labell">
                                  <u>Input Pinion</u>
                                  <div className="timeline-absolute-container" style={{ position: "relative", width: "100%", minHeight: "120vh" }}>
                                    <Timeline align="alternate" className="timeline-fixed">
                                      {timelineValuesInputPinion.map((item, index) => {
                                        const itemsPerRow = 4;
                                        const row = Math.floor(index / itemsPerRow);
                                        const col = index % itemsPerRow;
                                        const isEvenRow = row % 2 === 0;
                                        const spacingX = 30;
                                        const spacingY = 18;
                                        const horizontalPosition = isEvenRow ? col * spacingX : (itemsPerRow - 1 - col) * spacingX;
                                        let verticalPosition = row * spacingY;
                                        if (index >= 4 && index <= 7) verticalPosition += 10;
                                        else if (index >= 8 && index <= 11) verticalPosition += 20;
                                        else if (index >= 12 && index <= 15) verticalPosition += 30;
                                        else if (index >= 16 && index <= 19) verticalPosition += 40;

                                        return (
                                          <TimelineItem
                                            className="timeline-elements"
                                            key={index}
                                            onClick={() => {
                                              if (item.stepName === "Final Multigauge OD") setActiveTab("OD");
                                              else if (item.stepName === "Final Multigauge PCD") setActiveTab("PCD");
                                            }}
                                            style={{ position: "absolute", left: `${horizontalPosition}vh`, top: `${verticalPosition}vh` }}
                                          >
                                            <TimelineSeparator>
                                              <TimelineDot className="timeline-dot" color={item.status === "Accepted" ? "success" : "warning"} />
                                              {index % itemsPerRow !== itemsPerRow + 1 && (
                                                <TimelineConnector className="timeline-connector" style={{ backgroundColor: "#bbb", width: "12vh", height: "0.3vh", position: "absolute", left: "-7vh", top: "14vh" }} />
                                              )}
                                              {(index === 3 || index === 7 || index === 11 || index === 15) && (
                                                <TimelineConnector className="timeline-connector" style={{ backgroundColor: "#bbb", width: "0.3vh", height: "28vh", position: "absolute", left: index === 3 || index === 11 ? "16vh" : "-7vh", top: index === 3 || index === 11 ? "15vh" : "14vh" }} />
                                              )}
                                            </TimelineSeparator>
                                            <TimelineContent className="timeline-content">
                                              <Paper className="paper1" elevation={3}>
                                                <b><h3><u>{item.stepName}</u></h3></b>
                                                {item.inTime && <p>In Time: {item.inTime}</p>}
                                                {item.outTime && <p>Out Time: {item.outTime}</p>}
                                                {item.status && <p style={{ color: item.status === "Accepted" ? "green" : "orange" }}>Status: {item.status}</p>}
                                              </Paper>
                                            </TimelineContent>
                                          </TimelineItem>
                                        );
                                      })}
                                    </Timeline>
                                  </div>
                                </label>
                              </div>
                            ) : lineFilter === line.INTERMEDIATE_LINE ? (
                              <div className="timeline-container">
                                <div>
                                  <label className="labell">
                                    <h1><u>W68 Output Pinion Shaft</u></h1>
                                    <div className="timeline-absolute-container" style={{ position: "relative", width: "100%", minHeight: "100vh" }}>
                                      <Timeline align="alternate" className="timeline-fixed">
                                        {timelineValuesOutput.map((item, index) => {
                                          const itemsPerRow = 4;
                                          const row = Math.floor(index / itemsPerRow);
                                          const col = index % itemsPerRow;
                                          const isEvenRow = row % 2 === 0;
                                          const spacingX = 30;
                                          const spacingY = 28;
                                          const horizontalPosition = isEvenRow ? col * spacingX : (itemsPerRow - 1 - col) * spacingX;
                                          const verticalPosition = row * spacingY;

                                          return (
                                            <TimelineItem className="timeline-elements" key={index}>
                                              <TimelineSeparator>
                                                <TimelineDot className="timeline-dot" color={item.status === "Accepted" ? "success" : "warning"} />
                                                {index % itemsPerRow !== itemsPerRow + 1 && (
                                                  <TimelineConnector className="timeline-connector" style={{ backgroundColor: "#bbb", width: "12vh", height: "0.3vh", position: "absolute", left: "-7vh", top: "14vh" }} />
                                                )}
                                                {(index === 3 || index === 7) && (
                                                  <TimelineConnector className="timeline-connector" style={{ backgroundColor: "#bbb", width: "0.3vh", height: index === 3 ? "30vh" : "32vh", position: "absolute", left: index === 3 ? "16vh" : "-2vh", top: index === 3 ? "15vh" : "14vh" }} />
                                                )}
                                              </TimelineSeparator>
                                              <TimelineContent className="timeline-content">
                                                <Paper className="paper1" elevation={3}>
                                                  <b><h3><u>{item.stepName}</u></h3></b>
                                                  {item.inTime && <p>In Time: {item.inTime}</p>}
                                                  {item.outTime && <p>Out Time: {item.outTime}</p>}
                                                  {item.status && <p style={{ color: item.status === "Accepted" ? "green" : "orange" }}>Status: {item.status}</p>}
                                                </Paper>
                                              </TimelineContent>
                                            </TimelineItem>
                                          );
                                        })}
                                      </Timeline>
                                    </div>
                                  </label>
                                </div>
                                <div style={{ marginTop: "24vh" }}>
                                  <label className="labell">
                                    <h1><u>W68 Intermediate Gear</u></h1>
                                    <div className="timeline-absolute-container" style={{ position: "relative", width: "100%", minHeight: "80vh" }}>
                                      <Timeline align="alternate" className="timeline-fixed">
                                        {timelineValuesInter.map((item, index) => {
                                          const itemsPerRow = 4;
                                          const row = Math.floor(index / itemsPerRow);
                                          const col = index % itemsPerRow;
                                          const isEvenRow = row % 2 === 0;
                                          const spacingX = 30;
                                          const spacingY = 24;
                                          const horizontalPosition = isEvenRow ? col * spacingX : (itemsPerRow - 1 - col) * spacingX;
                                          let verticalPosition = row * spacingY;
                                          if (index >= 4 && index <= 6) verticalPosition += 4;

                                          return (
                                            <TimelineItem className="timeline-elements" key={index} style={{ position: "absolute", left: `${horizontalPosition}vh`, top: `${verticalPosition}vh` }}>
                                              <TimelineSeparator>
                                                <TimelineDot className="timeline-dot" color={item.status === "Accepted" ? "success" : "warning"} />
                                                {index % itemsPerRow !== itemsPerRow && index !== timelineValuesInter.length - 1 && (
                                                  <TimelineConnector className="timeline-connector" style={{ backgroundColor: "#bbb", width: "8vh", height: "0.3vh", position: "absolute", left: "-3vh", top: "16vh" }} />
                                                )}
                                                {index === 3 && (
                                                  <TimelineConnector className="timeline-connector" style={{ backgroundColor: "#bbb", width: "0.3vh", height: "28vh", position: "absolute", top: "16vh" }} />
                                                )}
                                              </TimelineSeparator>
                                              <TimelineContent className="timeline-content">
                                                <Paper className="paper1" elevation={3}>
                                                  <b><h3><u>{item.stepName}</u></h3></b>
                                                  {item.inTime && <p>In Time: {item.inTime}</p>}
                                                  {item.outTime && <p>Out Time: {item.outTime}</p>}
                                                  {item.status && <p style={{ color: item.status === "Accepted" ? "green" : "orange" }}>Status: {item.status}</p>}
                                                </Paper>
                                              </TimelineContent>
                                            </TimelineItem>
                                          );
                                        })}
                                      </Timeline>
                                    </div>
                                  </label>
                                </div>
                                <div>
                                  <label className="labell">
                                    <h1><u>Assembly Gear</u></h1>
                                    <div className="timeline-absolute-container" style={{ position: "relative", width: "100%", minHeight: "100vh" }}>
                                      <Timeline align="alternate" className="timeline-fixed">
                                        {timelineValuesAss.map((item, index) => {
                                          const itemsPerRow = 4;
                                          const row = Math.floor(index / itemsPerRow);
                                          const col = index % itemsPerRow;
                                          const isEvenRow = row % 2 === 0;
                                          const spacingX = 30;
                                          const spacingY = 24;
                                          const horizontalPosition = isEvenRow ? col * spacingX : (itemsPerRow - 1 - col) * spacingX;
                                          let verticalPosition = row * spacingY;
                                          if (index >= 4 && index <= 7) verticalPosition += 4;
                                          else if (index >= 8 && index <= 10) verticalPosition += 8;

                                          return (
                                            <TimelineItem className="timeline-elements" key={index} onClick={() => { if (item.stepName === "Final Multigauge Assembly") setActiveTab("OD"); }} style={{ position: "absolute", left: `${horizontalPosition}vh`, top: `${verticalPosition}vh` }}>
                                              <TimelineSeparator>
                                                <TimelineDot className="timeline-dot" color={item.status === "Accepted" ? "success" : "warning"} />
                                                {index % itemsPerRow !== itemsPerRow + 1 && (
                                                  <TimelineConnector className="timeline-connector" style={{ backgroundColor: "#bbb", width: "12vh", height: "0.3vh", position: "absolute", left: "-7vh", top: "14vh" }} />
                                                )}
                                                {(index === 3 || index === 7) && (
                                                  <TimelineConnector className="timeline-connector" style={{ backgroundColor: "#bbb", width: "0.3vh", height: index === 3 ? "30vh" : "32vh", position: "absolute", left: index === 3 ? "16vh" : "-2vh", top: index === 3 ? "15vh" : "14vh" }} />
                                                )}
                                              </TimelineSeparator>
                                              <TimelineContent className="timeline-content">
                                                <Paper className="paper1" elevation={3}>
                                                  <b><h3><u>{item.stepName}</u></h3></b>
                                                  {item.inTime && <p>In Time: {item.inTime}</p>}
                                                  {item.outTime && <p>Out Time: {item.outTime}</p>}
                                                  {item.status && <p style={{ color: item.status === "Accepted" ? "green" : "orange" }}>Status: {item.status}</p>}
                                                </Paper>
                                              </TimelineContent>
                                            </TimelineItem>
                                          );
                                        })}
                                      </Timeline>
                                    </div>
                                  </label>
                                </div>
                              </div>
                            ) : lineFilter === line.W68_INTERMEDIATE_ASSEMBLY ? (
                              traceabilityLoading ? (
                                <div className="traceability-loading">
                                  <p>Loading traceability data...</p>
                                </div>
                              ) : (
                                renderW68IntermediateAssemblyTraceability()
                              )
                            ) : lineFilter === line.W68_INPUT_PINION ? (
                              traceabilityLoading ? (
                                <div className="traceability-loading">
                                  <p>Loading traceability data...</p>
                                </div>
                              ) : (
                                renderW68InputPinionTraceability()
                              )
                            ) : (
                              <p>No graph available for the selected line.</p>
                            )}
                          </Container>
                        </React.Fragment>
                      ) : (
                        <p className="empty-state">
                          No data available for {tabNameMap[lineFilter]?.[activeTab] || activeTab}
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