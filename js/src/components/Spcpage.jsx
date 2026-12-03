import React, {
  useState,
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
  const [isSubmitted, setIsSubmitted] = useState(false);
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
  const [initialLoading, setInitialLoading] = useState(false);
  const [isNoDataAvailable, setIsNoDataAvailable] = useState(false);
  const [dateError, setDateError] = useState(null);
  const [rawData, setRawData] = useState([]);
  const [modalData, setModalData] = useState(null);
  const [timeFieldName, setTimeFieldName] = useState("");
  const [maxValue, setMaxValue] = useState(null);
  const [minValue, setMinValue] = useState(null);
  const [totalParts, setTotalParts] = useState(0);

  const chartRefs = useRef({});
  const subgroupDataRef = useRef([]);   // holds raw subgroup arrays for X‑bar / R
  const rawDataRef = useRef([]);        // holds the filtered raw data for scatter / I‑MR

  const multigaugeDisplayNames = useMemo(() => ({
    "kln_mul_im_od": "Everest Rotorshaft IM OD",
    "kln_mul_im_pcd": "Everest Rotorshaft IM PCD",
    "kln_mul_pm_od": "Everest Rotorshaft PM OD",
    "kln_mul_pm_pcd": "Everest Rotorshaft PM PCD",
    "kln_mul_intermediate_od_grt_1": "Everest Intermediate OD GRT-1",
    "kln_mul_intermediate_od_grt_2": "Everest Intermediate OD GRT-2",
    "kln_input_mul_od": "Everest Input Pinion OD",
    "kln_input_mul_pcd": "Everest Input Pinion PCD",
    "kln_mul_w68_inter_od_grt": "W68 Intermediate Assembly OD GRT",
    "kln_w68_input_mul_od": "W68 Input Pinion OD",
    "kln_w68_input_mul_pcd": "W68 Input Pinion PCD",
    "kln_mul_w68_rotor_final_mg": "W68 Rotor Shaft Final",
    "kln_mul_4du_rotor_od": "4DU Rotor Shaft OD",
    "kln_mul_3du_input_od": "3DU Input Pinion OD",
    "kln_mul_3du_input_pcd": "3DU Input Pinion PCD",
    "kln_mul_3du_input_oiltube": "3DU Input Pinion Oil Tube"
  }), []);

  const parameterMapping = useMemo(() => ({
    // IM_LINE OD
    "OD1 39.0 AT L1": "d5",
    "OD1 39.0 OVAL AT L1": "d2",
    "OD1 39.0 AT L2": "d22",
    "OD1 39.0 R/O": "d6",
    "OD1 39.0 TAPER": "d23",
    "OD1 39.0 CYLIND": "d7",
    "OD2 45.0 AT L1": "d3",
    "OD2 45.0 R/O AT L1": "d4",
    "OD2 45.0 AT L2": "d8",
    "OD2 45.0 R/O AT L2": "d9",
    "OD2 45.0 AT L3": "d10",
    "OD2 45.0 R/O AT L3": "d11",
    "OD2 45.0 TAPER": "d27",
    "OD3 39.0 AT L1": "d12",
    "OD3 39.0 OVAL AT L1": "d13",
    "OD3 39.0 AT L2": "d14",
    "OD3 39.0 R/O": "d15",
    "OD4 35.0": "d16",
    "OD4 35.0 OVAL": "d1",
    "OD4 35.0 R/O": "d17",
    "ID1 28.5 AT L1": "d18",
    "ID1 28.5 AT L2": "d19",
    "ID1 28.0 OVAL": "d28",
    "ID1 28.0 R/O": "d20",
    "ID2 28.0 AT L1": "d21",
    "ID2 28.0 AT L2": "d30",
    "DIST2 65.9": "d24",
    "R/O OF FACE P27": "d25",
    "DIST1 170.0": "d26",

    // IM_LINE PCD
    "PCD R/O": "d1",
    "DIP 22.788": "d2",

    // PM_LINE OD
    "OD1 39.0 AT L1 PM": "d1",
    "OD1 39.0 OVAL AT L1 PM": "d2",
    "OD1 39.0 AT L2 PM": "d3",
    "OD1 39.0 R/O PM": "d4",
    "OD1 39.0 TAPER PM": "d5",
    "OD1 39.0 CYLIND PM": "d6",
    "OD2 45.0 AT L1 PM": "d7",
    "OD2 45.0 R/O AT L1 PM": "d8",
    "OD2 45.0 AT L2 PM": "d9",
    "OD2 45.0 R/O AT L2 PM": "d10",
    "OD2 45.0 AT L3 PM": "d11",
    "OD2 45.0 R/O AT L3 PM": "d12",
    "OD2 45.0 TAPER PM": "d13",
    "OD3 39.0 AT L1 PM": "d14",
    "OD3 OVAL AT L1 PM": "d15",
    "OD3 39.0 AT L2 PM": "d16",
    "OD3 39.0 R/O PM": "d17",
    "OD4 35.0 PM": "d18",
    "OD4 35.0 OVAL PM": "d19",
    "OD4 35.0 R/O PM": "d20",
    "ID1 28.5 AT L1 PM": "d21",
    "ID1 28.5 AT L2 PM": "d22",
    "ID1 28.5 OVAL PM": "d23",
    "ID1 28.5 R/O PM": "d24",
    "ID2 28.4 AT L1 PM": "d25",
    "ID2 28.4 AT L2 PM": "d26",
    "DIST 218.0 PM": "d27",
    "R/O OF FACE P27 PM": "d28",
    "DIST1 59.0 PM": "d29",

    // PM_LINE PCD
    "PCD R/O PM": "d1",
    "DIP 22.788 PM": "d2",

    // INTERMEDIATE_LINE OD (GRT1 & GRT2 share the same parameters)
    "OD1 L1 45.015 MM": "d1",
    "OD1 L2 45.015 MM": "d2",
    "OD1 CYLINDRICITY": "d3",
    "OD2 L1 55.027 MM": "d4",
    "OD2 L2 55.027 MM": "d5",
    "OD2 L1 R/O": "d6",
    "OD2 L2 R/O": "d7",
    "LENGTH 118.5 MM": "d8",
    "TCE 110T": "d9",
    "TTCE 110T": "d10",
    "FR 110T": "d11",
    "OBD 181.320 MM": "d12",
    "TCE 25T": "d13",
    "TTCE 25T": "d14",
    "FR 25T": "d15",
    "OBD 74.130 MM": "d16",

    // INPUT_PINION_LINE OD
    "ID1 29.250 MM": "d1",
    "ID1 R/O": "d2",
    "SC04 OD1 L1 40.021": "d3",
    "SC04 OD1 L2 40.021": "d4",
    "OD1 R/O": "d5",
    "OD1 CYLIDRICITY": "d6",
    "OD2 47.5 MM": "d7",
    "OD3 41.8 MM": "d8",
    "OD4 47.5 MM": "d9",
    "SC07 OD5 L1 40.0 MM": "d10",
    "SC07 OD5 L2 40.0 MM": "d11",
    "OD5 R/O": "d12",
    "SC05 OD6 28.475 MM": "d13",
    "SC06 OD6 R/O OF 28.475": "d14",
    "OD7 23.0 MM": "d15",
    "ID2 R/O": "d16",
    "DIST1 31.0 MM": "d17",
    "DIST2 18.5 MM": "d18",
    "DIST3 59.5 MM": "d19",
    "SC13 DIST4 105.5 MM": "d20",
    "DIST5 123.5 MM": "d21",
    "R/O FACE D P27": "d22",
    "R/O FACE E P28": "d23",
    "R/O TAPER FC P29": "d24",
    "R/O FC C P24": "d25",

    // INPUT_PINION_LINE PCD
    "TCE": "d1",
    "TTCE": "d2",
    "FR": "d3",
    "Calculated DOP": "d4",
    "PCD": "d5",
    "OD 41.4 MM": "d6",

    // W68_INTERMEDIATE_ASSEMBLY OD_GRT
    "OD1 L1": "d1",
    "OD1 L2": "d2",
    "OD1 CYLINDRICITY W68": "d3",
    "OD2 L1": "d4",
    "OD2 L2": "d5",
    "OD2 R/O L1": "d6",
    "OD2 R/O L2": "d7",
    "LENGTH": "d8",
    "TCE 98T": "d9",
    "TTCE 98T": "d10",
    "CAL FR 98T": "d11",
    "CAL OBD 128.4": "d12",
    "TCE 33T": "d13",
    "TTCE 33T": "d14",
    "CAL FR 33T": "d15",
    "CAL OBD 63.1": "d16",

    // W68_INPUT_PINION OD
    "ID1 14.00": "d1",
    "ID1 R/O W68": "d2",
    "OD1 AT L1": "d3",
    "OD1 AT L2": "d4",
    "OD1 CYLINDRICITY W68": "d5",
    "OD2 37.5": "d6",
    "OD3 AT L1": "d7",
    "OD3 AT L2": "d8",
    "OD3 R/O": "d9",
    "OD4 23": "d10",
    "OD4 R/O": "d11",
    "OD5 18": "d12",
    "DIST 18": "d13",
    "DIST 65": "d14",
    "DIST 81": "d15",
    "R/O OF FACE (P31)": "d16",
    "R/O OF FACE (P32)": "d17",

    // W68_INPUT_PINION PCD
    "TCE W68": "d1",
    "TTCE W68": "d2",
    "FR W68": "d3",
    "Calculated DOP 47": "d4",
    "PCD W68": "d5",
    "Calculated DOP 24": "d6",
    "OD 32.00 MM": "d7",

    // W68_ROTOR_SHAFT Final_MG
    "ID1 L1 23.069": "d1",
    "ID1 L2 23.069": "d2",
    "ID R/O": "d3",
    "OD1 28.041": "d4",
    "OD1 R/O": "d5",
    "OD2 L1 30.007": "d6",
    "OD2 L2 30.007": "d7",
    "OD2 R/O AT L1": "d8",
    "OD3 L1 35.05": "d9",
    "OD3 R/O AT L1": "d10",
    "OD3 L2 35.05": "d11",
    "OD3 R/O AT L2": "d12",
    "OD3 L3 35.05": "d13",
    "OD3 R/O AT L3": "d14",
    "OD4 L1 30.5": "d15",
    "OD4 L2 30.5": "d16",
    "OD4 CYLINDRICITY": "d17",
    "DIST1 47.2": "d18",
    "FACE R/O OF P25": "d19",
    "DIST2 227.8": "d20",
    "SPLINE GAUGE": "d21",
    "PCD R/O W68 Rotor": "d22",
    "OBD 17.714": "d23",
    "TIMING MARK": "d24",

    // 4DU_ROTOR_SHAFT OD
    "OD 127.34+/-0.1": "d1",
    "SC06 30.533+0.017": "d2",
    "SC07 30.55 R/O 0.03": "d3",
    "SC08 35.002+0.009": "d4",
    "SC08 35.002 R/O": "d5",
    "SC08 35.002/35.011": "d6",
    "SC09 35.002 R/O 0.03": "d7",
    "OD3_TAPER": "d8",
    "SC10 45.09/45.07": "d9",
    "SC11 R/O 45.08": "d10",
    "SC10 45.09/45.07 L2": "d11",
    "SC10 45.09/45.07 L3": "d12",
    "SC11R/O 45.08": "d13",
    "OD 42.28/42.03": "d14",
    "OD 42.03 R/O": "d15",
    "SC03 39.55/39.45": "d16",
    "OD6 R/O AT L1": "d17",
    "SC03 39.55/39.45 L2": "d18",
    "OD6 R/O L2": "d19",
    "OD6 TAPER": "d20",
    "SC04 28.48/28.46 L1": "d21",
    "SC05 R/O 28.46": "d22",
    "DIST1 53.3/53.5": "d28",
    "FACE R/O2 0.03": "d29",
    "SC12 FACE R/O 0.02": "d30",
    "DIST 152.88/152.04": "d31",
    "DIST 3.625/3.475": "d32",
    "DIST 202.0/202.2": "d33",
    "DIST 270.2/270.8": "d34",
    "DIST 4.9/5.1": "d35",
    "AXIAL R/O": "d37",
    "MARKING": "d38",

    // 3DU_INPUT_PINION Final_OD
    "OD1 L1 40.015": "d1",
    "OD1 L2 40.015": "d2",
    "OD1 CYLINDRICITY 3DU": "d3",
    "OD1 TAPER": "d4",
    "OD2 L1 40.015": "d5",
    "OD2 L2 40.015": "d6",
    "OD2 OVALITY": "d7",
    "OD2 TAPER": "d8",
    "ID 28.498": "d9",
    "ID R/O w.r.t. A-B": "d10",
    "DIST 97.8": "d11",
    "LH FACE R/O": "d12",
    "RH FACE R/O": "d13",
    "DFCE": "d14",
    "TICE": "d15",
    "Fr.": "d16",
    "OBD 58.989": "d17",
    "Temperature": "d18",

    // 3DU_INPUT_PINION Final_PCD
    "PCD R/O 3DU": "d1",
    "IBD": "d2",
    "ID31": "d3",
    "R/O ID 31": "d4",
    "GROOVE ID  32": "d5",
    "R/O GROOVE ID 32": "d6",

    // 3DU_INPUT_PINION Final_OilTube
    "OD 9.694": "d1",
    "OD R/O": "d2",
    "Temperature OilTube": "d3",
  }), []);

  const staticValuesMapping = {
    // IM_LINE OD
    "OD1 39.0 AT L1": { utl: 39.0500, ltl: 38.9500 },
    "OD1 39.0 OVAL AT L1": { utl: 0.0100, ltl: 0.0000 },
    "OD1 39.0 AT L2": { utl: 39.0500, ltl: 38.9500 },
    "OD1 39.0 R/O": { utl: 0.0100, ltl: 0.0000 },
    "OD1 39.0 TAPER": { utl: 0.0100, ltl: 0.0000 },
    "OD1 39.0 CYLIND": { utl: 0.0100, ltl: 0.0000 },
    "OD2 45.0 AT L1": { utl: 45.0900, ltl: 45.0700 },
    "OD2 45.0 R/O AT L1": { utl: 0.0300, ltl: 0.0000 },
    "OD2 45.0 AT L2": { utl: 45.0900, ltl: 45.0700 },
    "OD2 45.0 R/O AT L2": { utl: 0.0300, ltl: 0.0000 },
    "OD2 45.0 AT L3": { utl: 45.0900, ltl: 45.0700 },
    "OD2 45.0 R/O AT L3": { utl: 0.0300, ltl: 0.0000 },
    "OD2 45.0 TAPER": { utl: 0.0100, ltl: 0.0000 },
    "OD3 39.0 AT L1": { utl: 39.0110, ltl: 39.0020 },
    "OD3 39.0 OVAL AT L1": { utl: 0.0100, ltl: 0.0000 },
    "OD3 39.0 AT L2": { utl: 39.0110, ltl: 39.0020 },
    "OD3 39.0 R/O": { utl: 0.0300, ltl: 0.0000 },
    "OD4 35.0": { utl: 35.0500, ltl: 35.0330 },
    "OD4 35.0 OVAL": { utl: 0.0100, ltl: 0.0000 },
    "OD4 35.0 R/O": { utl: 0.0300, ltl: 0.0000 },
    "ID1 28.5 AT L1": { utl: 28.5000, ltl: 28.4850 },
    "ID1 28.5 AT L2": { utl: 28.5000, ltl: 28.4850 },
    "ID1 28.0 OVAL": { utl: 0.0100, ltl: 0.0000 },
    "ID1 28.0 R/O": { utl: 0.0200, ltl: 0.0000 },
    "ID2 28.0 AT L1": { utl: 28.4520, ltl: 28.4000 },
    "ID2 28.0 AT L2": { utl: 28.4520, ltl: 28.4000 },
    "DIST2 65.9": { utl: 66.2000, ltl: 65.6000 },
    "R/O OF FACE P27": { utl: 0.0200, ltl: 0.0000 },
    "DIST1 170.0": { utl: 170.0800, ltl: 169.9200 },

    // IM_LINE PCD
    "PCD R/O": { utl: 0.1000, ltl: 0.0000 },
    "DIP 22.788": { utl: -22.8070, ltl: -22.8260 },

    // PM_LINE OD
    "OD1 39.0 AT L1 PM": { utl: 39.0500, ltl: 38.9500 },
    "OD1 39.0 OVAL AT L1 PM": { utl: 0.0100, ltl: 0.0000 },
    "OD1 39.0 AT L2 PM": { utl: 39.0500, ltl: 38.9500 },
    "OD1 39.0 R/O PM": { utl: 0.0200, ltl: 0.0000 },
    "OD1 39.0 TAPER PM": { utl: 0.0100, ltl: 0.0000 },
    "OD1 39.0 CYLIND PM": { utl: 0.0100, ltl: 0.0000 },
    "OD2 45.0 AT L1 PM": { utl: 45.0900, ltl: 45.0700 },
    "OD2 45.0 R/O AT L1 PM": { utl: 0.0300, ltl: 0.0000 },
    "OD2 45.0 AT L2 PM": { utl: 45.0900, ltl: 45.0700 },
    "OD2 45.0 R/O AT L2 PM": { utl: 0.0300, ltl: 0.0000 },
    "OD2 45.0 AT L3 PM": { utl: 45.0900, ltl: 45.0700 },
    "OD2 45.0 R/O AT L3 PM": { utl: 0.0300, ltl: 0.0000 },
    "OD2 45.0 TAPER PM": { utl: 0.0100, ltl: 0.0000 },
    "OD3 39.0 AT L1 PM": { utl: 39.0110, ltl: 39.0020 },
    "OD3 OVAL AT L1 PM": { utl: 0.0200, ltl: 0.0000 },
    "OD3 39.0 AT L2 PM": { utl: 39.0110, ltl: 39.0020 },
    "OD3 39.0 R/O PM": { utl: 0.0300, ltl: 0.0000 },
    "OD4 35.0 PM": { utl: 35.0500, ltl: 35.0330 },
    "OD4 35.0 OVAL PM": { utl: 0.0200, ltl: 0.0000 },
    "OD4 35.0 R/O PM": { utl: 0.0300, ltl: 0.0000 },
    "ID1 28.5 AT L1 PM": { utl: 28.5050, ltl: 28.4850 },
    "ID1 28.5 AT L2 PM": { utl: 28.5050, ltl: 28.4850 },
    "ID1 28.5 OVAL PM": { utl: 0.0200, ltl: 0.0000 },
    "ID1 28.5 R/O PM": { utl: 0.0200, ltl: 0.0000 },
    "ID2 28.4 AT L1 PM": { utl: 28.4520, ltl: 28.4000 },
    "ID2 28.4 AT L2 PM": { utl: 28.4520, ltl: 28.4000 },
    "DIST 218.0 PM": { utl: 218.1800, ltl: 218.0200 },
    "R/O OF FACE P27 PM": { utl: 0.200, ltl: 0.0000 },
    "DIST1 59.0 PM": { utl: 59.3000, ltl: 58.7000 },

    // PM_LINE PCD
    "PCD R/O PM": { utl: 0.1000, ltl: 0.0000 },
    "DIP 22.788 PM": { utl: -22.8070, ltl: -22.8260 },

    // INTERMEDIATE_LINE OD
    "OD1 L1 45.015 MM": { utl: 45.0300, ltl: 45.0220 },
    "OD1 L2 45.015 MM": { utl: 45.0300, ltl: 45.0220 },
    "OD1 CYLINDRICITY": { utl: 0.0100, ltl: 0.0000 },
    "OD2 L1 55.027 MM": { utl: 55.0330, ltl: 55.0250 },
    "OD2 L2 55.027 MM": { utl: 55.0330, ltl: 55.0250 },
    "OD2 L1 R/O": { utl: 0.0100, ltl: 0.0000 },
    "OD2 L2 R/O": { utl: 0.0100, ltl: 0.0000 },
    "LENGTH 118.5 MM": { utl: 118.5300, ltl: 118.4700 },
    "TCE 110T": { utl: 0.0340, ltl: 0.0000 },
    "TTCE 110T": { utl: 0.0065, ltl: 0.0000 },
    "FR 110T": { utl: 0.0200, ltl: 0.0000 },
    "OBD 181.320 MM": { utl: 181.3510, ltl: 181.2880 },
    "TCE 25T": { utl: 0.0310, ltl: 0.0000 },
    "TTCE 25T": { utl: 0.0095, ltl: 0.0000 },
    "FR 25T": { utl: 0.0150, ltl: 0.0000 },
    "OBD 74.130 MM": { utl: 74.1600, ltl: 74.1170 },

    // INPUT_PINION_LINE OD
    "ID1 29.250 MM": { utl: 29.2600, ltl: 29.2400 },
    "ID1 R/O": { utl: 0.0300, ltl: 0.0000 },
    "SC04 OD1 L1 40.021": { utl: 40.0270, ltl: 40.0190 },
    "SC04 OD1 L2 40.021": { utl: 40.0270, ltl: 40.0190 },
    "OD1 R/O": { utl: 0.0100, ltl: 0.0000 },
    "OD1 CYLIDRICITY": { utl: 0.0100, ltl: 0.0000 },
    "OD2 47.5 MM": { utl: 47.6000, ltl: 47.4000 },
    "OD3 41.8 MM": { utl: 42.0000, ltl: 41.6000 },
    "OD4 47.5 MM": { utl: 47.6000, ltl: 47.4000 },
    "SC07 OD5 L1 40.0 MM": { utl: 40.0350, ltl: 40.0270 },
    "SC07 OD5 L2 40.0 MM": { utl: 40.0350, ltl: 40.0270 },
    "OD5 R/O": { utl: 0.0100, ltl: 0.0000 },
    "SC05 OD6 28.475 MM": { utl: 28.4800, ltl: 28.4700 },
    "SC06 OD6 R/O OF 28.475": { utl: 0.0100, ltl: 0.0000 },
    "OD7 23.0 MM": { utl: 23.4200, ltl: 23.2200 },
    "ID2 R/O": { utl: 0.1000, ltl: 0.0000 },
    "DIST1 31.0 MM": { utl: 31.2000, ltl: 30.8000 },
    "DIST2 18.5 MM": { utl: 18.7000, ltl: 18.3000 },
    "DIST3 59.5 MM": { utl: 59.7000, ltl: 59.3000 },
    "SC13 DIST4 105.5 MM": { utl: 105.5300, ltl: 105.4700 },
    "DIST5 123.5 MM": { utl: 123.6500, ltl: 123.3500 },
    "R/O FACE D P27": { utl: 0.0300, ltl: 0.0000 },
    "R/O FACE E P28": { utl: 0.0300, ltl: 0.0000 },
    "R/O TAPER FC P29": { utl: 0.1000, ltl: 0.0000 },
    "R/O FC C P24": { utl: 0.030, ltl: 0.0000 },

    // INPUT_PINION_LINE PCD
    "TCE": { utl: 0.0230, ltl: 0.0000 },
    "TTCE": { utl: 0.0065, ltl: 0.0000 },
    "FR": { utl: 0.0150, ltl: 0.0000 },
    "Calculated DOP": { utl: 52.6750, ltl: 52.6290 },
    "PCD": { utl: 0.0450, ltl: 0.0000 },
    "OD 41.4 MM": { utl: 42.0000, ltl: 41.6000 },

    // W68_INTERMEDIATE_ASSEMBLY OD_GRT
    "OD1 L1": { utl: 40.5350, ltl: 40.5270 },
    "OD1 L2": { utl: 40.5350, ltl: 40.5270 },
    "OD1 CYLINDRICITY W68": { utl: 0.0100, ltl: 0.0000 },
    "OD2 L1": { utl: 40.5310, ltl: 40.5230 },
    "OD2 L2": { utl: 40.5310, ltl: 40.5230 },
    "OD2 R/O L1": { utl: 0.010, ltl: 0.0000 },
    "OD2 R/O L2": { utl: 0.010, ltl: 0.0000 },
    "LENGTH": { utl: 80.5230, ltl: 80.4750 },
    "TCE 98T": { utl: 0.0340, ltl: 0.0000 },
    "TTCE 98T": { utl: 0.0065, ltl: 0.0000 },
    "CAL FR 98T": { utl: 0.0200, ltl: 0.0000 },
    "CAL OBD 128.4": { utl: 138.4730, ltl: 138.4040 },
    "TCE 33T": { utl: 0.0310, ltl: 0.0000 },
    "TTCE 33T": { utl: 0.0095, ltl: 0.0000 },
    "CAL FR 33T": { utl: 0.0150, ltl: 0.0000 },
    "CAL OBD 63.1": { utl: 63.1610, ltl: 63.1120 },

    // W68_INPUT_PINION OD
    "ID1 14.00": { utl: 14.2000, ltl: 13.8000 },
    "ID1 R/O W68": { utl: 0.3000, ltl: 0.0000 },
    "OD1 AT L1": { utl: 30.0330, ltl: 30.0250 },
    "OD1 AT L2": { utl: 30.0330, ltl: 30.0250 },
    "OD1 CYLINDRICITY W68": { utl: 0.0100, ltl: 0.0000 },
    "OD2 37.5": { utl: 37.6000, ltl: 37.4000 },
    "OD3 AT L1": { utl: 30.0240, ltl: 30.0180 },
    "OD3 AT L2": { utl: 30.0240, ltl: 30.0180 },
    "OD3 R/O": { utl: 0.0100, ltl: 0.0000 },
    "OD4 23": { utl: 23.0550, ltl: 23.0470 },
    "OD4 R/O": { utl: 0.0100, ltl: 0.0000 },
    "OD5 18": { utl: 19.1000, ltl: 18.9000 },
    "DIST 18": { utl: 18.2000, ltl: 17.8000 },
    "DIST 65": { utl: 65.8300, ltl: 65.7700 },
    "DIST 81": { utl: 81.8500, ltl: 81.7500 },
    "R/O OF FACE (P31)": { utl: 0.0300, ltl: 0.0000 },
    "R/O OF FACE (P32)": { utl: 0.0300, ltl: 0.0000 },

    // W68_INPUT_PINION PCD
    "TCE W68": { utl: 0.0230, ltl: 0.0000 },
    "TTCE W68": { utl: 0.0065, ltl: 0.0000 },
    "FR W68": { utl: 0.0150, ltl: 0.0000 },
    "Calculated DOP 47": { utl: 47.8380, ltl: 47.7910 },
    "PCD W68": { utl: 0.0500, ltl: 0.0000 },
    "Calculated DOP 24": { utl: 24.0380, ltl: 23.9750 },
    "OD 32.00 MM": { utl: 32.3000, ltl: 31.7000 },

    // W68_ROTOR_SHAFT Final_MG
    "ID1 L1 23.069": { utl: 23.074, ltl: 23.064 },
    "ID1 L2 23.069": { utl: 23.074, ltl: 23.064 },
    "ID R/O": { utl: 0.010, ltl: 0.000 },
    "OD1 28.041": { utl: 28.043, ltl: 28.028 },
    "OD1 R/O": { utl: 0.030, ltl: 0.000 },
    "OD2 L1 30.007": { utl: 30.013, ltl: 30.002 },
    "OD2 L2 30.007": { utl: 30.013, ltl: 30.002 },
    "OD2 R/O AT L1": { utl: 0.030, ltl: 0.000 },
    "OD3 L1 35.05": { utl: 35.060, ltl: 35.040 },
    "OD3 R/O AT L1": { utl: 0.030, ltl: 0.000 },
    "OD3 L2 35.05": { utl: 35.060, ltl: 35.040 },
    "OD3 R/O AT L2": { utl: 0.030, ltl: 0.000 },
    "OD3 L3 35.05": { utl: 35.060, ltl: 35.040 },
    "OD3 R/O AT L3": { utl: 0.030, ltl: 0.000 },
    "OD4 L1 30.5": { utl: 30.510, ltl: 30.490 },
    "OD4 L2 30.5": { utl: 30.510, ltl: 30.490 },
    "OD4 CYLINDRICITY": { utl: 0.010, ltl: 0.000 },
    "DIST1 47.2": { utl: 47.500, ltl: 46.900 },
    "FACE R/O OF P25": { utl: 0.030, ltl: 0.000 },
    "DIST2 227.8": { utl: 227.880, ltl: 227.720 },
    "SPLINE GAUGE": { utl: 1.000, ltl: 0.001 },
    "PCD R/O W68 Rotor": { utl: 0.035, ltl: 0.000 },
    "OBD 17.714": { utl: 17.753, ltl: 17.675 },
    "TIMING MARK": { utl: 1.000, ltl: 0.001 },

    // 4DU_ROTOR_SHAFT OD
    "OD 127.34+/-0.1": { utl: 27.4400, ltl: 27.2400 },
    "SC06 30.533+0.017": { utl: 30.5500, ltl: 30.5330 },
    "SC07 30.55 R/O 0.03": { utl: 0.0300, ltl: 0.0000 },
    "SC08 35.002+0.009": { utl: 35.0110, ltl: 35.0020 },
    "SC08 35.002 R/O": { utl: 0.0300, ltl: 0.0000 },
    "SC08 35.002/35.011": { utl: 35.0110, ltl: 35.0020 },
    "SC09 35.002 R/O 0.03": { utl: 0.0300, ltl: 0.0000 },
    "OD3_TAPER": { utl: 0.0050, ltl: 0.0000 },
    "SC10 45.09/45.07": { utl: 45.090, ltl: 45.0700 },
    "SC11 R/O 45.08": { utl: 0.0300, ltl: 0.0000 },
    "SC10 45.09/45.07 L2": { utl: 45.0900, ltl: 45.0700 },
    "SC10 45.09/45.07 L3": { utl: 45.0900, ltl: 45.0700 },
    "SC11R/O 45.08": { utl: 0.0300, ltl: 0.0000 },
    "OD 42.28/42.03": { utl: 42.2800, ltl: 42.0300 },
    "OD 42.03 R/O": { utl: 0.1000, ltl: 0.0000 },
    "SC03 39.55/39.45": { utl: 39.5500, ltl: 39.4500 },
    "OD6 R/O AT L1": { utl: 0.0100, ltl: 0.0000 },
    "SC03 39.55/39.45 L2": { utl: 39.5500, ltl: 39.4500 },
    "OD6 R/O L2": { utl: 0.0100, ltl: 0.0000 },
    "OD6 TAPER": { utl: 0.0100, ltl: 0.0000 },
    "SC04 28.48/28.46 L1": { utl: 28.4800, ltl: 28.4600 },
    "SC05 R/O 28.46": { utl: 0.0100, ltl: 0.0000 },
    "DIST1 53.3/53.5": { utl: 53.5000, ltl: 53.3000 },
    "FACE R/O2 0.03": { utl: 0.0300, ltl: 0.0000 },
    "SC12 FACE R/O 0.02": { utl: 0.0200, ltl: 0.0000 },
    "DIST 152.88/152.04": { utl: 153.0400, ltl: 152.8800 },
    "DIST 3.625/3.475": { utl: 3.6250, ltl: 3.4750 },
    "DIST 202.0/202.2": { utl: 202.2000, ltl: 202.0000 },
    "DIST 270.2/270.8": { utl: 270.8000, ltl: 270.2000 },
    "DIST 4.9/5.1": { utl: 5.1000, ltl: 4.9000 },
    "AXIAL R/O": { utl: 0.0200, ltl: 0.0000 },
    "MARKING": { utl: 1.000, ltl: 0.0000 },

    // 3DU_INPUT_PINION Final_OD
    "OD1 L1 40.015": { utl: 40.0200, ltl: 40.0090 },
    "OD1 L2 40.015": { utl: 40.0200, ltl: 40.0090 },
    "OD1 CYLINDRICITY 3DU": { utl: 0.0100, ltl: 0.0000 },
    "OD1 TAPER": { utl: 0.0050, ltl: 0.0000 },
    "OD2 L1 40.015": { utl: 40.0200, ltl: 40.0090 },
    "OD2 L2 40.015": { utl: 40.0200, ltl: 40.0090 },
    "OD2 OVALITY": { utl: 0.0100, ltl: 0.0000 },
    "OD2 TAPER": { utl: 0.0050, ltl: 0.0000 },
    "ID 28.498": { utl: 28.5030, ltl: 28.4930 },
    "ID R/O w.r.t. A-B": { utl: 0.0100, ltl: 0.0000 },
    "DIST 97.8": { utl: 97.8300, ltl: 97.7700 },
    "LH FACE R/O": { utl: 0.0300, ltl: 0.0000 },
    "RH FACE R/O": { utl: 0.0300, ltl: 0.0000 },
    "DFCE": { utl: 0.0350, ltl: 0.0000 },
    "TICE": { utl: 0.0100, ltl: 0.0000 },
    "Fr.": { utl: 0.0150, ltl: 0.0000 },
    "OBD 58.989": { utl: 59.0130, ltl: 58.9650 },
    "Temperature": { utl: 24.0, ltl: 20.0 },

    // 3DU_INPUT_PINION Final_PCD
    "PCD R/O 3DU": { utl: 0.0350, ltl: 0.0000 },
    "IBD": { utl: -22.7500, ltl: -22.8260 },
    "ID31": { utl: 31.0200, ltl: 30.9800 },
    "R/O ID 31": { utl: 0.1000, ltl: 0.0000 },
    "GROOVE ID  32": { utl: 32.0500, ltl: 31.9500 },
    "R/O GROOVE ID 32": { utl: 0.1000, ltl: 0.0000 },

    // 3DU_INPUT_PINION Final_OilTube
    "OD 9.694": { utl: 9.7140, ltl: 9.6740 },
    "OD R/O": { utl: 0.0200, ltl: 0.0000 },
    "Temperature OilTube": { utl: 24.0, ltl: 20.0 },
  };

  const getSpecificationLimits = useCallback(() => {
    const spec = staticValuesMapping[selectedParameter];
    if (!spec) return null;
    return {
      usl: parseFloat(spec.utl),
      lsl: parseFloat(spec.ltl),
    };
  }, [selectedParameter]);

  const calculateSPCStatistics = useCallback(
    (values, subgroupSize = 5) => {
      if (!values || values.length === 0) return null;
      const specLimits = getSpecificationLimits();
      if (!specLimits) return null;
      const { usl, lsl } = specLimits;
      const n = values.length;
      const mean = values.reduce((a, b) => a + b, 0) / n;
      const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
      const variance = squaredDiffs.reduce((a, b) => a + b, 0) / (n - 1);
      const stdDev = Math.sqrt(variance);
      const subgroups = [];
      for (let i = 0; i < n; i += subgroupSize) {
        subgroups.push(values.slice(i, Math.min(i + subgroupSize, n)));
      }
      const fullSubgroups = subgroups.filter(sg => sg.length === subgroupSize);
      if (fullSubgroups.length === 0) return null;
      const xBars = fullSubgroups.map(sg => sg.reduce((a, b) => a + b, 0) / sg.length);
      const ranges = fullSubgroups.map(sg => Math.max(...sg) - Math.min(...sg));
      const xBarMean = xBars.reduce((a, b) => a + b, 0) / xBars.length;
      const rBar = ranges.reduce((a, b) => a + b, 0) / ranges.length;
      const A2 = 0.577, D3 = 0, D4 = 2.114;
      const ucl_x_bar = xBarMean + A2 * rBar;
      const lcl_x_bar = xBarMean - A2 * rBar;
      const ucl_r = D4 * rBar;
      const lcl_r = D3 * rBar;
      const d2 = 2.326;

      const sigmaWithin = rBar / d2;
      const sigmaOverall = stdDev;

      const cp = (usl - lsl) / (6 * sigmaWithin);
      const cpu = (usl - mean) / (3 * sigmaWithin);
      const cpl = (mean - lsl) / (3 * sigmaWithin);

      const pp = (usl - lsl) / (6 * sigmaOverall);
      const ppu = (usl - mean) / (3 * sigmaOverall);
      const ppl = (mean - lsl) / (3 * sigmaOverall);

      const isOneSided = lsl === 0 && usl > 0;
      const cpk = isOneSided ? cpu : Math.min(cpu, cpl);
      const ppk = isOneSided ? ppu : Math.min(ppu, ppl);

      const pist_percentage = (
        (values.filter(v => v >= lsl && v <= usl).length / n) * 100
      ).toFixed(2);

      return {
        mean, stdDev, xBarMean, rBar,
        ucl_x_bar, lcl_x_bar, ucl_r, lcl_r,
        usl, lsl,
        cp, cpk, pp, ppk,
        pist_percentage,
        fullSubgroups, xBars, ranges, n, sigmaWithin, sigmaOverall,
      };
    },
    [selectedParameter, getSpecificationLimits]
  );

  const calculateIMRStatistics = useCallback((values) => {
    if (!values || values.length < 2) return null;
    const specLimits = getSpecificationLimits();
    if (!specLimits) return null;
    const { usl, lsl } = specLimits;
    const n = values.length;
    const mean = values.reduce((a, b) => a + b, 0) / n;
    const mr = [];
    for (let i = 1; i < n; i++) mr.push(Math.abs(values[i] - values[i - 1]));
    const mrMean = mr.reduce((a, b) => a + b, 0) / mr.length;
    const E2 = 2.66, D3 = 0, D4 = 3.267;
    const ucl_imr = mean + E2 * mrMean;
    const lcl_imr = mean - E2 * mrMean;
    const ucl_mr = D4 * mrMean;
    const lcl_mr = D3 * mrMean;
    const stdDev = mrMean / 1.128;
    return { mean, mrMean, ucl_imr, lcl_imr, ucl_mr, lcl_mr, usl_imr: usl, lsl_imr: lsl, mr, stdDev };
  }, [selectedParameter, getSpecificationLimits]);

  const fetchRawData = useCallback(async (multigauge, startDate, endDate) => {
    try {
      const response = await axios.get(
        `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${multigauge}`,
        { withCredentials: true }
      );
      let dataArray = [];
      if (response.data && response.data.objects && Array.isArray(response.data.objects)) {
        dataArray = response.data.objects;
      } else if (Array.isArray(response.data)) {
        dataArray = response.data;
      } else if (response.data && typeof response.data === 'object') {
        if (response.data['@graph']) dataArray = response.data['@graph'];
        else if (response.data.items) dataArray = response.data.items;
        else if (response.data.data) dataArray = response.data.data;
        else if (response.data.results) dataArray = response.data.results;
        else dataArray = [response.data];
      }
      if (dataArray.length === 0) return { data: [], timeField: null };
      const firstItem = dataArray[0];
      let timeField = null;
      if (firstItem) {
        const possibleFields = ["time_stamp", "timestamp", "created_at", "date", "time"];
        for (const f of possibleFields) {
          if (firstItem[f] !== undefined) { timeField = f; break; }
        }
      }
      const start = new Date(startDate); start.setHours(0,0,0,0);
      const end = new Date(endDate); end.setHours(23,59,59,999);
      let filteredData;
      if (timeField) {
        filteredData = dataArray.filter(item => {
          if (!item[timeField]) return false;
          const itemDate = new Date(item[timeField]);
          return !isNaN(itemDate) && itemDate >= start && itemDate <= end;
        });
      } else {
        console.warn("No timestamp field found in data, skipping date filter");
        filteredData = dataArray;
      }
      filteredData.sort((a, b) => {
        if (timeField) return new Date(a[timeField]) - new Date(b[timeField]);
        return 0;
      });
      return { data: filteredData, timeField };
    } catch (error) {
      console.error("Error fetching raw data:", error);
      if (error.response && error.response.status === 401) alert("Authentication required. Please log in to access the data.");
      throw error;
    }
  }, []);

  const fetchAllData = useCallback(
  debounce(async (filters) => {
    try {
      setInitialLoading(true);
      setChartsData({ x_bar: null, r: null, histogram_plot: null, scatter_plot: null, imr: null });
      setData(null);
      subgroupDataRef.current = [];
      rawDataRef.current = [];
      const { data: rawDataResult, timeField } = await fetchRawData(filters.multigauge, filters.startDate, filters.endDate);
      if (!rawDataResult || rawDataResult.length === 0) {
        setIsNoDataAvailable(true);
        setRawData([]);
        setTimeFieldName("");
        setMaxValue(null);
        setMinValue(null);
        setTotalParts(0);
        setInitialLoading(false);
        return;
      }

      const apiKey = parameterMapping[filters.parameter];
      if (!apiKey) {
        console.warn(`No API key mapping for parameter: ${filters.parameter}`);
        setIsNoDataAvailable(true);
        setInitialLoading(false);
        return;
      }

      const specLimits = staticValuesMapping[filters.parameter];
      if (!specLimits) {
        console.warn(`No specification limits for parameter: ${filters.parameter}`);
        setIsNoDataAvailable(true);
        setInitialLoading(false);
        return;
      }
      const { utl, ltl } = specLimits;

      const filteredRawData = rawDataResult.filter(item => {
        const val = parseFloat(item[apiKey]);
        return !isNaN(val) && isFinite(val) && val >= ltl && val <= utl;
      });

      if (filteredRawData.length === 0) {
        console.warn("No values within tolerance limits");
        setIsNoDataAvailable(true);
        setRawData([]);
        setTimeFieldName("");
        setMaxValue(null);
        setMinValue(null);
        setTotalParts(0);
        setInitialLoading(false);
        return;
      }

      setRawData(filteredRawData);
      rawDataRef.current = filteredRawData; // store for click handlers
      setTimeFieldName(timeField || "");

      const values = filteredRawData.map(item => {
        const val = item[apiKey];
        return parseFloat(val);
      }).filter(v => !isNaN(v) && isFinite(v));

      if (values.length === 0) {
        console.warn("No valid numeric values after filtering");
        setIsNoDataAvailable(true);
        setMaxValue(null);
        setMinValue(null);
        setTotalParts(0);
        setInitialLoading(false);
        return;
      }

      const max = Math.max(...values);
      const min = Math.min(...values);
      setMaxValue(max);
      setMinValue(min);
      setTotalParts(values.length);

      const spcStats = calculateSPCStatistics(values, 5);
      const imrStats = calculateIMRStatistics(values);
      if (!spcStats) {
        setIsNoDataAvailable(true);
        setInitialLoading(false);
        return;
      }
      setProcessControlData({
        cp: spcStats.cp, cpk: spcStats.cpk, pp: spcStats.pp, ppk: spcStats.ppk,
        pist_percentage: spcStats.pist_percentage, std_dev: spcStats.stdDev
      });
      const chartsToProcess = Object.keys(filters.selectedCharts).filter(ct => filters.selectedCharts[ct]);
      chartsToProcess.forEach(chartType => processChartData(chartType, values, filteredRawData, spcStats, imrStats));
    } catch (error) {
      console.error("Error in fetchAllData:", error);
      setIsNoDataAvailable(true);
    } finally {
      setInitialLoading(false);
    }
  }, 300),
  [fetchRawData, parameterMapping, calculateSPCStatistics, calculateIMRStatistics, staticValuesMapping]
);

  const processChartData = useCallback((chartType, values, rawDataResult, spcStats, imrStats) => {
    switch (chartType) {
      case "x_bar": {
          const subgroupSize = 5;
          const rawSubgroups = [];
          for (let i = 0; i < rawDataResult.length; i += subgroupSize) {
            rawSubgroups.push(rawDataResult.slice(i, i + subgroupSize));
          }
          const fullRawSubgroups = rawSubgroups.filter(sub => sub.length === subgroupSize);
          subgroupDataRef.current = fullRawSubgroups; // store for modal

          const xBarPointColors = spcStats.xBars.map(v =>
            v > spcStats.usl || v < spcStats.lsl ? "#ef4444" : "#3b82f6"
          );

          setChartsData(prev => ({
            ...prev,
            x_bar: {
              labels: spcStats.xBars.map((_, i) => `${i + 1}`),
              datasets: [
                { label: "X-Bar", data: spcStats.xBars, borderColor: "#0d9488", backgroundColor: "transparent", pointBackgroundColor: xBarPointColors, pointBorderColor: "#fff", pointBorderWidth: 1, pointRadius: 3, pointHoverRadius: 5, borderWidth: 2, tension: 0.1 },
                { label: `LCL ${spcStats.lcl_x_bar.toFixed(3)}`, data: spcStats.xBars.map(() => spcStats.lcl_x_bar), borderColor: "#ef4444", backgroundColor: "transparent", pointRadius: 0, borderWidth: 2, borderDash: [] },
                { label: `CL ${spcStats.xBarMean.toFixed(3)}`, data: spcStats.xBars.map(() => spcStats.xBarMean), borderColor: "#4b5563", backgroundColor: "transparent", pointRadius: 0, borderWidth: 2, borderDash: [] },
                { label: `UCL ${spcStats.ucl_x_bar.toFixed(3)}`, data: spcStats.xBars.map(() => spcStats.ucl_x_bar), borderColor: "#ef4444", backgroundColor: "transparent", pointRadius: 0, borderWidth: 2, borderDash: [] },
                { label: `LSL ${spcStats.lsl.toFixed(3)}`, data: spcStats.xBars.map(() => spcStats.lsl), borderColor: "#10b981", backgroundColor: "transparent", pointRadius: 0, borderWidth: 2, borderDash: [5,5] },
                { label: `USL ${spcStats.usl.toFixed(3)}`, data: spcStats.xBars.map(() => spcStats.usl), borderColor: "#10b981", backgroundColor: "transparent", pointRadius: 0, borderWidth: 2, borderDash: [5,5] },
              ],
            },
          }));
          break;
        }
      case "r":
        const rPointColors = spcStats.ranges.map(() => "#3b82f6");
        setChartsData(prev => ({
          ...prev,
          r: {
            labels: spcStats.ranges.map((_, i) => `${i + 1}`),
            datasets: [
              { label: "Range", data: spcStats.ranges, borderColor: "#10b981", backgroundColor: "transparent", pointBackgroundColor: rPointColors, pointBorderColor: "#fff", pointBorderWidth: 1, pointRadius: 3, pointHoverRadius: 5, borderWidth: 2, tension: 0.1 },
              { label: `LCL ${spcStats.lcl_r.toFixed(3)}`, data: spcStats.ranges.map(() => spcStats.lcl_r), borderColor: "#ef4444", backgroundColor: "transparent", pointRadius: 0, borderWidth: 2, borderDash: [5,5] },
              { label: `CL ${spcStats.rBar.toFixed(3)}`, data: spcStats.ranges.map(() => spcStats.rBar), borderColor: "#4b5563", backgroundColor: "transparent", pointRadius: 0, borderWidth: 2, borderDash: [] },
              { label: `UCL ${spcStats.ucl_r.toFixed(3)}`, data: spcStats.ranges.map(() => spcStats.ucl_r), borderColor: "#ef4444", backgroundColor: "transparent", pointRadius: 0, borderWidth: 2, borderDash: [5,5] },
            ],
          },
        }));
        break;
      case "histogram_plot":
          const numBins = Math.min(30, Math.ceil(Math.sqrt(values.length)));
          const minVal = Math.min(...values), maxVal = Math.max(...values);
          const rangeH = maxVal - minVal;
          const binWidth = rangeH / numBins;

          const smoothXValues = [];
          const smoothYValues = [];
          const step = rangeH / 100;
          for (let x = minVal - binWidth; x <= maxVal + binWidth; x += step) {
            smoothXValues.push(x);
            const exponent = -Math.pow(x - spcStats.mean, 2) / (2 * Math.pow(spcStats.stdDev, 2));
            const y = (values.length * binWidth) *
              (1 / (spcStats.stdDev * Math.sqrt(2 * Math.PI))) *
              Math.exp(exponent);
            smoothYValues.push(y);
          }

          setData({
            values: values,
            numBins: numBins,
            smoothXValues,
            smoothYValues,
            usl: spcStats.usl,
            lsl: spcStats.lsl,
            cl: spcStats.mean,
          });
          break;
      case "scatter_plot":
        const scatterData = values.map((value, index) => ({
          x: index + 1, y: value,
          part_id: rawDataResult[index]?.part_nbr || "N/A"
        }));
        setChartsData(prev => ({
          ...prev,
          scatter_plot: {
            datasets: [{
              label: "Measurements", data: scatterData,
              borderColor: "#10b981", backgroundColor: "#10b981",
              pointBorderColor: "#047857", pointBorderWidth: 1,
              pointRadius: 3, pointHoverRadius: 5,
            }],
          },
        }));
        break;
      case "imr":
        const imrPointColors = values.map(v => v >= imrStats.lsl_imr && v <= imrStats.usl_imr ? "#3b82f6" : "#ef4444");
        const mrPointColors = imrStats.mr.map(() => "#3b82f6");
        setChartsData(prev => ({
          ...prev,
          individualChart: {
            labels: values.map((_, i) => `${i + 1}`),
            datasets: [
              { label: "Individual", data: values, borderColor: "#10b981", backgroundColor: "transparent", pointBackgroundColor: imrPointColors, pointBorderColor: "#fff", pointBorderWidth: 1, pointRadius: 3, pointHoverRadius: 5, borderWidth: 2, tension: 0.1 },
              { label: `CL ${imrStats.mean.toFixed(3)}`, data: new Array(values.length).fill(imrStats.mean), borderColor: "#4b5563", backgroundColor: "transparent", pointRadius: 0, borderWidth: 2, borderDash: [] },
              { label: `UCL ${imrStats.ucl_imr.toFixed(3)}`, data: new Array(values.length).fill(imrStats.ucl_imr), borderColor: "#ef4444", backgroundColor: "transparent", pointRadius: 0, borderWidth: 2, borderDash: [] },
              { label: `LCL ${imrStats.lcl_imr.toFixed(3)}`, data: new Array(values.length).fill(imrStats.lcl_imr), borderColor: "#ef4444", backgroundColor: "transparent", pointRadius: 0, borderWidth: 2, borderDash: [] },
              { label: `USL ${imrStats.usl_imr.toFixed(3)}`, data: new Array(values.length).fill(imrStats.usl_imr), borderColor: "#8b5cf6", backgroundColor: "transparent", pointRadius: 0, borderWidth: 2, borderDash: [5,5] },
              { label: `LSL ${imrStats.lsl_imr.toFixed(3)}`, data: new Array(values.length).fill(imrStats.lsl_imr), borderColor: "#8b5cf6", backgroundColor: "transparent", pointRadius: 0, borderWidth: 2, borderDash: [5,5] },
            ],
          },
          movingRangeChart: {
            labels: imrStats.mr.map((_, i) => `${i + 1}`),
            datasets: [
              { label: "Moving Range", data: imrStats.mr, borderColor: "#f59e0b", backgroundColor: "transparent", pointBackgroundColor: mrPointColors, pointBorderColor: "#fff", pointBorderWidth: 1, pointRadius: 3, pointHoverRadius: 5, borderWidth: 2, tension: 0.1 },
              { label: `CL ${imrStats.mrMean.toFixed(3)}`, data: new Array(imrStats.mr.length).fill(imrStats.mrMean), borderColor: "#4b5563", backgroundColor: "transparent", pointRadius: 0, borderWidth: 2, borderDash: [] },
              { label: `UCL ${imrStats.ucl_mr.toFixed(3)}`, data: new Array(imrStats.mr.length).fill(imrStats.ucl_mr), borderColor: "#ef4444", backgroundColor: "transparent", pointRadius: 0, borderWidth: 2, borderDash: [] },
              { label: `LCL ${imrStats.lcl_mr.toFixed(3)}`, data: new Array(imrStats.mr.length).fill(imrStats.lcl_mr), borderColor: "#ef4444", backgroundColor: "transparent", pointRadius: 0, borderWidth: 2, borderDash: [] },
            ],
          },
        }));
        break;
      default: break;
    }
  }, []);

  // Date range to query: user-selected dates if provided, else last 30 days (default).
  const getEffectiveDates = useCallback(() => {
    const today = new Date();
    const defaultStart = new Date(today);
    defaultStart.setDate(today.getDate() - 30);
    const fmt = (d) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${y}-${m}-${day}`;
    };
    return {
      start: startDate || fmt(defaultStart),
      end: endDate || fmt(today),
    };
  }, [startDate, endDate]);

  const validateDates = useCallback(() => {
    setDateError("");
    // Dates are optional (default = last 30 days); only validate when both are provided.
    if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
      setDateError("End date cannot be earlier");
      return false;
    }
    return true;
  }, [startDate, endDate]);

  const applyFilters = useCallback(() => {
    if (!validateDates()) return;
    if (!selectedParameter) { alert("Select a parameter"); return; }
    if (!selectedMultigauge) { alert("Select a multigauge"); return; }
    const { start: effStart, end: effEnd } = getEffectiveDates();
    setIsSubmitted(true);
    setInitialLoading(true);
    setIsNoDataAvailable(false);
    fetchAllData({
      multigauge: selectedMultigauge,
      parameter: selectedParameter,
      startDate: effStart, endDate: effEnd,
      selectedCharts,
    });
  }, [selectedMultigauge, selectedParameter, getEffectiveDates, selectedCharts, validateDates, fetchAllData]);

  // General chart options (used for R-chart, I-MR, etc.)
  const chartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          usePointStyle: true,
          boxWidth: 12,
          boxHeight: 6,
          font: { size: 11 },
          color: "#374151",
          generateLabels: (chart) => {
            const datasets = chart.data.datasets;
            return datasets.map((dataset, i) => ({
              text: dataset.label,
              fillStyle: dataset.backgroundColor,
              strokeStyle: dataset.borderColor,
              lineWidth: dataset.borderWidth,
              hidden: !chart.isDatasetVisible(i),
              pointStyle: dataset.pointStyle,
              borderDash: dataset.borderDash,
            }));
          },
        },
      },
      tooltip: {
        backgroundColor: "#1f2937",
        titleColor: "#f3f4f6",
        bodyColor: "#d1d5db",
        borderColor: "#374151",
        borderWidth: 1,
        padding: 10,
      },
    },
    scales: {
      x: {
        grid: { display: true, color: "#e5e7eb", lineWidth: 0.5 },
        ticks: { font: { size: 11 } },
      },
      y: {
        beginAtZero: false,
        grid: { display: true, color: "#e5e7eb", lineWidth: 0.5 },
        ticks: { font: { size: 11 } },
      },
    },
  }), []);

  // X-bar click handler
  const xBarChartOptions = useMemo(() => ({
    ...chartOptions,
    onClick: (event, elements, chart) => {
      if (elements.length > 0) {
        const idx = elements[0].index;
        const subgroup = subgroupDataRef.current[idx];
        if (subgroup && subgroup.length) {
          const spec = staticValuesMapping[selectedParameter];
          setModalData({
            chartType: 'X-bar',
            subgroupNumber: idx + 1,
            data: subgroup,
            multigauge: selectedMultigauge,
            parameter: selectedParameter,
            utl: spec?.utl,
            ltl: spec?.ltl,
          });
        }
      }
    },
  }), [chartOptions, selectedParameter, selectedMultigauge]);

  // R chart click handler (same subgroups as X-bar)
  const rChartOptions = useMemo(() => ({
    ...chartOptions,
    onClick: (event, elements, chart) => {
      if (elements.length > 0) {
        const idx = elements[0].index;
        const subgroup = subgroupDataRef.current[idx];
        if (subgroup && subgroup.length) {
          const spec = staticValuesMapping[selectedParameter];
          setModalData({
            chartType: 'R',
            subgroupNumber: idx + 1,
            data: subgroup,
            multigauge: selectedMultigauge,
            parameter: selectedParameter,
            utl: spec?.utl,
            ltl: spec?.ltl,
          });
        }
      }
    },
  }), [chartOptions, selectedParameter, selectedMultigauge]);

  // Scatter plot click handler (single measurement)
  const scatterChartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          usePointStyle: true,
          boxWidth: 12,
          font: { size: 11 },
          color: "#374151",
        },
      },
      tooltip: {
        backgroundColor: "#1f2937",
        titleColor: "#f3f4f6",
        bodyColor: "#d1d5db",
        borderColor: "#374151",
        borderWidth: 1,
        padding: 10,
        callbacks: {
          label: (context) => {
            const raw = context.raw || {};
            return `Value: ${raw.y?.toFixed(4)} | Part: ${raw.part_id || 'N/A'}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: true, color: "#e5e7eb", lineWidth: 0.5 },
        ticks: { font: { size: 11 } },
        title: { display: true, text: "Sample", font: { size: 12 } },
      },
      y: {
        grid: { display: true, color: "#e5e7eb", lineWidth: 0.5 },
        ticks: { font: { size: 11 } },
        title: { display: true, text: "Value", font: { size: 12 } },
      },
    },
    onClick: (event, elements, chart) => {
      if (elements.length > 0) {
        const idx = elements[0].index;
        const item = rawDataRef.current[idx];
        if (item) {
          const spec = staticValuesMapping[selectedParameter];
          setModalData({
            chartType: 'Scatter',
            subgroupNumber: idx + 1,
            data: [item],
            multigauge: selectedMultigauge,
            parameter: selectedParameter,
            utl: spec?.utl,
            ltl: spec?.ltl,
          });
        }
      }
    },
  }), [selectedParameter, selectedMultigauge]);

  // Individual chart (I-chart) click handler
  const individualChartOptions = useMemo(() => ({
    ...chartOptions,
    onClick: (event, elements, chart) => {
      if (elements.length > 0) {
        const idx = elements[0].index;
        const item = rawDataRef.current[idx];
        if (item) {
          const spec = staticValuesMapping[selectedParameter];
          setModalData({
            chartType: 'Individual',
            subgroupNumber: idx + 1,
            data: [item],
            multigauge: selectedMultigauge,
            parameter: selectedParameter,
            utl: spec?.utl,
            ltl: spec?.ltl,
          });
        }
      }
    },
  }), [chartOptions, selectedParameter, selectedMultigauge]);

  // Moving Range chart click handler (shows the two consecutive measurements)
  const movingRangeChartOptions = useMemo(() => ({
    ...chartOptions,
    onClick: (event, elements, chart) => {
      if (elements.length > 0) {
        const idx = elements[0].index;
        if (rawDataRef.current && idx < rawDataRef.current.length - 1) {
          const item1 = rawDataRef.current[idx];
          const item2 = rawDataRef.current[idx + 1];
          if (item1 && item2) {
            const spec = staticValuesMapping[selectedParameter];
            setModalData({
              chartType: 'Moving Range',
              subgroupNumber: idx + 1,
              data: [item1, item2],
              multigauge: selectedMultigauge,
              parameter: selectedParameter,
              utl: spec?.utl,
              ltl: spec?.ltl,
            });
          }
        }
      }
    },
  }), [chartOptions, selectedParameter, selectedMultigauge]);

  const handleChartSelectionChange = useCallback((chartName) => {
    setSelectedCharts(prev => ({ ...prev, [chartName]: !prev[chartName] }));
  }, []);

  const getMetricStyle = (value) => {
    if (value < 1) return { bg: "#fef2f2", border: "#dc2626", text: "#991b1b" };
    if (value <= 1.33) return { bg: "#fefce8", border: "#ca8a04", text: "#854d0e" };
    return { bg: "#f0fdf4", border: "#16a34a", text: "#166534" };
  };

  const generatePDF = useCallback(async () => {
  if (!chartRefs.current || Object.keys(chartRefs.current).length === 0) {
    alert("No charts to download");
    return;
  }

  const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
      compress: true,
    });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const margin = 16;

  const theme = {
    primary: [23, 37, 84],
    secondary: [59, 130, 246],
    text: [31, 41, 55],
    muted: [107, 114, 128],
    border: [229, 231, 235],
    card: [249, 250, 251],
    white: [255, 255, 255],
  };

  const now = new Date();

  const formattedDateTime = `${String(now.getDate()).padStart(2, "0")}/${String(
    now.getMonth() + 1
  ).padStart(2, "0")}/${now.getFullYear()} ${String(
    now.getHours()
  ).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  const multigaugeName =
    multigaugeDisplayNames[selectedMultigauge] ||
    selectedMultigauge ||
    "-";

  const { start: effRangeStart, end: effRangeEnd } = getEffectiveDates();
  const dateRangeText = `${effRangeStart} to ${effRangeEnd}`;

  const chartEntries = Object.entries(chartRefs.current);
  const totalPages = chartEntries.length + 1;

  const addFooter = (pageNumber) => {
    doc.setDrawColor(...theme.border);

    doc.line(
      margin,
      pageHeight - 10,
      pageWidth - margin,
      pageHeight - 10
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...theme.muted);

    doc.text(
      `Confidential • SPC Analytics • Page ${pageNumber} of ${totalPages}`,
      margin,
      pageHeight - 4
    );
  };

  const drawMetricCard = (x, y, label, value) => {
    const cardWidth = 40;
    const cardHeight = 28;

    doc.setFillColor(...theme.card);
    doc.setDrawColor(...theme.border);

    doc.roundedRect(
      x,
      y,
      cardWidth,
      cardHeight,
      3,
      3,
      "FD"
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...theme.muted);

    doc.text(label, x + 5, y + 8);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(...theme.text);

    doc.text(
      String(value ?? "-"),
      x + 5,
      y + 20
    );
  };

  doc.setFillColor(...theme.primary);
  doc.rect(0, 0, pageWidth, 32, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.setTextColor(...theme.white);

  doc.text("SPC PROCESS REPORT", margin, 21);

  let y = 50;

  const addMeta = (label, value) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    doc.setTextColor(...theme.muted);
    doc.text(label, margin, y);

    doc.setTextColor(...theme.text);
    doc.text(String(value), margin + 38, y);

    y += 10;
  };

  addMeta("Generated", formattedDateTime);
  addMeta("Parameter", selectedParameter || "-");
  addMeta("Multigauge", multigaugeName);
  addMeta("Date Range", dateRangeText);

  y += 8;

  const metrics = [
    ["Cp", processControlData?.cp?.toFixed(3)],
    ["Cpk", processControlData?.cpk?.toFixed(3)],
    ["Pp", processControlData?.pp?.toFixed(3)],
    ["Ppk", processControlData?.ppk?.toFixed(3)],
    ["PIST %", processControlData?.pist_percentage],
    ["σ", processControlData?.std_dev?.toFixed(4)],
  ];

  metrics.forEach(([label, value], index) => {
    const x = margin + index * 44;

    drawMetricCard(
      x,
      y,
      label,
      value || "-"
    );
  });

  y += 42;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...theme.text);

  doc.text(
    `Max: ${
      maxValue != null
        ? maxValue.toFixed(4)
        : "-"
    }`,
    margin,
    y
  );

  doc.text(
    `Min: ${
      minValue != null
        ? minValue.toFixed(4)
        : "-"
    }`,
    margin + 60,
    y
  );

  doc.text(
    `Total Parts: ${totalParts || 0}`,
    margin + 120,
    y
  );

  addFooter(1);

  for (let i = 0; i < chartEntries.length; i++) {
    const [key, chart] = chartEntries[i];

    if (!chart) continue;

    const canvas = await html2canvas(chart, {
      scale: 2.5,
      useCORS: true,
      logging: false,
      backgroundColor: "#ffffff",
    });

    const imgData = canvas.toDataURL("image/png", 1.0);

    doc.addPage();

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(...theme.primary);

    const title = key
      .replace(/_/g, " ")
      .toUpperCase();

    doc.text(title, margin, 20);

    const frameX = margin;
    const frameY = 28;
    const frameWidth = pageWidth - margin * 2;
    const frameHeight = 160;

    doc.setDrawColor(...theme.border);

    doc.roundedRect(
      frameX,
      frameY,
      frameWidth,
      frameHeight,
      3,
      3
    );

      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;

      const widthRatio =
        (frameWidth - 8) / canvasWidth;

      const heightRatio =
        (frameHeight - 8) / canvasHeight;

      const ratio = Math.min(
        widthRatio,
        heightRatio
      );

      const finalWidth =
        canvasWidth * ratio;

      const finalHeight =
        canvasHeight * ratio;

      const imgX =
        frameX +
        (frameWidth - finalWidth) / 2;

      const imgY =
        frameY +
        (frameHeight - finalHeight) / 2;

    doc.addImage(
    imgData,
    "PNG",
    imgX,
    imgY,
    finalWidth,
    finalHeight,
    undefined,
    "FAST"
  );

  addFooter(i + 2);
}

  doc.save("SPC_Report.pdf");

}, [
  selectedMultigauge,
  selectedParameter,
  startDate,
  endDate,
  processControlData,
  maxValue,
  minValue,
  totalParts,
  multigaugeDisplayNames
]);

  const downloadCSV = useCallback(() => {
    if (!rawData.length || !selectedParameter) return;
    const spec = staticValuesMapping[selectedParameter];
    if (!spec) return;
    const utl = spec.utl;
    const ltl = spec.ltl;
    const nominal = (utl + ltl) / 2;

    let csvContent = "Sr. No.,DateTime,Value,UTL,LTL,Deviation\n";
    rawData.forEach((item, index) => {
      const ts = timeFieldName ? new Date(item[timeFieldName]).toLocaleString() : "";
      const val = item[parameterMapping[selectedParameter]];
      const deviation = val != null ? (parseFloat(val) - nominal).toFixed(4) : "";
      csvContent += `${index + 1},"${ts}",${val},${utl},${ltl},${deviation}\n`;
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "raw_data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [rawData, selectedParameter, parameterMapping, timeFieldName]);

  const cpStyle = getMetricStyle(processControlData?.cp ?? 0);
  const cpkStyle = getMetricStyle(processControlData?.cpk ?? 0);
  const ppStyle = getMetricStyle(processControlData?.pp ?? 0);
  const ppkStyle = getMetricStyle(processControlData?.ppk ?? 0);

  const chartLabels = {
    x_bar: "X-BAR", r: "R", histogram_plot: "HISTOGRAM", scatter_plot: "SCATTER", imr: "I-MR"
  };

  return (
    <div className="spc-root">
      <div className="spc-header">
        <div className="spc-title">SPC Analysis</div>
        <div className="spc-subtitle">Statistical Process Control</div>
      </div>

      <div className="spc-filters">
        <div className="filter-row">
          <div className="filter-item">
            <label className="filter-label">Multigauge</label>
            <select className="filter-select" onChange={(e) => { setSelectedMultigauge(e.target.value); setSelectedParameter(""); }} value={selectedMultigauge}>
              <option value="">Select</option>
              <option value="kln_mul_im_od">Everest Rotorshaft IM OD</option>
              <option value="kln_mul_im_pcd">Everest Rotorshaft IM PCD</option>
              <option value="kln_mul_pm_od">Everest Rotorshaft PM OD</option>
              <option value="kln_mul_pm_pcd">Everest Rotorshaft PM PCD</option>
              <option value="kln_mul_intermediate_od_grt_1">Everest Intermediate OD GRT-1</option>
              <option value="kln_mul_intermediate_od_grt_2">Everest Intermediate OD GRT-2</option>
              <option value="kln_input_mul_od">Everest Input Pinion OD</option>
              <option value="kln_input_mul_pcd">Everest Input Pinion PCD</option>
              <option value="kln_mul_w68_inter_od_grt">W68 Intermediate Assembly OD GRT</option>
              <option value="kln_w68_input_mul_od">W68 Input Pinion OD</option>
              <option value="kln_w68_input_mul_pcd">W68 Input Pinion PCD</option>
              <option value="kln_mul_w68_rotor_final_mg">W68 Rotor Shaft Final</option>
              <option value="kln_mul_4du_rotor_od">4DU Rotor Shaft OD</option>
              <option value="kln_mul_3du_input_od">3DU Input Pinion OD</option>
              <option value="kln_mul_3du_input_pcd">3DU Input Pinion PCD</option>
              <option value="kln_mul_3du_input_oiltube">3DU Input Pinion Oil Tube</option>
            </select>
          </div>
          <div className="filter-item">
            <label className="filter-label">Parameter</label>
            <select className="filter-select" value={selectedParameter} onChange={(e) => setSelectedParameter(e.target.value)}>
              <option value="">Select</option>
              {selectedMultigauge === "kln_mul_im_od" && (
                <>
                  <option value="OD1 39.0 AT L1">OD1 39.0 AT L1</option>
                  <option value="OD1 39.0 OVAL AT L1">OD1 39.0 OVAL AT L1</option>
                  <option value="OD1 39.0 AT L2">OD1 39.0 AT L2</option>
                  <option value="OD1 39.0 R/O">OD1 39.0 R/O</option>
                  <option value="OD1 39.0 TAPER">OD1 39.0 TAPER</option>
                  <option value="OD1 39.0 CYLIND">OD1 39.0 CYLIND</option>
                  <option value="OD2 45.0 AT L1">OD2 45.0 AT L1</option>
                  <option value="OD2 45.0 R/O AT L1">OD2 45.0 R/O AT L1</option>
                  <option value="OD2 45.0 AT L2">OD2 45.0 AT L2</option>
                  <option value="OD2 45.0 R/O AT L2">OD2 45.0 R/O AT L2</option>
                  <option value="OD2 45.0 AT L3">OD2 45.0 AT L3</option>
                  <option value="OD2 45.0 R/O AT L3">OD2 45.0 R/O AT L3</option>
                  <option value="OD2 45.0 TAPER">OD2 45.0 TAPER</option>
                  <option value="OD3 39.0 AT L1">OD3 39.0 AT L1</option>
                  <option value="OD3 39.0 OVAL AT L1">OD3 39.0 OVAL AT L1</option>
                  <option value="OD3 39.0 AT L2">OD3 39.0 AT L2</option>
                  <option value="OD3 39.0 R/O">OD3 39.0 R/O</option>
                  <option value="OD4 35.0">OD4 35.0</option>
                  <option value="OD4 35.0 OVAL">OD4 35.0 OVAL</option>
                  <option value="OD4 35.0 R/O">OD4 35.0 R/O</option>
                  <option value="ID1 28.5 AT L1">ID1 28.5 AT L1</option>
                  <option value="ID1 28.5 AT L2">ID1 28.5 AT L2</option>
                  <option value="ID1 28.0 OVAL">ID1 28.0 OVAL</option>
                  <option value="ID1 28.0 R/O">ID1 28.0 R/O</option>
                  <option value="ID2 28.0 AT L1">ID2 28.0 AT L1</option>
                  <option value="ID2 28.0 AT L2">ID2 28.0 AT L2</option>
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
              {selectedMultigauge === "kln_mul_pm_od" && (
                <>
                  <option value="OD1 39.0 AT L1 PM">OD1 39.0 AT L1</option>
                  <option value="OD1 39.0 OVAL AT L1 PM">OD1 39.0 OVAL AT L1</option>
                  <option value="OD1 39.0 AT L2 PM">OD1 39.0 AT L2</option>
                  <option value="OD1 39.0 R/O PM">OD1 39.0 R/O</option>
                  <option value="OD1 39.0 TAPER PM">OD1 39.0 TAPER</option>
                  <option value="OD1 39.0 CYLIND PM">OD1 39.0 CYLIND</option>
                  <option value="OD2 45.0 AT L1 PM">OD2 45.0 AT L1</option>
                  <option value="OD2 45.0 R/O AT L1 PM">OD2 45.0 R/O AT L1</option>
                  <option value="OD2 45.0 AT L2 PM">OD2 45.0 AT L2</option>
                  <option value="OD2 45.0 R/O AT L2 PM">OD2 45.0 R/O AT L2</option>
                  <option value="OD2 45.0 AT L3 PM">OD2 45.0 AT L3</option>
                  <option value="OD2 45.0 R/O AT L3 PM">OD2 45.0 R/O AT L3</option>
                  <option value="OD2 45.0 TAPER PM">OD2 45.0 TAPER</option>
                  <option value="OD3 39.0 AT L1 PM">OD3 39.0 AT L1</option>
                  <option value="OD3 OVAL AT L1 PM">OD3 OVAL AT L1</option>
                  <option value="OD3 39.0 AT L2 PM">OD3 39.0 AT L2</option>
                  <option value="OD3 39.0 R/O PM">OD3 39.0 R/O</option>
                  <option value="OD4 35.0 PM">OD4 35.0</option>
                  <option value="OD4 35.0 OVAL PM">OD4 35.0 OVAL</option>
                  <option value="OD4 35.0 R/O PM">OD4 35.0 R/O</option>
                  <option value="ID1 28.5 AT L1 PM">ID1 28.5 AT L1</option>
                  <option value="ID1 28.5 AT L2 PM">ID1 28.5 AT L2</option>
                  <option value="ID1 28.5 OVAL PM">ID1 28.5 OVAL</option>
                  <option value="ID1 28.5 R/O PM">ID1 28.5 R/O</option>
                  <option value="ID2 28.4 AT L1 PM">ID2 28.4 AT L1</option>
                  <option value="ID2 28.4 AT L2 PM">ID2 28.4 AT L2</option>
                  <option value="DIST 218.0 PM">DIST 218.0</option>
                  <option value="R/O OF FACE P27 PM">R/O OF FACE P27</option>
                  <option value="DIST1 59.0 PM">DIST1 59.0</option>
                </>
              )}
              {selectedMultigauge === "kln_mul_pm_pcd" && (
                <>
                  <option value="PCD R/O PM">PCD R/O</option>
                  <option value="DIP 22.788 PM">DIP 22.788</option>
                </>
              )}
              {(selectedMultigauge === "kln_mul_intermediate_od_grt_1" || selectedMultigauge === "kln_mul_intermediate_od_grt_2") && (
                <>
                  <option value="OD1 L1 45.015 MM">OD1 L1 45.015 MM</option>
                  <option value="OD1 L2 45.015 MM">OD1 L2 45.015 MM</option>
                  <option value="OD1 CYLINDRICITY">OD1 CYLINDRICITY</option>
                  <option value="OD2 L1 55.027 MM">OD2 L1 55.027 MM</option>
                  <option value="OD2 L2 55.027 MM">OD2 L2 55.027 MM</option>
                  <option value="OD2 L1 R/O">OD2 L1 R/O</option>
                  <option value="OD2 L2 R/O">OD2 L2 R/O</option>
                  <option value="LENGTH 118.5 MM">LENGTH 118.5 MM</option>
                  <option value="TCE 110T">TCE 110T</option>
                  <option value="TTCE 110T">TTCE 110T</option>
                  <option value="FR 110T">FR 110T</option>
                  <option value="OBD 181.320 MM">OBD 181.320 MM</option>
                  <option value="TCE 25T">TCE 25T</option>
                  <option value="TTCE 25T">TTCE 25T</option>
                  <option value="FR 25T">FR 25T</option>
                  <option value="OBD 74.130 MM">OBD 74.130 MM</option>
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
                  <option value="OD2 47.5 MM">OD2 47.5 MM</option>
                  <option value="OD3 41.8 MM">OD3 41.8 MM</option>
                  <option value="OD4 47.5 MM">OD4 47.5 MM</option>
                  <option value="SC07 OD5 L1 40.0 MM">SC07 OD5 L1 40.0 MM</option>
                  <option value="SC07 OD5 L2 40.0 MM">SC07 OD5 L2 40.0 MM</option>
                  <option value="OD5 R/O">OD5 R/O</option>
                  <option value="SC05 OD6 28.475 MM">SC05 OD6 28.475 MM</option>
                  <option value="SC06 OD6 R/O OF 28.475">SC06 OD6 R/O OF 28.475</option>
                  <option value="OD7 23.0 MM">OD7 23.0 MM</option>
                  <option value="ID2 R/O">ID2 R/O</option>
                  <option value="DIST1 31.0 MM">DIST1 31.0 MM</option>
                  <option value="DIST2 18.5 MM">DIST2 18.5 MM</option>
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
              {selectedMultigauge === "kln_mul_w68_inter_od_grt" && (
                <>
                  <option value="OD1 L1">OD1 L1</option>
                  <option value="OD1 L2">OD1 L2</option>
                  <option value="OD1 CYLINDRICITY W68">OD1 CYLINDRICITY</option>
                  <option value="OD2 L1">OD2 L1</option>
                  <option value="OD2 L2">OD2 L2</option>
                  <option value="OD2 R/O L1">OD2 R/O L1</option>
                  <option value="OD2 R/O L2">OD2 R/O L2</option>
                  <option value="LENGTH">LENGTH</option>
                  <option value="TCE 98T">TCE 98T</option>
                  <option value="TTCE 98T">TTCE 98T</option>
                  <option value="CAL FR 98T">CAL FR 98T</option>
                  <option value="CAL OBD 128.4">CAL OBD 128.4</option>
                  <option value="TCE 33T">TCE 33T</option>
                  <option value="TTCE 33T">TTCE 33T</option>
                  <option value="CAL FR 33T">CAL FR 33T</option>
                  <option value="CAL OBD 63.1">CAL OBD 63.1</option>
                </>
              )}
              {selectedMultigauge === "kln_w68_input_mul_od" && (
                <>
                  <option value="ID1 14.00">ID1 14.00</option>
                  <option value="ID1 R/O W68">ID1 R/O</option>
                  <option value="OD1 AT L1">OD1 AT L1</option>
                  <option value="OD1 AT L2">OD1 AT L2</option>
                  <option value="OD1 CYLINDRICITY W68">OD1 CYLINDRICITY</option>
                  <option value="OD2 37.5">OD2 37.5</option>
                  <option value="OD3 AT L1">OD3 AT L1</option>
                  <option value="OD3 AT L2">OD3 AT L2</option>
                  <option value="OD3 R/O">OD3 R/O</option>
                  <option value="OD4 23">OD4 23</option>
                  <option value="OD4 R/O">OD4 R/O</option>
                  <option value="OD5 18">OD5 18</option>
                  <option value="DIST 18">DIST 18</option>
                  <option value="DIST 65">DIST 65</option>
                  <option value="DIST 81">DIST 81</option>
                  <option value="R/O OF FACE (P31)">R/O OF FACE (P31)</option>
                  <option value="R/O OF FACE (P32)">R/O OF FACE (P32)</option>
                </>
              )}
              {selectedMultigauge === "kln_w68_input_mul_pcd" && (
                <>
                  <option value="TCE W68">TCE</option>
                  <option value="TTCE W68">TTCE</option>
                  <option value="FR W68">FR</option>
                  <option value="Calculated DOP 47">Calculated DOP 47</option>
                  <option value="PCD W68">PCD</option>
                  <option value="Calculated DOP 24">Calculated DOP 24</option>
                  <option value="OD 32.00 MM">OD 32.00 MM</option>
                </>
              )}
              {selectedMultigauge === "kln_mul_w68_rotor_final_mg" && (
                <>
                  <option value="ID1 L1 23.069">ID1 L1 23.069</option>
                  <option value="ID1 L2 23.069">ID1 L2 23.069</option>
                  <option value="ID R/O">ID R/O</option>
                  <option value="OD1 28.041">OD1 28.041</option>
                  <option value="OD1 R/O">OD1 R/O</option>
                  <option value="OD2 L1 30.007">OD2 L1 30.007</option>
                  <option value="OD2 L2 30.007">OD2 L2 30.007</option>
                  <option value="OD2 R/O AT L1">OD2 R/O AT L1</option>
                  <option value="OD3 L1 35.05">OD3 L1 35.05</option>
                  <option value="OD3 R/O AT L1">OD3 R/O AT L1</option>
                  <option value="OD3 L2 35.05">OD3 L2 35.05</option>
                  <option value="OD3 R/O AT L2">OD3 R/O AT L2</option>
                  <option value="OD3 L3 35.05">OD3 L3 35.05</option>
                  <option value="OD3 R/O AT L3">OD3 R/O AT L3</option>
                  <option value="OD4 L1 30.5">OD4 L1 30.5</option>
                  <option value="OD4 L2 30.5">OD4 L2 30.5</option>
                  <option value="OD4 CYLINDRICITY">OD4 CYLINDRICITY</option>
                  <option value="DIST1 47.2">DIST1 47.2</option>
                  <option value="FACE R/O OF P25">FACE R/O OF P25</option>
                  <option value="DIST2 227.8">DIST2 227.8</option>
                  <option value="SPLINE GAUGE">SPLINE GAUGE</option>
                  <option value="PCD R/O W68 Rotor">PCD R/O</option>
                  <option value="OBD 17.714">OBD 17.714</option>
                  <option value="TIMING MARK">TIMING MARK</option>
                </>
              )}
              {selectedMultigauge === "kln_mul_4du_rotor_od" && (
                <>
                  <option value="OD 127.34+/-0.1">OD 127.34+/-0.1</option>
                  <option value="SC06 30.533+0.017">SC06 30.533+0.017</option>
                  <option value="SC07 30.55 R/O 0.03">SC07 30.55 R/O 0.03</option>
                  <option value="SC08 35.002+0.009">SC08 35.002+0.009</option>
                  <option value="SC08 35.002 R/O">SC08 35.002 R/O</option>
                  <option value="SC08 35.002/35.011">SC08 35.002/35.011</option>
                  <option value="SC09 35.002 R/O 0.03">SC09 35.002 R/O 0.03</option>
                  <option value="OD3_TAPER">OD3_TAPER</option>
                  <option value="SC10 45.09/45.07">SC10 45.09/45.07</option>
                  <option value="SC11 R/O 45.08">SC11 R/O 45.08</option>
                  <option value="SC10 45.09/45.07 L2">SC10 45.09/45.07 L2</option>
                  <option value="SC10 45.09/45.07 L3">SC10 45.09/45.07 L3</option>
                  <option value="SC11R/O 45.08">SC11R/O 45.08</option>
                  <option value="OD 42.28/42.03">OD 42.28/42.03</option>
                  <option value="OD 42.03 R/O">OD 42.03 R/O</option>
                  <option value="SC03 39.55/39.45">SC03 39.55/39.45</option>
                  <option value="OD6 R/O AT L1">OD6 R/O AT L1</option>
                  <option value="SC03 39.55/39.45 L2">SC03 39.55/39.45 L2</option>
                  <option value="OD6 R/O L2">OD6 R/O L2</option>
                  <option value="OD6 TAPER">OD6 TAPER</option>
                  <option value="SC04 28.48/28.46 L1">SC04 28.48/28.46 L1</option>
                  <option value="SC05 R/O 28.46">SC05 R/O 28.46</option>
                  <option value="DIST1 53.3/53.5">DIST1 53.3/53.5</option>
                  <option value="FACE R/O2 0.03">FACE R/O2 0.03</option>
                  <option value="SC12 FACE R/O 0.02">SC12 FACE R/O 0.02</option>
                  <option value="DIST 152.88/152.04">DIST 152.88/152.04</option>
                  <option value="DIST 3.625/3.475">DIST 3.625/3.475</option>
                  <option value="DIST 202.0/202.2">DIST 202.0/202.2</option>
                  <option value="DIST 270.2/270.8">DIST 270.2/270.8</option>
                  <option value="DIST 4.9/5.1">DIST 4.9/5.1</option>
                  <option value="AXIAL R/O">AXIAL R/O</option>
                  <option value="MARKING">MARKING</option>
                </>
              )}
              {selectedMultigauge === "kln_mul_3du_input_od" && (
                <>
                  <option value="OD1 L1 40.015">OD1 L1 40.015</option>
                  <option value="OD1 L2 40.015">OD1 L2 40.015</option>
                  <option value="OD1 CYLINDRICITY 3DU">OD1 CYLINDRICITY</option>
                  <option value="OD1 TAPER">OD1 TAPER</option>
                  <option value="OD2 L1 40.015">OD2 L1 40.015</option>
                  <option value="OD2 L2 40.015">OD2 L2 40.015</option>
                  <option value="OD2 OVALITY">OD2 OVALITY</option>
                  <option value="OD2 TAPER">OD2 TAPER</option>
                  <option value="ID 28.498">ID 28.498</option>
                  <option value="ID R/O w.r.t. A-B">ID R/O w.r.t. A-B</option>
                  <option value="DIST 97.8">DIST 97.8</option>
                  <option value="LH FACE R/O">LH FACE R/O</option>
                  <option value="RH FACE R/O">RH FACE R/O</option>
                  <option value="DFCE">DFCE</option>
                  <option value="TICE">TICE</option>
                  <option value="Fr.">Fr.</option>
                  <option value="OBD 58.989">OBD 58.989</option>
                  <option value="Temperature">Temperature</option>
                </>
              )}
              {selectedMultigauge === "kln_mul_3du_input_pcd" && (
                <>
                  <option value="PCD R/O 3DU">PCD R/O</option>
                  <option value="IBD">IBD</option>
                  <option value="ID31">ID31</option>
                  <option value="R/O ID 31">R/O ID 31</option>
                  <option value="GROOVE ID  32">GROOVE ID 32</option>
                  <option value="R/O GROOVE ID 32">R/O GROOVE ID 32</option>
                </>
              )}
              {selectedMultigauge === "kln_mul_3du_input_oiltube" && (
                <>
                  <option value="OD 9.694">OD 9.694</option>
                  <option value="OD R/O">OD R/O</option>
                  <option value="Temperature OilTube">Temperature</option>
                </>
              )}
            </select>
          </div>
        </div>
        <div className="filter-row">
          <div className="filter-item">
            <label className="filter-label">Start</label>
            <input
              type="date"
              className="filter-input"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              onClick={(e) => e.currentTarget.showPicker?.()}
            />
          </div>
          <div className="filter-item">
            <label className="filter-label">End</label>
            <input
              type="date"
              className="filter-input"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate}
              onClick={(e) => e.currentTarget.showPicker?.()}
            />
          </div>
        </div>

        {dateError && <div className="error-text">{dateError}</div>}

        <div className="chart-button">
          <div className="chart-toggles">
            <span className="toggle-label">Charts:</span>
            {Object.keys(selectedCharts).map((type) => (
              <label key={type} className={`toggle-chip ${selectedCharts[type] ? 'on' : ''}`}>
                <input type="checkbox" checked={selectedCharts[type]} onChange={() => handleChartSelectionChange(type)} />
                <span>{chartLabels[type]}</span>
              </label>
            ))}
            <div className="action-buttons">
              <button className="btn-primary" onClick={applyFilters}>Generate</button>
              <button className="btn-secondary" onClick={generatePDF}>PDF</button>
              <button className="btn-csv" onClick={downloadCSV}>CSV</button>
            </div>
          </div>
        </div>
      </div>

      <div className="spc-results">
        {initialLoading && (
          <div className="loading-indicator">
            <div className="spinner"></div>
            <span>Loading...</span>
          </div>
        )}

        {!initialLoading && processControlData && (
          <>
            <div className="metrics-row">
              <div className="metric-box" style={{ background: cpStyle.bg, borderLeft: `0.3vh solid ${cpStyle.border}` }}>
                <span className="metric-label">Cp</span>
                <span className="metric-value" style={{ color: cpStyle.text }}>{processControlData.cp?.toFixed(3)}</span>
              </div>
              <div className="metric-box" style={{ background: cpkStyle.bg, borderLeft: `0.3vh solid ${cpkStyle.border}` }}>
                <span className="metric-label">Cpk</span>
                <span className="metric-value" style={{ color: cpkStyle.text }}>{processControlData.cpk?.toFixed(3)}</span>
              </div>
              <div className="metric-box" style={{ background: ppStyle.bg, borderLeft: `0.3vh solid ${ppStyle.border}` }}>
                <span className="metric-label">Pp</span>
                <span className="metric-value" style={{ color: ppStyle.text }}>{processControlData.pp?.toFixed(3)}</span>
              </div>
              <div className="metric-box" style={{ background: ppkStyle.bg, borderLeft: `0.3vh solid ${ppkStyle.border}` }}>
                <span className="metric-label">Ppk</span>
                <span className="metric-value" style={{ color: ppkStyle.text }}>{processControlData.ppk?.toFixed(3)}</span>
              </div>
              <div className="metric-box neutral">
                <span className="metric-label">PIST%</span>
                <span className="metric-value">{processControlData.pist_percentage}%</span>
              </div>
              <div className="metric-box neutral">
                <span className="metric-label">σ</span>
                <span className="metric-value">{processControlData.std_dev?.toFixed(4)}</span>
              </div>
              <div className="metric-box neutral">
                <span className="metric-label">Max</span>
                <span className="metric-value">{maxValue != null ? maxValue.toFixed(4) : "-"}</span>
              </div>
              <div className="metric-box neutral">
                <span className="metric-label">Min</span>
                <span className="metric-value">{minValue != null ? minValue.toFixed(4) : "-"}</span>
              </div>
              <div className="metric-box neutral">
                <span className="metric-label">Total</span>
                <span className="metric-value">{totalParts}</span>
              </div>
            </div>

            <div className="charts-grid">
              {selectedCharts.x_bar && chartsData?.x_bar && (
                  <div className="chart-card">
                    <div className="chart-card-header">
                      <span>X-Bar Chart</span>
                      <span className="chart-badge">n=5</span>
                    </div>
                    <div className="chart-card-body" ref={(el) => (chartRefs.current.x_bar = el)}>
                      <Line data={chartsData.x_bar} options={xBarChartOptions} />
                    </div>
                  </div>
                )}

              {selectedCharts.r && chartsData?.r && (
                <div className="chart-card">
                  <div className="chart-card-header">
                    <span>R Chart</span>
                    <span className="chart-badge">Range</span>
                  </div>
                  <div className="chart-card-body" ref={(el) => (chartRefs.current.r = el)}>
                    <Line data={chartsData.r} options={rChartOptions} />
                  </div>
                </div>
              )}

              {selectedCharts.scatter_plot && chartsData.scatter_plot && (
                <div className="chart-card">
                  <div className="chart-card-header">
                    <span>Scatter Plot</span>
                    <span className="chart-badge">Values</span>
                  </div>
                  <div className="chart-card-body" ref={(el) => (chartRefs.current.scatter_plot = el)}>
                    <Scatter data={chartsData.scatter_plot} options={scatterChartOptions} />
                  </div>
                </div>
              )}

              {selectedCharts.histogram_plot && data && (
              <div className="chart-card">
                <div className="chart-card-header">
                  <span>Histogram</span>
                  <span className="chart-badge">Distribution</span>
                </div>
                <div className="chart-card-body histogram" ref={(el) => (chartRefs.current.histogram_plot = el)}>
                  <Plot
                    data={[
                      {
                        x: data.values,
                        type: "histogram",
                        name: "Frequency",
                        marker: { color: "#3b82f6" },
                        nbinsx: data.numBins,
                      },
                      {
                        x: data.smoothXValues,
                        y: data.smoothYValues,
                        type: "scatter",
                        mode: "lines",
                        line: { color: "#ef4444", width: 2 },
                        name: "Normal",
                      },
                      {
                        x: [data.usl, data.usl],
                        y: [0, Math.max(...data.smoothYValues) * 1.1],
                        type: "scatter",
                        mode: "lines",
                        line: { color: "#10b981", width: 2, dash: "dot" },
                        name: `USL ${data.usl?.toFixed(3)}`,
                      },
                      {
                        x: [data.lsl, data.lsl],
                        y: [0, Math.max(...data.smoothYValues) * 1.1],
                        type: "scatter",
                        mode: "lines",
                        line: { color: "#10b981", width: 2, dash: "dot" },
                        name: `LSL ${data.lsl?.toFixed(3)}`,
                      },
                      {
                        x: [data.cl, data.cl],
                        y: [0, Math.max(...data.smoothYValues) * 1.1],
                        type: "scatter",
                        mode: "lines",
                        line: { color: "#f59e0b", width: 2, dash: "dash" },
                        name: `Mean ${data.cl?.toFixed(3)}`,
                      },
                    ]}
                    layout={{
                      xaxis: { title: "Value", gridcolor: "#e5e7eb", zeroline: false },
                      yaxis: { title: "Freq", gridcolor: "#e5e7eb", zeroline: false },
                      bargap: 0.05,
                      legend: { orientation: "h", y: 1.15, font: { size: 10 } },
                      plot_bgcolor: "#fafafa",
                      paper_bgcolor: "#fff",
                      margin: { t: 15, r: 15, b: 40, l: 45 },
                    }}
                    config={{ displayModeBar: false, responsive: true }}
                    style={{ width: "100%", height: "100%" }}
                  />
                </div>
              </div>
            )}

              {selectedCharts.imr && chartsData.individualChart && chartsData.movingRangeChart && (
                <>
                  <div className="chart-card">
                    <div className="chart-card-header">
                      <span>I-Chart</span>
                      <span className="chart-badge">Individual</span>
                    </div>
                    <div className="chart-card-body" ref={(el) => { if (el) chartRefs.current.imr = el; }}>
                      <Line data={chartsData.individualChart} options={individualChartOptions} />
                    </div>
                  </div>
                  <div className="chart-card">
                    <div className="chart-card-header">
                      <span>MR-Chart</span>
                      <span className="chart-badge">Moving Range</span>
                    </div>
                    <div className="chart-card-body" ref={(el) => { if (el) chartRefs.current.mr = el; }}>
                      <Line data={chartsData.movingRangeChart} options={movingRangeChartOptions} />
                    </div>
                  </div>
                </>
              )}
            </div>
          </>
        )}

        {rawData.length > 0 && selectedParameter && (
              <div className="raw-data-section">
                <div className="raw-data-header">
                  <span>Raw Data</span>
                  <span className="raw-data-count">{rawData.length} entries</span>
                </div>
                <div className="raw-data-table-wrapper">
                  <table className="raw-data-table">
                    <thead>
                      <tr>
                        <th>Sr. No.</th>
                        <th>Date & Time</th>
                        <th>Value</th>
                        <th>UTL</th>
                        <th>LTL</th>
                        <th>Deviation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rawData.map((item, idx) => {
                        const val = item[parameterMapping[selectedParameter]];
                        const spec = staticValuesMapping[selectedParameter];
                        const utl = spec.utl;
                        const ltl = spec.ltl;
                        const nominal = (utl + ltl) / 2;
                        const deviation = val != null ? (parseFloat(val) - nominal).toFixed(4) : "-";
                        const dateTime = timeFieldName ? new Date(item[timeFieldName]).toLocaleString() : "";
                        return (
                          <tr key={idx}>
                            <td>{idx + 1}</td>
                            <td>{dateTime}</td>
                            <td>{val != null ? parseFloat(val).toFixed(4) : "-"}</td>
                            <td>{utl}</td>
                            <td>{ltl}</td>
                            <td>{deviation}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

        {isSubmitted && isNoDataAvailable && !initialLoading && (
          <div className="empty-message">
            <span>No data available for selected criteria</span>
            <span className="empty-hint">Try different parameters or date range</span>
          </div>
        )}
      </div>

      {/* Modal for subgroup / measurement details */}
      {modalData && (
          <div
            className="traceability-modal-overlay"
            onClick={() => setModalData(null)}
          >
            <div
              className="traceability-modal"
              onClick={(e) => e.stopPropagation()}
            >

              <div className="modal-header">

                <div className="modal-header-top">

                  <div className="modal-title-section">
                    <span className="modal-badge">
                      {modalData.chartType === 'X-bar' || modalData.chartType === 'R' ? `Subgroup ${modalData.subgroupNumber}` :
                       modalData.chartType === 'Moving Range' ? `Range ${modalData.subgroupNumber}` :
                       `Point ${modalData.subgroupNumber}`}
                    </span>

                    <h2 className="modal-title">
                      {modalData.chartType === 'X-bar' ? 'X-bar Chart Details' :
                       modalData.chartType === 'R' ? 'R Chart Details' :
                       modalData.chartType === 'Individual' ? 'I-Chart Details' :
                       modalData.chartType === 'Moving Range' ? 'MR Chart Details' :
                       modalData.chartType === 'Scatter' ? 'Scatter Plot Details' : 'Details'}
                    </h2>
                  </div>

                  <button
                    className="modal-close-btn"
                    onClick={() => setModalData(null)}
                  >
                    &times;
                  </button>

                </div>

                <div className="modal-info-grid">

                  <div className="info-card">
                    <span className="info-label">Multigauge</span>
                    <span className="info-value">
                      {multigaugeDisplayNames[modalData.multigauge] ||
                        modalData.multigauge}
                    </span>
                  </div>

                  <div className="info-card">
                    <span className="info-label">Parameter</span>
                    <span className="info-value">
                      {modalData.parameter}
                    </span>
                  </div>

                  <div className="info-card info-card-highlight">
                    <span className="info-label">UTL</span>
                    <span className="info-value">{modalData.utl}</span>
                  </div>

                  <div className="info-card info-card-highlight">
                    <span className="info-label">LTL</span>
                    <span className="info-value">{modalData.ltl}</span>
                  </div>

                </div>

              </div>

              <div className="modal-body">

                <table className="inspection-table">

                  <thead>
                      <tr>
                          <th className="col-index">#</th>
                          <th className="col-serial">Part Serial No.</th>
                          <th className="col-time">Timestamp</th>
                          <th className="col-value">Actual Value</th>
                          <th className="col-dev">Deviation</th>
                      </tr>
                  </thead>

                  <tbody>
                    {modalData.data.map((item, i) => {
                      const val =
                        item[parameterMapping[modalData.parameter]];

                      const nom =
                        (parseFloat(modalData.utl) +
                          parseFloat(modalData.ltl)) /
                        2;

                      const dev =
                        val != null ? parseFloat(val) - nom : null;

                      const devStr =
                        dev != null
                          ? (dev >= 0 ? "+" : "") + dev.toFixed(4)
                          : "-";

                      return (
                        <tr key={i}>
                          <td className="table-index">{i + 1}</td>

                          <td className="table-serial">
                            {item.part_nbr || "N/A"}
                          </td>

                          <td className="table-timestamp">
                            {timeFieldName
                              ? new Date(
                                  item[timeFieldName]
                                ).toLocaleString()
                              : ""}
                          </td>

                          <td className="table-number">
                            {val != null
                              ? parseFloat(val).toFixed(4)
                              : "-"}
                          </td>

                          <td
                            className={`table-number ${
                              dev > 0
                                ? "value-positive"
                                : dev < 0
                                ? "value-negative"
                                : ""
                            }`}
                          >
                            {devStr}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>

                </table>

              </div>

              <div className="modal-footer">
                <span className="record-count">
                  {modalData.data.length} Record{modalData.data.length !== 1 ? 's' : ''}
                </span>

                <button
                  className="modal-close-action"
                  onClick={() => setModalData(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
    </div>
  );
};

export default SPCpage;