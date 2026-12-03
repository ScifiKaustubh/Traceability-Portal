import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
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

const parseDateFromItem = (item) => {
  // time_stamp_display is the CONVERT(...,121) full-time string added to the
  // box views so the time isn't truncated to a date. Prefer it for display;
  // fall back to the raw datetime fields. Sorting/filtering still uses the real
  // datetime server-side, so this only affects what's shown.
  const candidates = [item.time_stamp_display, item.date_time_display, item.date_time, item.time_stamp];
  for (const raw of candidates) {
    if (!raw) continue;
    // "2026-07-28 08:15:21.187" -> replace space with T so all browsers parse it.
    const normalized = typeof raw === "string" ? raw.trim().replace(" ", "T") : raw;
    const d = new Date(normalized);
    if (!isNaN(d.getTime())) return d;
    const num = Number(raw);
    if (!isNaN(num)) {
      const dNum = new Date(num);
      if (!isNaN(dNum.getTime())) return dNum;
    }
  }
  return null;
};

const part = {
  IM_LINE: "kln_im_pm_part_master",
  PM_LINE: "kln_im_pm_part_master",
  INTERMEDIATE_LINE: "kln_intermediate_part_master",
  INPUT_PINION_LINE: "kln_input_pinion_part_master",
  W68_INTERMEDIATE_ASSEMBLY: "kln_w68_interinput_part_master",
  W68_INPUT_PINION: "kln_w68_interinput_part_master",
  W68_ROTOR_SHAFT: "kln_w68_interinput_part_master",
  "4DU_ROTOR_SHAFT": "kln_4du_rotor_part_master",
  "3DU_INPUT_PINION": "kln_3du_input_part_master",
  IRONMAN_ROTOR_SHAFT: "kln_ironman_part_master",
};

const line = {
  IM_LINE: "kln_im_pm_box_master",
  PM_LINE: "kln_pm_box_master",
  INTERMEDIATE_LINE: "kln_intermediate_box_master",
  INPUT_PINION_LINE: "kln_input_pinion_box_master",
  W68_INTERMEDIATE_ASSEMBLY: "kln_w68_inter_input_box_master",
  W68_INPUT_PINION: "kln_w68_inputpinion_box_master",
  W68_ROTOR_SHAFT: "kln_w68_rotor_box_master",
  "4DU_ROTOR_SHAFT": "kln_4du_rotor_box_master",
  "3DU_INPUT_PINION": "kln_3du_input_box_master",
  IRONMAN_ROTOR_SHAFT: "kln_ironman_box_master",
};

// Ironman Rotor Shaft multigauge views (two gauges: ID and PCD)
const IRONMAN_ID_VIEW = "kln_mul_ironman_id";
const IRONMAN_PCD_VIEW = "kln_mul_ironman_pcd";

// Lines whose measurements can come from ONE database view that joins the parts of a box with their newest ACCEPT measurements
// (see export_remote_views.sql). The view has the columns box_id, part_id and, for every tab, <prefix>time_stamp and <prefix>d1,
// <prefix>d2 ... Without the view, or when it has no row for some part of the box, the export works the way it did before.
const EXPORT_VIEWS = {
  [line.W68_INPUT_PINION]: { view: "kln_w68_input_export", tabs: { OD: "od_", PCD: "pcd_" } },
  [line.W68_INTERMEDIATE_ASSEMBLY]: { view: "kln_w68_inter_export", tabs: { OD_GRT: "od_grt_" } },
  [line.IM_LINE]: { view: "kln_everest_im_export", tabs: { OD: "od_", PCD: "pcd_" } },
  [line.PM_LINE]: { view: "kln_everest_pm_export", tabs: { OD: "od_", PCD: "pcd_" } },
  [line.INPUT_PINION_LINE]: { view: "kln_everest_input_export", tabs: { OD: "od_", PCD: "pcd_" } },
  [line.INTERMEDIATE_LINE]: { view: "kln_everest_inter_export", tabs: { OD: "od_" } },
  [line.W68_ROTOR_SHAFT]: { view: "kln_w68_rotor_export", tabs: { Final_MG: "final_mg_" } },
  [line["4DU_ROTOR_SHAFT"]]: { view: "kln_4du_rotor_export", tabs: { OD: "od_" } },
  [line["3DU_INPUT_PINION"]]: { view: "kln_3du_input_export", tabs: { Final_OD: "final_od_", Final_PCD: "final_pcd_", Final_OilTube: "final_oiltube_" } },
  [line.IRONMAN_ROTOR_SHAFT]: { view: "kln_ironman_rotor_export", tabs: { ID: "id_", PCD: "pcd_" } },
};
// A view that is not fast must never make the export slower than it was: the page waits at most EXPORT_VIEW_BUDGET_MS for it. If it
// is slower, or fails, the export goes on without it and the view is not asked again for EXPORT_VIEW_PAUSE_MS.
const EXPORT_VIEW_BUDGET_MS = 8000;
const EXPORT_VIEW_PAUSE_MS = 10 * 60 * 1000;
const exportViewPausedUntil = {};          // by view name

// Maps a lineFilter value to the `line` discriminator column exposed by
// vw_process_traceability (kln_process_traceability). Only lines that are
// actually covered by the unified view should appear here. Rotor Shaft
// (W68 / 4DU) is intentionally left out until vw_rotor_traceability exists.
const traceabilityLineMap = {
  [line.W68_INTERMEDIATE_ASSEMBLY]: "W68",
  [line.INTERMEDIATE_LINE]: "Everest",
  [line.W68_INPUT_PINION]: "W68",
  [line.INPUT_PINION_LINE]: "Everest",
  [line["3DU_INPUT_PINION"]]: "3DU",
};

// Maps lineFilter -> which part-master collection + timestamp column to query
// for "the next part by timestamp" (used by the Heat Treatment modal's
// Next Part button). W68_INTERMEDIATE_ASSEMBLY / W68_INPUT_PINION /
// W68_ROTOR_SHAFT all share one physical table (kln_w68_interinput_part_master),
// so those need the extra part_name filter to stay within the same part type.
//
// CONFIRMED column names (from schema you shared earlier): W68 tables use
// time_stamp; INTERMEDIATE_PART_MASTER / INPUT_PINION_PART_MASTER use
// date_time; THREE_DU_PART_MASTER / FOUR_DU_PACKED_PART_MASTER use time_stamp.
// UNCONFIRMED: IM_LINE / PM_LINE (kln_im_pm_part_master) — I've never seen
// that table's columns, so "time_stamp" below is a guess. Tell me the real
// column name if Next Part doesn't work for those two lines.
const nextPartLookupConfig = {
  [line.IM_LINE]: { collection: part.IM_LINE, timestampField: "time_stamp", partNameFilter: null },
  [line.PM_LINE]: { collection: part.PM_LINE, timestampField: "time_stamp", partNameFilter: null },
  [line.INTERMEDIATE_LINE]: { collection: part.INTERMEDIATE_LINE, timestampField: "date_time", partNameFilter: null },
  [line.INPUT_PINION_LINE]: { collection: part.INPUT_PINION_LINE, timestampField: "date_time", partNameFilter: null },
  [line.W68_INTERMEDIATE_ASSEMBLY]: { collection: part.W68_INTERMEDIATE_ASSEMBLY, timestampField: "time_stamp", partNameFilter: "INTERMEDIATE_ASSEMBLY" },
  [line.W68_INPUT_PINION]: { collection: part.W68_INPUT_PINION, timestampField: "time_stamp", partNameFilter: "INPUT_PINION" },
  [line.W68_ROTOR_SHAFT]: { collection: part.W68_ROTOR_SHAFT, timestampField: "time_stamp", partNameFilter: "ROTOR_SHAFT" },
  [line["4DU_ROTOR_SHAFT"]]: { collection: part["4DU_ROTOR_SHAFT"], timestampField: "time_stamp", partNameFilter: null },
  [line["3DU_INPUT_PINION"]]: { collection: part["3DU_INPUT_PINION"], timestampField: "time_stamp", partNameFilter: null },
};

const SearchType = {
  DEFAULT: "",
  BOX_ID: "box_id",
  LP_NO: "lp_no",
  SHIPMENT_NO: "shipment_no",
  PART_ID: "part_id",
};
const FILE_API = "https://ktflkhedcesrv.kalyanicorp.com/internal/trac_cnc_documents";
// Dedicated HT-report file service (ht_report_server.py). Contact Elements owns
// the site root and 403s raw file paths, so HT report files on disk are served
// through this separate endpoint, which finds the single file in the dated
// folder and streams it inline for preview.
const HT_REPORT_API = "https://ktflkhedcesrv.kalyanicorp.com:8090/ht-report";

const DOC_TYPE_MAP = {
  "Raw Material":     "rm_report",
  "Forging Report":   "forging",
  "CNC Blank Report": "pdf",
};
const DIMENSION_FIELDS = {
  [line.IM_LINE]: {
    OD: [
      "d1","d2","d3","d4","d5","d6","d7","d8","d9","d10","d11","d12","d13","d14",
      "d15","d16","d17","d18","d19","d20","d21","d22","d23","d24","d25","d26","d27","d28","d29"
    ],
    PCD: ["d1","d2"],
  },
  [line.PM_LINE]: {
    OD: [
      "d1","d2","d3","d4","d5","d6","d7","d8","d9","d10",
      "d11","d12","d13","d14","d15","d16","d17","d18","d19","d20",
      "d21","d22","d23","d24","d25","d26","d27","d28","d29"
    ],
    PCD: ["d1","d2"],
  },
  [line.INTERMEDIATE_LINE]: {
    OD: [
      "d1","d2","d3","d4","d5","d6","d7","d8","d9","d10",
      "d11","d12","d13","d14","d15","d16"
    ],
  },
  [line.INPUT_PINION_LINE]: {
    OD: [
      "d1","d2","d3","d4","d5","d6","d7","d8","d9","d10",
      "d11","d12","d13","d14","d15","d17","d18","d19","d20",
      "d21","d22","d23","d24","d25","d26"
    ],
    PCD: ["d1","d2","d3","d4","d5","d6","d7"],
  },
  [line.W68_INTERMEDIATE_ASSEMBLY]: {
    OD_GRT: [
      "d1","d2","d3","d4","d5","d6","d7","d8","d9","d10",
      "d11","d12","d13","d14","d15","d16", "d17", "d18"
    ],
  },
  [line.W68_INPUT_PINION]: {
    OD: [
      "d1","d2","d3","d4","d5","d6","d7","d8","d9","d10",
      "d11","d12","d13","d14","d15","d16","d17"
    ],
    PCD: ["d1","d2","d3","d4","d5","d6","d7"],
  },
  [line.W68_ROTOR_SHAFT]: {
    Final_MG: [
      "d1","d2","d3","d4","d5","d6","d7","d8","d9","d10",
      "d11","d12","d13","d14","d15","d16","d17","d18","d19","d20",
      "d21","d22","d23","d24"
    ],
  },
  [line["4DU_ROTOR_SHAFT"]]: {
    OD: [
      "d1","d2","d3","d4","d5","d6","d7","d8","d9","d10",
      "d11","d12","d13","d14","d15","d16","d17","d18","d19","d20",
      "d21","d22","d28","d29","d30","d31","d32","d33","d34","d35",
      "d37","d38"
    ],
  },
  [line["3DU_INPUT_PINION"]]: {
    Final_OD: [
      "d1","d2","d3","d4","d5","d6","d7","d8","d10",
      "d11","d12","d13","d14","d15","d16","d17","d18"
    ],
    Final_PCD: ["d1","d2","d3","d4","d5","d6"],
    Final_OilTube: ["d1","d2"],
  },
  // Ironman Rotor Shaft: column dN = channel N of the gauge (channels 6, 13 and 23 are not used)
  [line.IRONMAN_ROTOR_SHAFT]: {
    ID: [
      "d1","d2","d3","d4","d5","d7","d8","d9","d10","d11",
      "d12","d14","d15","d16","d17","d18","d19","d20","d21","d22",
      "d24","d25","d26","d27","d28","d29","d30","d31"
    ],
    PCD: ["d1","d2"],
  },
};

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
      { dimensionName: "ID1 28.5 AT L1", utl: "28.5000", ltl: "28.4850" },
      { dimensionName: "ID1 28.5 AT L2", utl: "28.5000", ltl: "28.4850" },

      { dimensionName: "ID1 28.0 OVAL", utl: "0.0100", ltl: "0.0000" },
      { dimensionName: "ID1 28.0 R/O", utl: "0.0200", ltl: "0.0000" },
      { dimensionName: "ID2 28.0 AT L1", utl: "28.4520", ltl: "28.4000" },
      { dimensionName: "ID2 28.0 AT L2", utl: "28.4520", ltl: "28.4000" },
      { dimensionName: "DIST2 65.9", utl: "66.2000", ltl: "65.6000" },
      { dimensionName: "R/O OF FACE P27", utl: "0.0200", ltl: "0.0000" },
      { dimensionName: "DIST1 170.0", utl: "170.0800", ltl: "169.9200" },
    ],
    PCD: [
      { dimensionName: "PCD R/O", utl: "0.1000", ltl: "0.0000" },
      { dimensionName: "DIP 22.788", utl: "-22.8070", ltl: "-22.8260" },
    ],
  },
  [line.PM_LINE]: {
    OD: [
      { dimensionName: "OD1 39.0 AT L1", utl: "39.0500", ltl: "38.9500" },
      { dimensionName: "OD1 39.0 OVAL AT L1", utl: "0.0100", ltl: "0.0000" },
      { dimensionName: "OD1 39.0 AT L2", utl: "39.0500", ltl: "38.9500" },
      { dimensionName: "OD1 39.0 R/O", utl: "0.0200", ltl: "0.0000" },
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
      { dimensionName: "OD3 OVAL AT L1", utl: "0.0200", ltl: "0.0000" },
      { dimensionName: "OD3 39.0 AT L2", utl: "39.0110", ltl: "39.0020" },
      { dimensionName: "OD3 39.0 R/O", utl: "0.0300", ltl: "0.0000" },
      { dimensionName: "OD4 35.0", utl: "35.0500", ltl: "35.0330" },
      { dimensionName: "OD4 35.0 OVAL", utl: "0.0200", ltl: "0.0000" },
      { dimensionName: "OD4 35.0 R/O", utl: "0.0300", ltl: "0.0000" },
      { dimensionName: "ID1 28.5 AT L1", utl: "28.5050", ltl: "28.4850" },
      { dimensionName: "ID1 28.5 AT L2", utl: "28.5050", ltl: "28.4850" },
      { dimensionName: "ID1 28.5 OVAL", utl: "0.0200", ltl: "0.0000" },
      { dimensionName: "ID1 28.5 R/O", utl: "0.0200", ltl: "0.0000" },
      { dimensionName: "ID2 28.4 AT L1", utl: "28.4520", ltl: "28.4000" },
      { dimensionName: "ID2 28.4 AT L2", utl: "28.4520", ltl: "28.4000" },
      { dimensionName: "DIST 218.0", utl: "218.1800", ltl: "218.0200" },
      { dimensionName: "R/O OF FACE P27", utl: "0.200", ltl: "0.0000" },
      { dimensionName: "DIST1 59.0", utl: "59.3000", ltl: "58.7000" },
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
      { dimensionName: "R/O FC C P24", utl: "0.030", ltl: "0.0000" },
    ],
    PCD: [
      { dimensionName: "TCE", utl: "0.0230", ltl: "0.0000" },
      { dimensionName: "TTCE", utl: "0.0065", ltl: "0.0000" },
      { dimensionName: "FR", utl: "0.0150", ltl: "0.0000" },
      { dimensionName: "Calculated DOP", utl: "52.6750", ltl: "52.6290" },
      { dimensionName: "PCD", utl: "0.0450", ltl: "0.0000" },
      { dimensionName: "Calculated DOP", utl: "29.3590", ltl: "29.2950" },
      { dimensionName: "OD 41.4 MM", utl: "42.0000", ltl: "41.6000" },
    ],
  },
  [line.W68_INTERMEDIATE_ASSEMBLY]: {
    OD_GRT: [
      { dimensionName: "OD1 L1", utl: "40.5350", ltl: "40.5270" },
      { dimensionName: "OD1 L2", utl: "40.5350", ltl: "40.5270" },
      { dimensionName: "OD1 CYLINDRICITY", utl: "0.0100", ltl: "0.0000" },
      { dimensionName: "OD2 L1", utl: "40.5310", ltl: "40.5230" },
      { dimensionName: "OD2 L2", utl: "40.5310", ltl: "40.5230" },
      { dimensionName: "OD2 R/O L1", utl: "0.010", ltl: "0.0000" },
      { dimensionName: "OD2 R/O L2", utl: "0.010", ltl: "0.0000" },
      { dimensionName: "LENGTH", utl: "80.5230", ltl: "80.4750" },
      { dimensionName: "TCE 98T", utl: "0.0340", ltl: "0.0000" },
      { dimensionName: "TTCE 98T", utl: "0.0065", ltl: "0.0000" },
      { dimensionName: "CAL FR 98T", utl: "0.0200", ltl: "0.0000" },
      { dimensionName: "CAL OBD 128.4", utl: "138.4730", ltl: "138.4040" },
      { dimensionName: "TCE 33T", utl: "0.0310", ltl: "0.0000" },
      { dimensionName: "TTCE 33T", utl: "0.0095", ltl: "0.0000" },
      { dimensionName: "CAL FR 33T", utl: "0.0150", ltl: "0.0000" },
      { dimensionName: "CAL OBD 63.1", utl: "63.1610", ltl: "63.1120" },
      { dimensionName: "DIST 22.0", utl: "22.3000", ltl: "21.7000" },
      { dimensionName: "DIST 102.5", utl: "102.6000", ltl: "102.4000" },
    ],
  },
  [line.W68_INPUT_PINION]: {
    OD: [
      { dimensionName: "ID1 14.00", utl: "14.2000", ltl: "13.8000" },
      { dimensionName: "ID1 R/O", utl: "0.3000", ltl: "0.0000" },
      { dimensionName: "OD1 AT L1", utl: "30.0330", ltl: "30.0250" },
      { dimensionName: "OD1 AT L2", utl: "30.0330", ltl: "30.0250" },
      { dimensionName: "OD1 CYLINDRICITY", utl: "0.0100", ltl: "0.0000" },
      { dimensionName: "OD2 37.5", utl: "37.6000", ltl: "37.4000" },
      { dimensionName: "OD3 AT L1", utl: "30.0240", ltl: "30.0180" },
      { dimensionName: "OD3 AT L2", utl: "30.0240", ltl: "30.0180" },
      { dimensionName: "OD3 R/O", utl: "0.0100", ltl: "0.0000" },
      { dimensionName: "OD4 23", utl: "23.0550", ltl: "23.0470" },
      { dimensionName: "OD4 R/O", utl: "0.0100", ltl: "0.0000" },
      { dimensionName: "OD5 18", utl: "19.1000", ltl: "18.9000" },
      { dimensionName: "DIST 18", utl: "18.2000", ltl: "17.8000" },
      { dimensionName: "DIST 65", utl: "65.8300", ltl: "65.7700" },
      { dimensionName: "DIST 81", utl: "81.8500", ltl: "81.7500" },
      { dimensionName: "R/O OF FACE (P31)", utl: "0.0300", ltl: "0.0000" },
      { dimensionName: "R/O OF FACE (P32)", utl: "0.0300", ltl: "0.0000" },
    ],
    PCD: [
      { dimensionName: "TCE", utl: "0.0230", ltl: "0.0000" },
      { dimensionName: "TTCE", utl: "0.0065", ltl: "0.0000" },
      { dimensionName: "FR", utl: "0.0150", ltl: "0.0000" },
      { dimensionName: "Calculated DOP 47", utl: "47.8380", ltl: "47.7910" },
      { dimensionName: "PCD", utl: "0.0500", ltl: "0.0000" },
      { dimensionName: "Calculated DOP 24", utl: "24.0380", ltl: "23.9750" },
      { dimensionName: "OD 32.00 MM", utl: "32.3000", ltl: "31.7000" },
    ],
  },
  [line.W68_ROTOR_SHAFT]: {
    Final_MG: [
      { dimensionName: "ID1 L1 23.069", utl: "23.074", ltl: "23.064" },
      { dimensionName: "ID1 L2 23.069", utl: "23.074", ltl: "23.064" },
      { dimensionName: "ID R/O", utl: "0.010", ltl: "0.000" },
      { dimensionName: "OD1 28.041", utl: "28.043", ltl: "28.028" },
      { dimensionName: "OD1 R/O", utl: "0.030", ltl: "0.000" },
      { dimensionName: "OD2 L1 30.007", utl: "30.013", ltl: "30.002" },
      { dimensionName: "OD2 L2 30.007", utl: "30.013", ltl: "30.002" },
      { dimensionName: "OD2 R/O AT L1", utl: "0.030", ltl: "0.000" },
      { dimensionName: "OD3 L1 35.05", utl: "35.060", ltl: "35.040" },
      { dimensionName: "OD3 R/O AT L1", utl: "0.030", ltl: "0.000" },
      { dimensionName: "OD3 L2 35.05", utl: "35.060", ltl: "35.040" },
      { dimensionName: "OD3 R/O AT L2", utl: "0.030", ltl: "0.000" },
      { dimensionName: "OD3 L3 35.05", utl: "35.060", ltl: "35.040" },
      { dimensionName: "OD3 R/O AT L3", utl: "0.030", ltl: "0.000" },
      { dimensionName: "OD4 L1 30.5", utl: "30.510", ltl: "30.490" },
      { dimensionName: "OD4 L2 30.5", utl: "30.510", ltl: "30.490" },
      { dimensionName: "OD4 CYLINDRICITY", utl: "0.010", ltl: "0.000" },
      { dimensionName: "DIST1 47.2", utl: "47.500", ltl: "46.900" },
      { dimensionName: "FACE R/O OF P25", utl: "0.030", ltl: "0.000" },
      { dimensionName: "DIST2 227.8", utl: "227.880", ltl: "227.720" },
      { dimensionName: "SPLINE GAUGE", utl: "1.000", ltl: "0.001" },
      { dimensionName: "PCD R/O", utl: "0.035", ltl: "0.000" },
      { dimensionName: "OBD 17.714", utl: "17.753", ltl: "17.675" },
      { dimensionName: "TIMING MARK", utl: "1.000", ltl: "0.001" },
    ],
  },
  [line["4DU_ROTOR_SHAFT"]]: {
    OD: [
      { dimensionName: "OD 127.34+/-0.1", utl: "27.4400", ltl: "27.2400" },
      { dimensionName: "SC06 30.533+0.017", utl: "30.5500", ltl: "30.5330" },
      { dimensionName: "SC07 30.55 R/O 0.03", utl: "0.0300", ltl: "0.0000" },
      { dimensionName: "SC08 35.002+0.009", utl: "35.0110", ltl: "35.0020" },
      { dimensionName: "SC08 35.002 R/O", utl: "0.0300", ltl: "0.0000" },
      { dimensionName: "SC08 35.002/35.011", utl: "35.0110", ltl: "35.0020" },
      { dimensionName: "SC09 35.002 R/O 0.03", utl: "0.0300", ltl: "0.0000" },
      { dimensionName: "OD3_TAPER", utl: "0.0050", ltl: "0.0000" },
      { dimensionName: "SC10 45.09/45.07", utl: "45.090", ltl: "45.0700" },
      { dimensionName: "SC11 R/O 45.08", utl: "0.0300", ltl: "0.0000" },
      { dimensionName: "SC10 45.09/45.07 L2", utl: "45.0900", ltl: "45.0700" },
      { dimensionName: "SC10 45.09/45.07 L3", utl: "45.0900", ltl: "45.0700" },
      { dimensionName: "SC11R/O 45.08", utl: "0.0300", ltl: "0.0000" },
      { dimensionName: "OD 42.28/42.03", utl: "42.2800", ltl: "42.0300" },
      { dimensionName: "OD 42.03 R/O", utl: "0.1000", ltl: "0.0000" },
      { dimensionName: "SC03 39.55/39.45", utl: "39.5500", ltl: "39.4500" },
      { dimensionName: "OD6 R/O AT L1", utl: "0.0100", ltl: "0.0000" },
      { dimensionName: "SC03 39.55/39.45 L2", utl: "39.5500", ltl: "39.4500" },
      { dimensionName: "OD6 R/O L2", utl: "0.0100", ltl: "0.0000" },
      { dimensionName: "OD6 TAPER", utl: "0.0100", ltl: "0.0000" },
      { dimensionName: "SC04 28.48/28.46 L1", utl: "28.4800", ltl: "28.4600" },
      { dimensionName: "SC05 R/O 28.46", utl: "0.0100", ltl: "0.0000" },
      { dimensionName: "DIST1 53.3/53.5", utl: "53.5000", ltl: "53.3000" },
      { dimensionName: "FACE R/O2 0.03", utl: "0.0300", ltl: "0.0000" },
      { dimensionName: "SC12 FACE R/O 0.02", utl: "0.0200", ltl: "0.0000" },
      { dimensionName: "DIST 152.88/152.04", utl: "153.0400", ltl: "152.8800" },
      { dimensionName: "DIST 3.625/3.475", utl: "3.6250", ltl: "3.4750" },
      { dimensionName: "DIST 202.0/202.2", utl: "202.2000", ltl: "202.0000" },
      { dimensionName: "DIST 270.2/270.8", utl: "270.8000", ltl: "270.2000" },
      { dimensionName: "DIST 4.9/5.1", utl: "5.1000", ltl: "4.9000" },
      { dimensionName: "AXIAL R/O", utl: "0.0200", ltl: "0.0000" },
      { dimensionName: "MARKING", utl: "1.000", ltl: "0.0000" },
    ],
  },
  [line["3DU_INPUT_PINION"]]: {
    Final_OD: [
      { dimensionName: "OD1 L1 40.015", utl: "40.0200", ltl: "40.0090" },
      { dimensionName: "OD1 L2 40.015", utl: "40.0200", ltl: "40.0090" },
      { dimensionName: "OD1 CYLINDRICITY", utl: "0.0100", ltl: "0.0000" },
      { dimensionName: "OD1 TAPER", utl: "0.0050", ltl: "0.0000" },
      { dimensionName: "OD2 L1 40.015", utl: "40.0200", ltl: "40.0090" },
      { dimensionName: "OD2 L2 40.015", utl: "40.0200", ltl: "40.0090" },
      { dimensionName: "OD2 OVALITY", utl: "0.0100", ltl: "0.0000" },
      { dimensionName: "OD2 TAPER", utl: "0.0050", ltl: "0.0000" },
      { dimensionName: "ID 28.498", utl: "28.5030", ltl: "28.4930" },
      { dimensionName: "ID R/O w.r.t. A-B", utl: "0.0100", ltl: "0.0000" },
      { dimensionName: "DIST 97.8", utl: "97.8300", ltl: "97.7700" },
      { dimensionName: "LH FACE R/O", utl: "0.0300", ltl: "0.0000" },
      { dimensionName: "RH FACE R/O", utl: "0.0300", ltl: "0.0000" },
      { dimensionName: "DFCE", utl: "0.0350", ltl: "0.0000" },
      { dimensionName: "TICE", utl: "0.0100", ltl: "0.0000" },
      { dimensionName: "Fr.", utl: "0.0150", ltl: "0.0000" },
      { dimensionName: "OBD 58.989", utl: "59.0130", ltl: "58.9650" },
//       { dimensionName: "Temperature", utl: "24.0", ltl: "20.0" },
    ],
    Final_PCD: [
      { dimensionName: "PCD R/O", utl: "0.0350", ltl: "0.0000" },
      { dimensionName: "IBD", utl: "-22.7500", ltl: "-22.8260" },
      { dimensionName: "ID31", utl: "31.0200", ltl: "30.9800" },
      { dimensionName: "R/O ID 31", utl: "0.1000", ltl: "0.0000" },
      { dimensionName: "GROOVE ID  32", utl: "32.0500", ltl: "31.9500" },
      { dimensionName: "R/O GROOVE ID 32", utl: "0.1000", ltl: "0.0000" },
    ],
    Final_OilTube: [
      { dimensionName: "OD 9.694", utl: "9.7140", ltl: "9.6740" },
      { dimensionName: "OD R/O", utl: "0.0200", ltl: "0.0000" },
//       { dimensionName: "Temperature", utl: "24.0", ltl: "20.0" },
    ],
  },
  // Ironman Rotor Shaft - names and limits from the reference sheet "Ironman Rotor Shaft TQP Batch 18.10.2026"
  [line.IRONMAN_ROTOR_SHAFT]: {
    ID: [
      { dimensionName: "ID 13.572", utl: "13.572", ltl: "13.472" },
      { dimensionName: "ID R/O 0.15", utl: "0.150", ltl: "0.000" },
      { dimensionName: "OD1 30.550", utl: "30.550", ltl: "30.533" },
      { dimensionName: "OD1 R/O 0.03", utl: "0.030", ltl: "0.000" },
      { dimensionName: "OD2 L1 35.011", utl: "35.013", ltl: "35.002" },
      { dimensionName: "OD2 L2 35.011", utl: "35.013", ltl: "35.002" },
      { dimensionName: "OD2 L2 R/O 0.03", utl: "0.030", ltl: "0.000" },
      { dimensionName: "OD3 L1 67.140", utl: "67.140", ltl: "67.120" },
      { dimensionName: "OD3 L1 R/O 0.03", utl: "0.030", ltl: "0.000" },
      { dimensionName: "OD3 L2 67.140", utl: "67.140", ltl: "67.120" },
      { dimensionName: "OD3 L3 67.140", utl: "67.140", ltl: "67.120" },
      { dimensionName: "OD4 65.32", utl: "65.300", ltl: "65.100" },
      { dimensionName: "OD4 R/O 0.1", utl: "0.100", ltl: "0.000" },
      { dimensionName: "OD5 L1 39.550", utl: "39.550", ltl: "39.450" },
      { dimensionName: "OD5 L2 39.550", utl: "39.550", ltl: "39.450" },
      { dimensionName: "OD5 CYLINDRICITY 0.01", utl: "0.010", ltl: "0.000" },
      { dimensionName: "OD6 28.48", utl: "28.480", ltl: "28.460" },
      { dimensionName: "OD6 R/O 0.01", utl: "0.010", ltl: "0.000" },
      { dimensionName: "DIST1 7.65", utl: "7.750", ltl: "7.550" },
      { dimensionName: "FACE1 R/O 0.03", utl: "0.030", ltl: "0.000" },
      { dimensionName: "DIST2 37.4", utl: "37.500", ltl: "37.300" },
      { dimensionName: "FACE2 R/O 0.03", utl: "0.030", ltl: "0.000" },
      { dimensionName: "DIST3 56.4", utl: "56.700", ltl: "56.100" },
      { dimensionName: "FACE3 R/O 0.03", utl: "0.030", ltl: "0.000" },
      { dimensionName: "DIST4 154.20", utl: "154.280", ltl: "154.120" },
      { dimensionName: "DIST5 202.1", utl: "202.200", ltl: "202.000" },
      { dimensionName: "FACE5 R/O 0.02", utl: "0.020", ltl: "0.000" },
      { dimensionName: "DIST6 270.5", utl: "270.800", ltl: "270.200" },
    ],
    PCD: [
      { dimensionName: "PCD", utl: "0.035", ltl: "0.001" },
      { dimensionName: "OBD 29.330", utl: "29.359", ltl: "29.295" },
    ],
  },
};

const getDimensionFields = (lineFilter, activeTab) => {
  return DIMENSION_FIELDS[lineFilter]?.[activeTab] || [];
};

const getAllExportFields = (lineFilter) => {
  const fields = [];
  const lineMapping = DIMENSION_FIELDS[lineFilter];
  if (lineMapping) {
    for (const tab of Object.keys(lineMapping)) {
      fields.push(...lineMapping[tab]);
    }
  }
  return fields;
};

const createRequestConfig = (timeoutMs = 95000) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  return {
    signal: controller.signal,
    timeout: timeoutMs,
    cancel: () => {
      clearTimeout(timeoutId);
      controller.abort();
    },
  };
};


// ---------------------------------------------------------------------------
// Shared step <-> traceability-record matching.
// Normalizes casing/whitespace and the legacy "multiguage" typo, tries an
// exact process-name match first, then falls back to keyword rules (most
// specific keyword first) so numbered/variant step names still match.
// ---------------------------------------------------------------------------
const normalizeProcessName = (s) =>
  (s || "").toLowerCase().replace(/multiguage/g, "multigauge").replace(/\s+/g, " ").trim();

// Order matters: more specific keywords must come before generic ones
// (e.g. "shot peening" before "shot", "ultrasonic" before "washing").
const PROCESS_MATCH_KEYWORDS = [
  "oil tube pressing", "oil tube turning",
  "id face grinding", "id turning",
  "hard turning", "spline", "hobb", "broach",
  "heat", "shot peening", "shot",
  "od1", "od2", "od grinding", "gear grinding",
  "induction", "eddy", "pre-grinding", "pre-washing",
  "tox", "laser", "mpi", "balancing",
  "ultrasonic", "washing", "visual",
  "multigauge", "multi-gauge", "grouping",
  "sft", "packaging",
];

const findMatchingProcessRecord = (traceabilityData, rawStepName) => {
  const stepName = normalizeProcessName(rawStepName);
  if (!stepName) return undefined;

  // 1) Exact process-name match wins (handles duplicates like "ID Turning 1..4"
  //    correctly when the view stores the full step name).
  const exact = traceabilityData.find(
    (r) => normalizeProcessName(r.process) === stepName
  );
  if (exact) return exact;

  // 1b) "Hard Turning" / "Hard Turning1/2/3": the part table calls these operations "Turning", "Turning 2", "Turning 3"
  //     (the first one has no number). Match them by the number, so that every step gets its own record.
  const hardTurning = stepName.match(/^hard turning\s*(\d+)?$/);
  if (hardTurning) {
    const wanted = parseInt(hardTurning[1] || "1", 10);
    const hit = traceabilityData.find((r) => {
      const m = normalizeProcessName(r.process).match(/^(?:hard )?turning\s*(\d+)?$/);
      return m && parseInt(m[1] || "1", 10) === wanted;
    });
    if (hit) return hit;
  }

  // 2) Keyword fallback.
  return traceabilityData.find((r) => {
    if (!r.process) return false;
    const process = normalizeProcessName(r.process);
    for (const kw of PROCESS_MATCH_KEYWORDS) {
      if (stepName.includes(kw)) return process.includes(kw);
    }
    // "MG" shorthand steps (Hobbing MG, ODG MG, Final MG 1, ...) match any
    // multigauge-style record.
    if (/\bmg\b/.test(stepName))
      return process.includes("multigauge") || /\bmg\b/.test(process);
    return process.includes(stepName);
  });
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
  const [shaft_dpm, setShaft_dpm] = useState("N/A");
  const [gear_dpm, setGear_dpm] = useState("N/A");
  const [showTimeline, setShowTimeline] = useState(false);
  const [partData, setPartData] = useState(null);
  const [boxData, setBoxData] = useState([]);
  const [filteredBoxData, setFilteredBoxData] = useState([]);
  const [searchType, setSearchType] = useState(SearchType.DEFAULT);
  const [searchResults, setSearchResults] = useState([]);
  // Part ID search lists PART rows (they carry no LP No. / Shipment No.): the box's own row is fetched on click.
  const [boxMasterInfo, setBoxMasterInfo] = useState(null);
  const [selectedResult, setSelectedResult] = useState(null);
  const [currentBoxType, setCurrentBoxType] = useState(null);
  const [partSearchTerm, setPartSearchTerm] = useState("");
  const [currentTraceabilityData, setCurrentTraceabilityData] = useState([]);
  const [traceabilityLoading, setTraceabilityLoading] = useState(false);
  const startDateRef = useRef(null);
  const endDateRef = useRef(null);
  const searchInputRef = useRef(null);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportMessage, setExportMessage] = useState("");
  const abortControllerRef = useRef(null);
  const searchRequestIdRef = useRef(0);       // number of the newest search: the answer of an older search is ignored
  const boxDataAbortRef = useRef(null);
  // Incrementing token: bumped every time a part is clicked, so late-arriving
  // responses from a previous click (e.g. fast double-click on two different
  // parts) can be detected and ignored instead of overwriting newer state.
  const partClickRequestIdRef = useRef(0);
  // In-memory cache for Heat Treatment reports, keyed by batch_id. Populated
  // both by background prefetch (as soon as a HT step's batch_id is known from
  // traceability data) and by the on-click fetch itself, so re-opening the same
  // batch's report later is instant.
  const htReportCacheRef = useRef({});
  // In-memory cache: full_part_id -> traceability rows, so re-scanning the same
  // part in a session is instant instead of a fresh ~1s round-trip.
  const traceabilityCacheRef = useRef(new Map());
  // Tracks batch_ids currently being prefetched, so we don't fire duplicate
  // background requests for the same batch while one is already in flight.
  const htPrefetchInFlightRef = useRef(new Set());
  const [exportLoading, setExportLoading] = useState(false);
  const [inspectionData, setInspectionData] = useState([]);
  const [showInspectionModal, setShowInspectionModal] = useState(false);
  const [inspectionLoading, setInspectionLoading] = useState(false);
  const [docModal, setDocModal] = useState({
    open: false, previewUrl: "", blob: null, filename: "", isExcel: false, loading: false,
  });
  // Dedicated modal for viewing report PDFs inline (own class so its styles
  // never bleed into or get overridden by the other modals on this page).
  const [pdfModal, setPdfModal] = useState({
    open: false, url: "", filename: "",
  });
  const [htReportModal, setHtReportModal] = useState({
    open: false,
    loading: false,
    navLoading: false,
    batchId: null,
    currentPartId: null,
    header: null,
    measurements: [],
    characteristics: [],
  });
  const [htViewMode, setHtViewMode] = useState("table"); // "table" | "chart"
  // "CMM" shows Key Quality Metrics + Measurement Readings (numeric hardness/
  // case-depth style data); "GMM" shows the Characteristics & Observations
  // table (microstructure/decarburization style qualitative findings).
  // ASSUMPTION: HT_REPORTS has no explicit CMM/GMM split in its schema — this
  // maps the toggle onto the two data sections we do have.
  const [htDataView, setHtDataView] = useState("CMM"); // "CMM" | "GMM"

  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 9000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const showMessage = useCallback((type, text) => {
    setMessage({ type, text });
  }, []);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) abortControllerRef.current.cancel();
      if (boxDataAbortRef.current) boxDataAbortRef.current.cancel();
    };
  }, []);

  // ---- Report download helper functions ----

  const getPartNoFromPartId = (partId) => {
    // The partId string may be like "P2150313-00-C:SKLY26143000046"
    // It is assumed to be the part_no used in trac_cnc_data.
    return partId;
  };

  // partNameKeyword (optional): when a QR maps to several sub-components under
  // one part_no (e.g. an assembly with an Output Pinion AND an Intermediate
  // Gear record), pass the component's part_name keyword so only that
  // component's batches are returned. Without it, all batches for the part_no
  // come back (previous behavior).
  const fetchBatchIdsForPart = async (partNo, partNameKeyword) => {
    try {
      const res = await axios.get(
        `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/trac_cnc_data?$filter=part_no eq '${partNo}'`
      );
      let items = res.data.objects || [];
      if (partNameKeyword) {
        const kw = partNameKeyword.toLowerCase();
        items = items.filter(
          (it) => (it.part_name || "").toLowerCase().includes(kw)
        );
      }
      return [...new Set(items.map((it) => it.batch_id).filter(Boolean))];
    } catch (error) {
      console.error('Error fetching batch ids:', error);
      return [];
    }
  };

  const fetchDocumentsForBatch = async (batchId) => {
    try {
      const res = await axios.get(
        `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/trac_cnc_documents?$filter=batch_id eq '${batchId}'`
      );
      return res.data.objects || [];
    } catch (error) {
      console.error('Error fetching documents:', error);
      return [];
    }
  };

  const openDocumentPreview = async (fileId, filename, docType) => {
    if (!fileId) {
      showMessage("error", "File reference missing for this document.");
      return;
    }
    const dt   = (docType  || "").toLowerCase();
    const name = (filename || "").toLowerCase();
    const isExcel = dt === "excel" || name.endsWith(".xlsx") || name.endsWith(".xls");

    if (!isExcel) {
      // PDF: open inline in a dedicated modal (previously opened a new tab).
      setPdfModal({
        open: true,
        url: `${FILE_API}?action=preview&blob_id=${fileId}`,
        filename: filename || "document.pdf",
      });
      return;
    }

    // Excel: fetch blob and force-download (can't navigate to xlsx directly)
    setDocModal((m) => ({ ...m, open: true, loading: true, filename: filename || "document" }));
    try {
      const res = await fetch(`${FILE_API}?action=preview&blob_id=${fileId}`);
      if (!res.ok) throw new Error("File could not be loaded");
      const arrayBuffer = await res.arrayBuffer();
      const blob = new Blob([arrayBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      saveAs(blob, filename || "document.xlsx");
      setDocModal((m) => ({ ...m, open: false, loading: false }));
    } catch (e) {
      console.error(e);
      showMessage("error", "Failed to load document file.");
      setDocModal((m) => ({ ...m, open: false, loading: false }));
    }
  };

  const closePdfModal = () => setPdfModal({ open: false, url: "", filename: "" });

  const closeDocModal = () => {
    setDocModal((m) => {
      if (m.previewUrl) URL.revokeObjectURL(m.previewUrl);
      return { open: false, previewUrl: "", blob: null, filename: "", isExcel: false, loading: false };
    });
  };

  const handleIncomingInspection = async (partId, partNameKeyword) => {
    setInspectionLoading(true);
    try {
      // Fetch all trac_cnc_data records for this part_no, then pick the record
      // matching the component keyword (an assembly QR can map to several
      // sub-components, each with its own part_name).
      const partNameRes = await axios.get(
        `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/trac_cnc_data?$filter=part_no eq '${partId}'`
      );
      let candidates = partNameRes.data.objects || [];
      if (partNameKeyword) {
        const kw = partNameKeyword.toLowerCase();
        const filtered = candidates.filter(
          (it) => (it.part_name || "").toLowerCase().includes(kw)
        );
        if (filtered.length) candidates = filtered;
      }
      const partName = candidates[0]?.part_name;
      if (!partName) {
        showMessage('error', 'Part name not found for this part.');
        return;
      }
      const response = await axios.get(
        `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/trac_sub_component_data?$filter=part_name eq '${partName}'`
      );
      const data = response.data.objects || [];
      setInspectionData(data);
      setShowInspectionModal(true);
    } catch (error) {
      console.error('Error fetching inspection data:', error);
      showMessage('error', 'Failed to fetch incoming inspection data.');
    } finally {
      setInspectionLoading(false);
    }
  };
    const handleDownloadReport = useCallback(async (partId, reportType, partNameKeyword) => {
        console.log("[Report] clicked:", { partId, reportType, partNameKeyword });
    if (!partId || partId === "N/A") {
      showMessage("error", "Part ID not available – cannot download report.");
      return;
    }
    const partNo = getPartNoFromPartId(partId);

    if (reportType === "Incoming Inspection Report") {
      await handleIncomingInspection(partNo, partNameKeyword);
      return;
    }

    const docType = DOC_TYPE_MAP[reportType];
    if (!docType) {
      showMessage('error', `Unknown report type: ${reportType}`);
      return;
    }

    try {
      showMessage('info', `Fetching ${reportType}...`);

      const batchIds = await fetchBatchIdsForPart(partNo, partNameKeyword);
      if (batchIds.length === 0) {
        showMessage('error', 'No batch found for this part.');
        return;
      }

      let allDocs = [];
      for (const bid of batchIds) {
        allDocs = allDocs.concat(await fetchDocumentsForBatch(bid));
      }

      const match = allDocs.find(
        (d) => (d.doc_type || '').toLowerCase() === docType
      );
      if (!match) {
        showMessage('error', `No ${reportType} document found.`);
        return;
      }

      openDocumentPreview(match.blob_id, match.filename, match.doc_type);
      showMessage('success', `${reportType} loaded.`);
    } catch (error) {
      showMessage('error', `Failed to load ${reportType}.`);
      console.error(error);
    }
  }, [showMessage]);

  // ---- End of report download helpers ----


  const timelineStepsW68OutputPinionShaft = [
    { stepName: "Spline Rolling", toolNumber: "Spline Roll No ", fixtureNo: "Centre No ", fixtureNo2: "V-Rest No " },
    { stepName: "Hobbing", toolNumber: "Hob No ", fixtureNo: "Hobbing Fixture No " },
    { stepName: "Heat Treatment", toolNumber: "Batch ID " },
    { stepName: "Shot Blasting" },
    { stepName: "Laser Marking" },
    { stepName: "OD1 Grinding", toolNumber: "Dresser No ", toolNumber2: "Grinding Wheel No ", fixtureNo: "Centre No ", fixtureNo2: "Carrier No " },
    { stepName: "OD2 Grinding", toolNumber: "Dresser No ", toolNumber2: "Grinding Wheel No ", fixtureNo: "Centre No ", fixtureNo2: "Carrier No " },
    { stepName: "Gear Grinding", toolNumber: "Dresser No ", toolNumber2: "Grinding Wheel No ", fixtureNo: "Fixture No " },
  ];

  const timelineStepsW68IntermediateGear = [
    { stepName: "Hobbing", toolNumber: "Hob No ", toolNumber2: "Chamfer Cutter  ", toolNumber3: "Deburring Disk  ", fixtureNo: "Hobbing Fixture  ", fixtureNo2: "Chamf. Fixture  " },
    { stepName: "Broaching", toolNumber: "Broach  ", fixtureNo: "Fixture  ", fixtureNo2: "Puller  ", fixtureNo3: "Lifter  " },
    { stepName: "Heat Treatment", toolNumber: "Batch ID  " },
    { stepName: "Shot Blasting" },
    { stepName: "Laser Marking" },
  ];

  const timelineStepsW68IntermediateAssembly = [
    { stepName: "TOX Pressing", toolNumber: "Remark "  },
    { stepName: "Assly. Laser QR Code Marking" },
    { stepName: "OD Grinding", toolNumber: "Dresser No ", toolNumber2: "Grinding Wheel No ", fixtureNo: "Centre No ", fixtureNo2: "Carrier No " },
    { stepName: "Gear Grinding", toolNumber: "Dresser No ", toolNumber2: "Grinding Wheel No ", fixtureNo: "Fixture No " },
    { stepName: "MPI Operations" },
    { stepName: "Balancing Operation" },
    { stepName: "Visual Inspection" },
    { stepName: "Final Washing" },
    { stepName: "Final Multigauge Scanning" },
    { stepName: "SFT Inspection", toolNumber: "Result " },
    { stepName: "Packaging" },
  ];

  const timelineStepsW68InputPinionTrace = [
    { stepName: "Hobbing Operation", toolNumber: "Hob Cutter ", fixtureNo: "Hobbing Fixture "   },
    { stepName: "Heat Treatment", toolNumber: "Batch ID " },
    { stepName: "Shot Blasting " },
    { stepName: "Laser Marking " },
    { stepName: "Hard Turning", toolNumber: "Top Tooling " },
    { stepName: "OD Grinding 1", toolNumber: "Dresser No ", toolNumber2: "Grinding Wheel No ", fixtureNo: "Centre No ", fixtureNo2: "Carrier No "  },
    { stepName: "OD Grinding 2", toolNumber: "Dresser No ", toolNumber2: "Grinding Wheel No ", fixtureNo: "Centre No ", fixtureNo2: "Carrier No "  },
    { stepName: "Gear Grinding", toolNumber: "Dresser No ", toolNumber2: "Grinding Wheel No ", fixtureNo: "Fixture No " },
    { stepName: "TOX Plug Pressing", toolNumber: "Remark " },
    { stepName: "MPI Operation" },
    { stepName: "Visual Inspection" },
    { stepName: "Final Washing" },
    { stepName: "Final Multigauge PCD" },
    { stepName: "Final Multigauge OD" },
    { stepName: "SFT Inspection", toolNumber: "Result " },
    { stepName: "Packaging" },
  ];
  const timelineStepsW68RotorShaft = [
    { stepName: "Laser Marking Pre-Grinding" },
    { stepName: "Pre-Grinding" },
    { stepName: "Pre-washing" },
    { stepName: "Induction Hardening" },
    { stepName: "Eddy Current" },
    { stepName: "Hard Turning", toolNumber: "Top Tooling " },
    { stepName: "Multi-gauge 1" },
    { stepName: "Hard Broaching", toolNumber: "Broach ", fixtureNo: "Fixture " },
    { stepName: "OD Grinding 1", toolNumber: "Dresser No ", toolNumber2: "Grinding Wheel No ", fixtureNo: "Centre No ", fixtureNo2: "Carrier No " },
    { stepName: "OD Grinding 2", toolNumber: "Dresser No ", toolNumber2: "Grinding Wheel No ", fixtureNo: "Centre No ", fixtureNo2: "Carrier No " },
    { stepName: "Multi-gauge 2" },
    { stepName: "Final Laser Marking" },
    { stepName: "MPI" },
    { stepName: "Tox Pressing", toolNumber: "Remark " },
    { stepName: "Washing Operations" },
    { stepName: "Multi-gauge 3" },
    { stepName: "Multi-gauge 4" },
    { stepName: "Visual Inspection" },
    { stepName: "Part Packaging in the Box" }
  ];

  const timelineStepsOutputPinion = [
    { stepName: "Spline Rolling", toolNumber: "Spline Roll No ", fixtureNo: "Centre No ", fixtureNo2: "V-Rest No " },
    { stepName: "Hobbing", toolNumber: "Hob No ", fixtureNo: "Fixture No " },
//     { stepName: "Hobbing MG"},
    { stepName: "Heat Treatment", toolNumber: "Batch ID " },
    { stepName: "Shot Blasting" },
    { stepName: "Shot Peening" },
    { stepName: "Laser Marking" },
    { stepName: "OD1 Grinding", toolNumber: "Dresser No ", toolNumber2: "Grinding Wheel No ", fixtureNo: "Centre No ", fixtureNo2: "Carrier No " },
    { stepName: "OD2 Grinding", toolNumber: "Dresser No ", toolNumber2: "Grinding Wheel No ", fixtureNo: "Centre No ", fixtureNo2: "Carrier No " },
//     { stepName: "ODG MG"},
    { stepName: "Gear Grinding", toolNumber: "Dresser No ", toolNumber2: "Grinding Wheel No ", fixtureNo: "Fixture No " },
//     { stepName: "GG MG"}
  ];

  const timelineStepsIntermediate = [
    { stepName: "Hobbing", toolNumber: "Hob No ", toolNumber2: "Chamfer Cutter ", toolNumber3: "Deburring Disk ", fixtureNo: "Hobbing Fixture ", fixtureNo2: "Chamf. Fixture " },
//     { stepName: "Hobbing MG"},
    { stepName: "Broaching", toolNumber: "Broach ", fixtureNo: "Fixture ", fixtureNo2: "Puller ", fixtureNo3: "Lifter " },
    { stepName: "Heat Treatment", toolNumber: "Batch ID " },
    { stepName: "Shot Blasting" },
//     { stepName: "Grouping MG" },
    { stepName: "Laser Marking" }
  ];

  const timelineStepsAssembly = [
    { stepName: "TOX Pressing Shaft & Gear", toolNumber: "Remark " },
    { stepName: "Assly. Laser QR Code Marking" },
    { stepName: "OD Grinding 1", toolNumber: "Dresser No ", toolNumber2: "Grinding Wheel No ", fixtureNo: "Centre No ", fixtureNo2: "Carrier No " },
    { stepName: "OD Grinding 2", toolNumber: "Dresser No ", toolNumber2: "Grinding Wheel No ", fixtureNo: "Centre No ", fixtureNo2: "Carrier No " },
//     { stepName: "ODG MG" },
    { stepName: "Gear Grinding", toolNumber: "Dresser No ", toolNumber2: "Grinding Wheel No ", fixtureNo: "Fixture No " },
    { stepName: "MPI Operations" },
    { stepName: "Balancing Operation" },
    { stepName: "Visual Inspection" },
    { stepName: "Final Washing" },
    { stepName: "Final Multigauge Scanning" },
    { stepName: "SFT Inspection", toolNumber: "Result " },
    { stepName: "Scanning the parts" }
  ];

  const timelineStepsInputPinion = [
    { stepName: "Hobbing Operation", toolNumber: "Hob Cutter ", fixtureNo: "Hobbing Fixture " },
//     { stepName: "Hobbing MG" },
    { stepName: "Heat Treatment", toolNumber: "Batch ID " },
    { stepName: "Shot Blasting" },
    { stepName: "Laser Marking" },
    { stepName: "Hard Turning1", toolNumber: "Top Tooling " },
    { stepName: "Hard Turning2", toolNumber: "Top Tooling " },
    { stepName: "Hard Turning3", toolNumber: "Top Tooling " },
//     { stepName: "Turning MG" },
    { stepName: "OD Grinding 1", toolNumber: "Dresser No ", toolNumber2: "Grinding Wheel No ", fixtureNo: "Centre No ", fixtureNo2: "Carrier No " },
    { stepName: "OD Grinding 2", toolNumber: "Dresser No ", toolNumber2: "Grinding Wheel No ", fixtureNo: "Centre No ", fixtureNo2: "Carrier No " },
//     { stepName: "ODG MG" },
    { stepName: "Gear Grinding", toolNumber: "Dresser No ", toolNumber2: "Grinding Wheel No ", fixtureNo: "Fixture No " },
//     { stepName: "Gear Grinding MG", toolNumber: "Dresser No ", toolNumber2: "Grinding Wheel No ", fixtureNo: "Fixture No " },
    { stepName: "TOX Plug Pressing", toolNumber: "Remark " },
    { stepName: "MPI Operation" },
    { stepName: "Visual Inspection" },
    { stepName: "Final Washing" },
    { stepName: "Final MG PCD" },
    { stepName: "Final MG OD" },
    { stepName: "SFT Inspection", toolNumber: "Result " },
    { stepName: "Packaging Station" }

  ];

  const timelineSteps3duInputPinion = [
      { stepName: "Hobbing Operation", toolNumber: "Hob Cutter ", fixtureNo: "Hobbing Fixture " },
//       { stepName: "Multigauge" },
      { stepName: "Broaching OP" },
      { stepName: "Heat Treatment", toolNumber: "Batch ID " },
      { stepName: "Shot Blasting" },
      { stepName: "Laser Marking" },
      { stepName: "ID Turning 1", toolNumber: "Top Tooling " },
      { stepName: "ID Turning 2", toolNumber: "Top Tooling " },
      { stepName: "ID Turning 3", toolNumber: "Top Tooling " },
      { stepName: "ID Turning 4", toolNumber: "Top Tooling " },
      { stepName: "ID Face Grinding 1", toolNumber: "Dresser ", toolNumber2: "Grinding Wheel ", fixtureNo: "Centre ", fixtureNo2: "Carrier " },
      { stepName: "ID Face Grinding 2", toolNumber: "Dresser ", toolNumber2: "Grinding Wheel ", fixtureNo: "Centre ", fixtureNo2: "Carrier " },
      { stepName: "ID Face Grinding 3", toolNumber: "Dresser ", toolNumber2: "Grinding Wheel ", fixtureNo: "Centre ", fixtureNo2: "Carrier " },
      { stepName: "OD Grinding" },
//       { stepName: "Multigauge" },
      { stepName: "Gear Grinding OP 31T" },
//       { stepName: "GG Multigauge" },
      { stepName: "MPI" },
      { stepName: "Ultrasonic Washing" },
      { stepName: "Visual Inspection" },
      { stepName: "Washing" },
      { stepName: "Final MG 1" },
      { stepName: "Final MG 2" },
      { stepName: "Final MG 3" },
      { stepName: "SFT Inspection", toolNumber: "Result " },
      { stepName: "Oil Tube Pressing", toolNumber: "Remark " },
      { stepName: "Oil Tube Turning" },
//       { stepName: "Multigauge" },
      { stepName: "Visual Inspection" },
      { stepName: "Packaging" }
    ];

  const tabNameMap = {
    kln_im_pm_box_master: { PCD: "IM PCD", OD: "IM OD", INOUT: "Process Traceability" },
    kln_pm_box_master: { PCD: "PM PCD", OD: "PM OD", INOUT: "Process Traceability" },
    kln_input_pinion_box_master: { PCD: "INPUT PINION PCD", OD: "INPUT PINION OD", INOUT: "Process Traceability" },
    kln_intermediate_box_master: { OD: "OD", INOUT: "Process Traceability" },
    kln_w68_inter_input_box_master: { OD_GRT: "OD GRT", INOUT: "Process Traceability" },
    kln_w68_inputpinion_box_master: { PCD: "PCD", OD: "OD", INOUT: "Process Traceability" },
    kln_w68_rotor_box_master: { OD: "OD", INOUT: "Process Traceability" },
    kln_4du_rotor_box_master: { OD: "OD", INOUT: "Process Traceability" },
    kln_3du_input_box_master: { Final_PCD: "Final PCD", Final_OD: "Final OD", Final_OilTube: "Final OilTube", INOUT: "Process Traceability" },
    kln_ironman_box_master: { ID: "ID", PCD: "PCD" },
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
    const dateField = (
      lineFilter === line["4DU_ROTOR_SHAFT"] ||
      lineFilter === line["3DU_INPUT_PINION"]
    ) ? "time_stamp" : "date_time";

    if (!startDate || !endDate) {
      return `?$filter=shipment_status eq '${shipmentStatus}' and ${dateField} ge '${formattedStartDate} 00:00' and ${dateField} le '${formattedEndDate} 23:59' & orderby=${dateField} desc`;
    }
    let formattedStartDateParam = startDate ? formatDateToMMDDYYYY(startDate) : formattedStartDate;
    let formattedEndDateParam = endDate ? formatDateToMMDDYYYY(endDate) : formattedEndDate;
    return `?$filter=shipment_status eq '${shipmentStatus}' and ${dateField} ge '${formattedStartDateParam} 00:00' and ${dateField} le '${formattedEndDateParam} 23:59' & orderby=${dateField} desc`;
  };

  const fetchTraceabilityForPart = useCallback(async (partId, lineValue) => {
    if (!partId || !lineValue) return [];

    // Serve from cache if we've already fetched this exact part this session.
    const cached = traceabilityCacheRef.current.get(partId);
    if (cached) return cached;

    const { signal, timeout, cancel } = createRequestConfig(90000);
    try {
      // Filter on full_part_id (the real, indexed base column) instead of the
      // computed actual_part_id + line. full_part_id is unique on its own, so
      // no line clause is needed, and it lets SQL Server seek the index rather
      // than scan the whole view (~2.4s -> ~1s, cached hits ~0ms).
      const response = await axios.get(
        `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/kln_process_traceability?$filter=full_part_id eq '${partId}'`,
        { signal, timeout }
      );
      const rows = response.data.objects || [];
      if (rows.length) traceabilityCacheRef.current.set(partId, rows);
      return rows;
    } catch (err) {
      console.error(`Error fetching traceability for part ${partId} (line: ${lineValue}):`, err);
      return [];
    } finally {
      cancel();
    }
  }, []);

  // batch_id for a Heat Treatment step is carried in the traceability record's
  // "tool" field (vw_process_traceability maps INPROCESS_TRACEABILITY_PART_MASTER.batch_id
  // into that column for HT rows) — so step.toolNo IS the batch id to look up here.
  // Shared data-fetch helper — used by both the background prefetch and the
  // on-click path, so there's exactly one place that knows how to build an
  // HT report from the 3 collections.
  const loadHtReportData = useCallback(async (batchId) => {
    const { signal, timeout, cancel } = createRequestConfig(60000);
    try {
      // NOTE: "kln_ht_report_header" / "kln_ht_report_measurement" /
      // "kln_ht_report_characteristics" are assumed REST collection names for
      // vw_ht_report_header / vw_ht_report_measurements / vw_ht_report_characteristics.
      // Update these if the actual collection names differ on the API side.
      const [headerRes, measurementsRes, characteristicsRes] = await Promise.all([
        axios.get(`https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/kln_ht_report_header?$filter=batch_no eq '${batchId}'`, { signal, timeout }),
        axios.get(`https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/kln_ht_report_measurement?$filter=batch_no eq '${batchId}'`, { signal, timeout }),
        axios.get(`https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/kln_ht_report_characteristics?$filter=batch_no eq '${batchId}'`, { signal, timeout }),
      ]);
      const headerRows = headerRes.data.objects || [];
      // If multiple reports somehow share a batch_no, take the most recently created one.
      const latestHeader = headerRows.length > 0
        ? [...headerRows].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0]
        : null;
      return {
        header: latestHeader,
        measurements: measurementsRes.data.objects || [],
        characteristics: characteristicsRes.data.objects || [],
      };
    } finally {
      cancel();
    }
  }, []);

  // Fire-and-forget background load, called as soon as we know a batch_id
  // exists (from traceability data) — well before the user clicks the Heat
  // Treatment card. Result lands in htReportCacheRef so the click handler can
  // serve it instantly instead of showing a spinner.
  const prefetchHtReportForBatch = useCallback((batchId) => {
    if (!batchId) return;
    if (htReportCacheRef.current[batchId]) return; // already have it
    if (htPrefetchInFlightRef.current.has(batchId)) return; // already fetching it
    htPrefetchInFlightRef.current.add(batchId);
    // Defer off the critical path. The server serializes requests within a
    // session, so firing HT prefetches immediately would queue AHEAD of (or
    // alongside) the visible OD/PCD/traceability calls and delay what the user
    // is actually looking at. We wait for the browser to be idle (after the
    // modal has painted its first data) before spending the connection on a
    // report the user may never open. The Heat Treatment step still has its own
    // on-click fetch, so nothing breaks if this hasn't finished.
    const runPrefetch = () => {
      loadHtReportData(batchId)
        .then(result => { htReportCacheRef.current[batchId] = result; })
        .catch(err => {
          console.warn(`Background HT report prefetch failed for batch ${batchId}:`, err);
        })
        .finally(() => { htPrefetchInFlightRef.current.delete(batchId); });
    };
    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      window.requestIdleCallback(runPrefetch, { timeout: 4000 });
    } else {
      setTimeout(runPrefetch, 1200);
    }
  }, [loadHtReportData]);

  // batch_id for a Heat Treatment step is carried in the traceability record's
  // "tool" field (vw_process_traceability maps INPROCESS_TRACEABILITY_PART_MASTER.batch_id
  // into that column for HT rows) — so step.toolNo IS the batch id to look up here.
  // Parses a "58-64 HRC" / "30-48 HRC Min" style specification string into
  // {ltl, utl} numeric bounds for the tolerance chart. Returns null if no
  // two-number range can be found — chart falls back to a neutral bar with
  // no tolerance line for that row.
  const parseSpecRange = useCallback((specification) => {
    if (!specification) return null;
    const match = String(specification).match(/(-?\d+(?:\.\d+)?)\s*-\s*(-?\d+(?:\.\d+)?)/);
    if (!match) return null;
    const a = parseFloat(match[1]);
    const b = parseFloat(match[2]);
    if (isNaN(a) || isNaN(b)) return null;
    return { ltl: Math.min(a, b), utl: Math.max(a, b) };
  }, []);

  // Groups measurement rows into mockup-style category sections based on
  // keywords in the parameter name, so the chart reads as sections
  // ("Hardness (HV)", "Case Depth & Geometry", etc.) instead of one flat list.
  const groupMeasurementsByCategory = useCallback((measurements) => {
    const categoryFor = (parameter) => {
      const p = (parameter || "").toLowerCase();
      if (p.includes("hardness")) return "Hardness (HV)";
      if (p.includes("case depth") || p.includes("chd")) return "Case Depth & Geometry (mm)";
      if (p.includes("runout")) return "Runout After HT (mm)";
      if (p.includes("cylindricity")) return "Cylindricity (mm)";
      if (p.includes("diameter") || p.includes(" od") || p.startsWith("od")) return "Case Depth & Geometry (mm)";
      if (p.includes("length")) return "Case Depth & Geometry (mm)";
      return "Other Measurements";
    };
    const groups = [];
    const indexByName = {};
    measurements.forEach(m => {
      const cat = categoryFor(m.parameter);
      if (indexByName[cat] === undefined) {
        indexByName[cat] = groups.length;
        groups.push({ category: cat, rows: [] });
      }
      groups[indexByName[cat]].rows.push(m);
    });
    return groups;
  }, []);

  const fetchHtReportForBatch = useCallback((batchId, partId) => {
    if (!batchId) return;
    setHtViewMode("table");
    setHtDataView("CMM");

    // Already prefetched in the background while the user was looking at the
    // traceability timeline? Show it immediately, no spinner at all.
    const cached = htReportCacheRef.current[batchId];
    if (cached) {
      setHtReportModal({
        open: true,
        loading: false,
        navLoading: false,
        batchId,
        currentPartId: partId ?? null,
        header: cached.header,
        measurements: cached.measurements,
        characteristics: cached.characteristics,
      });
      return;
    }

    setHtReportModal(prev => ({
      ...prev,
      open: true,
      loading: true,
      batchId,
      currentPartId: partId ?? prev.currentPartId ?? null,
      header: null,
      measurements: [],
      characteristics: [],
    }));
    loadHtReportData(batchId)
      .then(result => {
        htReportCacheRef.current[batchId] = result;
        setHtReportModal(prev => (prev.batchId === batchId ? { ...prev, loading: false, ...result } : prev));
      })
      .catch(err => {
        console.error(`Error fetching HT report for batch ${batchId}:`, err);
        setHtReportModal(prev => (prev.batchId === batchId ? { ...prev, loading: false, header: null, measurements: [], characteristics: [] } : prev));
      });
  }, [loadHtReportData]);

  // Finds the ONE next physical part (by timestamp, within the same line/part
  // type) after the part currently shown in the HT modal, then loads that
  // part's own Heat Treatment report — which may be the exact same batch (if
  // both parts fall in the same furnace load) or a different one entirely.
  const goToNextPart = useCallback(async () => {
    const cfg = nextPartLookupConfig[lineFilter];
    const currentPartId = htReportModal.currentPartId;
    if (!cfg || !currentPartId) {
      showMessage("info", "Can't determine the current part to search from.");
      return;
    }
    setHtReportModal(prev => ({ ...prev, navLoading: true }));
    const { signal, timeout, cancel } = createRequestConfig(30000);
    try {
      const nameFilter = cfg.partNameFilter ? ` and part_name eq '${cfg.partNameFilter}'` : "";

      // 1. Look up the current part's own timestamp.
      const curRes = await axios.get(
        `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${cfg.collection}?$filter=part_id eq '${currentPartId}'${nameFilter}`,
        { signal, timeout }
      );
      const curObj = curRes.data?.objects?.[0];
      const curTimestamp = curObj?.[cfg.timestampField];
      if (!curTimestamp) {
        showMessage("info", "Could not find this part's own timestamp to search from.");
        setHtReportModal(prev => ({ ...prev, navLoading: false }));
        return;
      }

      // 2. Find the immediate next part after that timestamp.
      const nextRes = await axios.get(
        `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${cfg.collection}?$filter=${cfg.timestampField} gt '${curTimestamp}'${nameFilter}&$orderby=${cfg.timestampField} asc&$top=1`,
        { signal, timeout }
      );
      const nextObj = nextRes.data?.objects?.[0];
      if (!nextObj) {
        showMessage("info", "No next part found — this may be the most recent part.");
        setHtReportModal(prev => ({ ...prev, navLoading: false }));
        return;
      }
      const nextPartId = nextObj.part_id;

      // 3. Trace that next part to find its Heat Treatment batch_id.
      const traceabilityLineValue = traceabilityLineMap[lineFilter];
      const traceData = await fetchTraceabilityForPart(nextPartId, traceabilityLineValue);
      const htRecord = traceData.find(r => r.process === "Heat Treatment" && r.tool);
      setHtReportModal(prev => ({ ...prev, navLoading: false }));
      if (!htRecord) {
        showMessage("info", `Part ${nextPartId} doesn't have Heat Treatment traceability data yet.`);
        return;
      }

      // 4. Load that report (cache-aware, same as clicking the step directly).
      fetchHtReportForBatch(htRecord.tool, nextPartId);
    } catch (err) {
      console.error("Error finding next part:", err);
      setHtReportModal(prev => ({ ...prev, navLoading: false }));
    } finally {
      cancel();
    }
  }, [lineFilter, htReportModal.currentPartId, fetchHtReportForBatch]);

  // Client-side CSV export of everything already loaded for this report — no
  // extra API call needed since header/measurements/characteristics are
  // already sitting in state by the time this button is clickable.
  const downloadHtReportCsv = useCallback(() => {
    const h = htReportModal.header;
    if (!h) return;
    const escapeCell = (val) => {
      const s = val === null || val === undefined ? "" : String(val);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const rows = [];
    rows.push(["Report No", "Batch No", "Report Date", "Part Name", "Part No", "Customer", "Material", "Grinding Type", "Temperature", "Die No", "Batch Qty", "Batch Status"]);
    rows.push([h.report_no, h.batch_no, h.report_date, h.part_name, h.part_no, h.customer_name, h.material, h.grinding_type, h.temperature, h.die_no, h.batch_qty, h.batch_status]);
    rows.push([]);
    rows.push(["Measurements"]);
    rows.push(["Parameter", "Test Location", "Measured Values", "Average", "Specification"]);
    htReportModal.measurements.forEach(m => {
      let values = m.measurement_values;
      try { if (typeof values === "string") values = JSON.parse(values); } catch (e) { /* keep raw */ }
      const valuesStr = Array.isArray(values) ? values.join(" | ") : (values ?? "");
      rows.push([m.parameter, m.test_location, valuesStr, m.average_value, m.specification]);
    });
    rows.push([]);
    rows.push(["Characteristics"]);
    rows.push(["Characteristic", "Clause No", "Specification", "Observation", "Remark"]);
    htReportModal.characteristics.forEach(c => {
      rows.push([c.characteristics, c.clause_no, c.specification, c.observation, c.remark]);
    });

    const csvContent = rows.map(row => row.map(escapeCell).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `HT_Report_${htReportModal.batchId}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [htReportModal]);


  const mapTraceabilityToOutputPinionShaftSteps = (traceabilityData, stepsArr) => {
    return stepsArr.map(step => {
      const matchingRecord = findMatchingProcessRecord(traceabilityData, step.stepName);
      if (matchingRecord) {
        return {
          ...step,
          status: "Completed",
          time_stamp: matchingRecord.processtime,
          toolNo: matchingRecord.tool || null,
          toolNo2: matchingRecord.tool2 || null,
          toolNo3: matchingRecord.tool3 || null,
          fixtureNum: matchingRecord.fixture || null,
          fixtureNum2: matchingRecord.fixture2 || null,
          fixtureNum3: matchingRecord.fixture3 || null,
          machine: matchingRecord.machine || "",
          hasData: true,
        };
      }
      return { ...step, status: "Pending", hasData: false };
    });
  };

  const mapTraceabilityToIntermediateGearSteps = (traceabilityData, stepsArr) => {
  return stepsArr.map((step) => {
    const matchingRecord = findMatchingProcessRecord(traceabilityData, step.stepName);

    if (!matchingRecord) {
      return {
        ...step,
        status: "Pending",
        hasData: false,
      };
    }


    return {
      ...step,
      status: "Completed",
      hasData: true,
      time_stamp: matchingRecord.processtime,
      toolNo: matchingRecord.tool || "",
      toolNo2: matchingRecord.tool2 || "",
      toolNo3: matchingRecord.tool3 || "",
      fixtureNum: matchingRecord.fixture || "",
      fixtureNum2: matchingRecord.fixture2 || "",
      fixtureNum3: matchingRecord.fixture3 || "",
      machine: matchingRecord.machine || "",
    };
  });
};

  const mapTraceabilityToAssemblySteps = (traceabilityData, stepsArr) => {
  return stepsArr.map((step) => {
    const matchingRecord = findMatchingProcessRecord(traceabilityData, step.stepName);

    if (!matchingRecord) {
      return {
        ...step,
        status: "Pending",
        hasData: false,
      };
    }


    // Balancing Operation packs its 6 numeric readings + result into the
    // generic tool/fixture/operator columns of vw_intermediate_traceability
    // (there's no room for 6+ separate columns in that view's shared shape):
    //   tool     = "amt_left|unit_left|ang_left"
    //   fixture  = "amt_right|unit_right|ang_right"
    //   operator = result (PASS/FAIL)
    // Unpack that here instead of showing it as generic Tool/Fixture text.
    let balancingData = null;
    if (step.stepName.toLowerCase().includes("balancing")) {
      const [amtLeft, unitLeft, angLeft] = (matchingRecord.tool || "").split("|");
      const [amtRight, unitRight, angRight] = (matchingRecord.fixture || "").split("|");
      balancingData = {
        amtLeft: amtLeft || "", unitLeft: unitLeft || "", angLeft: angLeft || "",
        amtRight: amtRight || "", unitRight: unitRight || "", angRight: angRight || "",
        result: matchingRecord.operator || "",
      };
    }

    return {
      ...step,
      status: "Completed",
      hasData: true,
      time_stamp: matchingRecord.processtime,
      toolNo: matchingRecord.tool || "",
      toolNo2: matchingRecord.tool2 || "",
      toolNo3: matchingRecord.tool3 || "",
      fixtureNum: matchingRecord.fixture || "",
      fixtureNum2: matchingRecord.fixture2 || "",
      fixtureNum3: matchingRecord.fixture3 || "",
      machine: matchingRecord.machine || "",
      balancingData,
    };
  });
};

  const mapTraceabilityToInputPinionSteps = (traceabilityData, stepsArr) => {
  return stepsArr.map((step) => {
    const matchingRecord = findMatchingProcessRecord(traceabilityData, step.stepName);

    if (!matchingRecord) {
      return {
        ...step,
        status: "Pending",
        hasData: false,
      };
    }


    return {
      ...step,
      status: "Completed",
      hasData: true,
      time_stamp: matchingRecord.processtime,
      toolNo: matchingRecord.tool || "",
      toolNo2: matchingRecord.tool2 || "",
      toolNo3: matchingRecord.tool3 || "",
      fixtureNum: matchingRecord.fixture || "",
      fixtureNum2: matchingRecord.fixture2 || "",
      fixtureNum3: matchingRecord.fixture3 || "",
      machine: matchingRecord.machine || "",
    };
  });
};

  // --- Report download placeholder ---
  // partNameKeyword scopes the reports to a single sub-component when one QR
  // (part_no) contains several (e.g. Output Pinion vs Intermediate Gear).
  const renderReportButtons = (partId, partNameKeyword) => {
    if (!partId) return null;
    const reports = ["Raw Material", "Forging Report", "CNC Blank Report", "Incoming Inspection Report"];
    return (
      <div style={{ display: 'flex', gap: '1vh', marginBottom: '2.5vh', flexWrap: 'wrap' }}>
        {reports.map((report) => (
          <button
          key={report}
          className="report-btn"
          onClick={(e) => {
            e.stopPropagation();
            handleDownloadReport(partId, report, partNameKeyword);
          }}
        >
          {report}
        </button>
        ))}
      </div>
    );
  };

  // Step names for multigauge readings vary a lot across lines/steps
  // ("Multigauge", "Hobbing MG", "Final MG PCD", "Turning Multigauge", the
  // legacy "Multiguage" typo in old DB records, etc.) — this catches all of them
  // without needing an exhaustive name list.
  const isMultigaugeStep = (stepName) => {
    if (!stepName) return false;
    return /\bmg\b/i.test(stepName) || /multi/i.test(stepName);
  };

  // Clicking a Multigauge step jumps to the relevant measurement tab.
  // If the step name specifies a dimension (e.g. "Final MG PCD" / "Final MG OD")
  // we jump straight to that tab; otherwise (e.g. "Final Multigauge Inspection",
  // "Turning MG") we fall back to the line's first measurement tab.
  // "Process Traceability" is always the last tab in `tabs`, never a target.
  // Pure helper: resolves which measurement tab a multigauge step maps to.
  // Used both for click-navigation and for showing that tab's timestamp on
  // the step card. Extracted from goToMultigaugeTab so it can be called
  // outside a click handler (e.g. during render).
  const resolveMultigaugeTab = (stepName) => {
    if (!tabs || tabs.length === 0) return null;
    const measurementTabs = tabs.filter((t) => t !== "Process Traceability");
    if (measurementTabs.length === 0) return null;

    let target = null;
    if (/pcd/i.test(stepName || "")) {
      target = measurementTabs.find((t) => /pcd/i.test(t));
    } else if (/(station\s*2|stn\s*2|assly[_\s]*2|_2\b|\b2\b|II)/i.test(stepName || "")) {
      target = measurementTabs.find((t) => /od2/i.test(t)) || measurementTabs.find((t) => /od/i.test(t) && !/pcd/i.test(t));
    } else if (/od/i.test(stepName || "")) {
      target = measurementTabs.find((t) => /od/i.test(t) && !/pcd/i.test(t));
    }

    return target || measurementTabs[0] || null;
  };

  const goToMultigaugeTab = (stepName) => {
    if (!tabs || tabs.length === 0) return;
    const measurementTabs = tabs.filter((t) => t !== "Process Traceability");
    if (measurementTabs.length === 0) return;

    let target = null;
    // Check PCD first: "OD" can appear as a substring inside other words.
    if (/pcd/i.test(stepName || "")) {
      target = measurementTabs.find((t) => /pcd/i.test(t));
    } else if (/(station\s*2|stn\s*2|assly[_\s]*2|_2\b|\b2\b|II)/i.test(stepName || "")) {
      // Second multigauge station -> OD-2 tab if present.
      target = measurementTabs.find((t) => /od2/i.test(t)) || measurementTabs.find((t) => /od/i.test(t) && !/pcd/i.test(t));
    } else if (/od/i.test(stepName || "")) {
      target = measurementTabs.find((t) => /od/i.test(t) && !/pcd/i.test(t));
    }

    setActiveTab(target || measurementTabs[0]);
  };

  const renderW68IntermediateAssemblyTraceability = () => {
    const outputPinionData = currentTraceabilityData.filter(record => record.component === "Shaft");
    const intermediateGearData = currentTraceabilityData.filter(record => record.component === "Gear");
    const assemblyData = currentTraceabilityData.filter(record => record.component === "Assembly");
    const assemblyLineLabel = traceabilityLineMap[lineFilter] || "";

    // TOX step shows the assembled Shaft ID / Gear ID (same values shown in the
    // modal header), NOT the actual_part_id from the traceability records.
    const shaftPartId = sub_part_one;
    const gearPartId = sub_part_two;

    // Pick the correct step definitions for the selected line:
    // W68 Intermediate Assembly -> timelineStepsW68* arrays
    // Everest Intermediate Assembly (INTERMEDIATE_LINE) -> Everest arrays
    const isW68Assembly = lineFilter === line.W68_INTERMEDIATE_ASSEMBLY;
    const shaftStepsArr = isW68Assembly ? timelineStepsW68OutputPinionShaft : timelineStepsOutputPinion;
    const gearStepsArr = isW68Assembly ? timelineStepsW68IntermediateGear : timelineStepsIntermediate;
    const assemblyStepsArr = isW68Assembly ? timelineStepsW68IntermediateAssembly : timelineStepsAssembly;

    const outputPinionSteps = mapTraceabilityToOutputPinionShaftSteps(outputPinionData, shaftStepsArr);
    const intermediateGearSteps = mapTraceabilityToIntermediateGearSteps(intermediateGearData, gearStepsArr);
    const assemblySteps = mapTraceabilityToAssemblySteps(assemblyData, assemblyStepsArr);
    const hasOutputPinionData = outputPinionSteps.some(step => step.hasData);
    const hasIntermediateGearData = intermediateGearSteps.some(step => step.hasData);
    const hasAssemblyData = assemblySteps.some(step => step.hasData);
    const overallHasData = hasOutputPinionData || hasIntermediateGearData || hasAssemblyData;

    const renderCardContent = (step) => {
      // Multigauge steps get their timestamp from the resolved measurement tab
      // (tabData), not from the traceability view (which has no matching row).
      if (isMultigaugeStep(step.stepName)) {
        const mgTab = resolveMultigaugeTab(step.stepName);
        const mgTime = mgTab ? tabData[mgTab]?.objects?.[0]?.time_stamp : null;
        return mgTime
          ? <p><strong>Time:</strong> {new Date(mgTime).toLocaleString()}</p>
          : <p className="no-data-text">No data available</p>;
      }

      if (!step.hasData) return <p className="no-data-text">No data available</p>;
      if (step.balancingData) {
        const bd = step.balancingData;
        return (
          <>
            {step.time_stamp && <p><strong>Time Stamp:</strong> {new Date(step.time_stamp).toLocaleString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).replace(",", "")}</p>}
            <p><strong>AMT Left:</strong> {bd.amtLeft}{bd.unitLeft ? ` ${bd.unitLeft}` : ""} &nbsp;&nbsp; <strong>ANG Left:</strong> {bd.angLeft}</p>
            <p><strong>AMT Right:</strong> {bd.amtRight}{bd.unitRight ? ` ${bd.unitRight}` : ""} &nbsp;&nbsp; <strong>ANG Right:</strong> {bd.angRight}</p>
            {bd.result && <p><strong>Result:</strong> <span className={bd.result.toUpperCase() === "PASS" ? "htr-remark-ok" : ""}>{bd.result}</span></p>}
          </>
        );
      }

      // TOX step display:
      //   Intermediate Assembly (W68 / Everest) -> Time + Shaft ID + Gear ID + Final Force
      //   Input / other lines                   -> Time + Final Force
      // Final Force is FinalMeasuredForce1 from the plug-press data, carried in
      // the record's `fixture` column (step.fixtureNum). Remark is not shown.
      if (step.stepName && step.stepName.toLowerCase().includes("tox")) {
        const isAssemblyTox =
          lineFilter === line.INTERMEDIATE_LINE ||
          lineFilter === line.W68_INTERMEDIATE_ASSEMBLY;
        const force = step.fixtureNum;
        const forceNum = force != null && force !== "" && !isNaN(Number(force))
          ? Number(force).toFixed(2)
          : force;
        return (
          <>
            {step.time_stamp && <p><strong>Time:</strong> {new Date(step.time_stamp).toLocaleString()}</p>}
            {isAssemblyTox && <p><strong>Shaft ID:</strong> {shaftPartId || "N/A"}</p>}
            {isAssemblyTox && <p><strong>Gear ID:</strong> {gearPartId || "N/A"}</p>}
            {force != null && force !== "" && <p><strong>Final Force:</strong> {forceNum}</p>}
          </>
        );
      }

      return (
        <>
          {step.time_stamp && <p><strong>Time:</strong> {new Date(step.time_stamp).toLocaleString()}</p>}
          {step.toolNo && <p><strong>{step.toolNumber || "Tool 1"}:</strong> {step.toolNo}</p>}
          {step.toolNo2 && <p><strong>{step.toolNumber2 || "Tool 2"}:</strong> {step.toolNo2}</p>}
          {step.toolNo3 && <p><strong>{step.toolNumber3 || "Tool 3"}:</strong> {step.toolNo3}</p>}
          {step.fixtureNum && <p><strong>{step.fixtureNo || "Fixture 1"}:</strong> {step.fixtureNum}</p>}
          {step.fixtureNum2 && <p><strong>{step.fixtureNo2 || "Fixture 2"}:</strong> {step.fixtureNum2}</p>}
          {step.fixtureNum3 && <p><strong>{step.fixtureNo3 || "Fixture 3"}:</strong> {step.fixtureNum3}</p>}
        </>
      );
    };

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
                <React.Fragment key={globalIndex}>
                  <div className="timeline-item-wrapper">
                    <span className="timeline-step-number">Step {globalIndex + 1}</span>
                    <div
                      className={`timeline-card ${(step.hasData || (isMultigaugeStep(step.stepName) && tabData[resolveMultigaugeTab(step.stepName)]?.objects?.[0]?.time_stamp)) ? 'completed' : 'pending'} ${(step.stepName === 'Heat Treatment' && step.hasData) || isMultigaugeStep(step.stepName) ? 'clickable-card' : ''}`}
                      onClick={
                        step.stepName === 'Heat Treatment' && step.hasData ? () => fetchHtReportForBatch(step.toolNo, selectedItem?.partId) :
                        isMultigaugeStep(step.stepName) ? () => goToMultigaugeTab(step.stepName) :
                        undefined
                      }
                      style={(step.stepName === 'Heat Treatment' && step.hasData) || isMultigaugeStep(step.stepName) ? { cursor: 'pointer' } : undefined}
                      title={
                        step.stepName === 'Heat Treatment' && step.hasData ? 'Click to view Heat Treatment report' :
                        isMultigaugeStep(step.stepName) ? 'Click to view multigauge measurement data' :
                        undefined
                      }
                    >
                      <div className="timeline-card-header"><h3>{step.stepName}</h3></div>
                      <div className="timeline-card-content">
                        {renderCardContent(step)}
                      </div>
                    </div>
                  </div>
                  {!isLastInRow && (
                    <div className="timeline-arrow-horizontal">
                      {isEvenRow ? '→' : '←'}
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        );
        if (!isLastRow) {
          const arrowColumn = isEvenRow ? itemsPerRow - 1 : 0;
          rows.push(
            <div key={`v-arrow-${i}`} className={`timeline-vertical-arrow-container ${arrowColumn === 0 ? 'left' : 'right'}`}>
              <span className="timeline-arrow-vertical">↓</span>
            </div>
          );
        }
      }
      return rows;
    };

    return (
      <div className="w68-traceability-container">
        {overallHasData && (
          <div className="timeline-flow-indicator">
            <div className="timeline-flow-arrow">
{/*               <span>Start</span> */}
{/*               <div className="arrow-group"><span className="arrow-line"></span><span className="arrow-head"></span></div> */}
{/*               <div className="arrow-group"><span className="arrow-line"></span><span className="arrow-head"></span></div> */}
{/*               <div className="arrow-group"><span className="arrow-line"></span><span className="arrow-head"></span></div> */}
{/*               <span>End</span> */}
            </div>
          </div>
        )}
        {/* Always render all sections */}
        <div className="traceability-section">
          <h3 className="traceability-section-title"><u>{assemblyLineLabel ? `${assemblyLineLabel} Output Pinion Shaft` : "Output Pinion Shaft"}</u></h3>
          {renderReportButtons(selectedItem?.partId, "Output Pinion")}
          <div className="timeline-grid-container">{renderStepCards(outputPinionSteps, 4)}</div>
        </div>
        <div className="traceability-section">
          <h3 className="traceability-section-title"><u>{assemblyLineLabel ? `${assemblyLineLabel} Intermediate Gear` : "Intermediate Gear"}</u></h3>
          {renderReportButtons(selectedItem?.partId, "Input Gear")}
          <div className="timeline-grid-container">{renderStepCards(intermediateGearSteps, 4)}</div>
        </div>
        <div className="traceability-section">
          <h3 className="traceability-section-title"><u>Gear Assembly</u></h3>
          {/* No download buttons for assembly */}
          <div className="timeline-grid-container">{renderStepCards(assemblySteps, 4)}</div>
        </div>
      </div>
    );
  };

  const renderW68InputPinionTraceability = () => {
    // This single-section renderer also serves the Rotor Shaft lines.
    const isRotorLine = lineFilter === line.W68_ROTOR_SHAFT || lineFilter === line["4DU_ROTOR_SHAFT"];
    // vw_input_traceability tags every row with component = "Input Pinion"
    // (line distinguishes W68 / Everest / 3DU), so filter on that instead
    // of a partname field the view doesn't expose. Rotor traceability has no
    // component discriminator yet, so it uses all fetched records as-is.
    const inputPinionData = isRotorLine
      ? currentTraceabilityData
      : currentTraceabilityData.filter(record => record.component === "Input Pinion");
    // Pick the correct step definitions for the selected line:
    // Rotor -> timelineStepsW68RotorShaft, 3DU -> timelineSteps3duInputPinion,
    // Everest -> timelineStepsInputPinion, W68 -> timelineStepsW68InputPinionTrace
    const inputPinionStepsArr =
      isRotorLine ? timelineStepsW68RotorShaft :
      lineFilter === line["3DU_INPUT_PINION"] ? timelineSteps3duInputPinion :
      lineFilter === line.INPUT_PINION_LINE ? timelineStepsInputPinion :
      timelineStepsW68InputPinionTrace;
    const inputPinionSteps = mapTraceabilityToInputPinionSteps(inputPinionData, inputPinionStepsArr);
    const inputPinionLineLabel = isRotorLine
      ? (lineFilter === line.W68_ROTOR_SHAFT ? "W68" : "4DU")
      : (traceabilityLineMap[lineFilter] || "");
    const sectionPartLabel = isRotorLine ? "Rotor Shaft" : "Input Pinion";
    const hasData = inputPinionSteps.some(step => step.hasData);

    const renderCardContent = (step) => {
      // Multigauge steps get their timestamp from the resolved measurement tab
      // (tabData), not from the traceability view (which has no matching row).
      if (isMultigaugeStep(step.stepName)) {
        const mgTab = resolveMultigaugeTab(step.stepName);
        const mgTime = mgTab ? tabData[mgTab]?.objects?.[0]?.time_stamp : null;
        return mgTime
          ? <p><strong>Time:</strong> {new Date(mgTime).toLocaleString()}</p>
          : <p className="no-data-text">No data available</p>;
      }

      if (!step.hasData) return <p className="no-data-text">No data available</p>;
      return (
        <>
          {step.time_stamp && <p><strong>Time:</strong> {new Date(step.time_stamp).toLocaleString()}</p>}
          {step.toolNo && <p><strong>{step.toolNumber || "Tool 1"}:</strong> {step.toolNo}</p>}
          {step.toolNo2 && <p><strong>{step.toolNumber2 || "Tool 2"}:</strong> {step.toolNo2}</p>}
          {step.toolNo3 && <p><strong>{step.toolNumber3 || "Tool 3"}:</strong> {step.toolNo3}</p>}
          {step.fixtureNum && <p><strong>{step.fixtureNo || "Fixture 1"}:</strong> {step.fixtureNum}</p>}
          {step.fixtureNum2 && <p><strong>{step.fixtureNo2 || "Fixture 2"}:</strong> {step.fixtureNum2}</p>}
          {step.fixtureNum3 && <p><strong>{step.fixtureNo3 || "Fixture 3"}:</strong> {step.fixtureNum3}</p>}
        </>
      );
    };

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
                <React.Fragment key={globalIndex}>
                  <div className="timeline-item-wrapper">
                    <span className="timeline-step-number">Step {globalIndex + 1}</span>
                    <div
                      className={`timeline-card ${(step.hasData || (isMultigaugeStep(step.stepName) && tabData[resolveMultigaugeTab(step.stepName)]?.objects?.[0]?.time_stamp)) ? 'completed' : 'pending'} ${(step.stepName === 'Heat Treatment' && step.hasData) || isMultigaugeStep(step.stepName) ? 'clickable-card' : ''}`}
                      onClick={
                        step.stepName === 'Heat Treatment' && step.hasData ? () => fetchHtReportForBatch(step.toolNo, selectedItem?.partId) :
                        isMultigaugeStep(step.stepName) ? () => goToMultigaugeTab(step.stepName) :
                        undefined
                      }
                      style={(step.stepName === 'Heat Treatment' && step.hasData) || isMultigaugeStep(step.stepName) ? { cursor: 'pointer' } : undefined}
                      title={
                        step.stepName === 'Heat Treatment' && step.hasData ? 'Click to view Heat Treatment report' :
                        isMultigaugeStep(step.stepName) ? 'Click to view multigauge measurement data' :
                        undefined
                      }
                    >
                      <div className="timeline-card-header"><h3>{step.stepName}</h3></div>
                      <div className="timeline-card-content">
                        {renderCardContent(step)}
                      </div>
                    </div>
                  </div>
                  {!isLastInRow && (
                    <div className="timeline-arrow-horizontal">
                      {isEvenRow ? '→' : '←'}
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        );
        if (!isLastRow) {
          const arrowColumn = isEvenRow ? itemsPerRow - 1 : 0;
          rows.push(
            <div key={`v-arrow-${i}`} className={`timeline-vertical-arrow-container ${arrowColumn === 0 ? 'left' : 'right'}`}>
              <span className="timeline-arrow-vertical">↓</span>
            </div>
          );
        }
      }
      return rows;
    };

    return (
      <div className="w68-traceability-container">
        {hasData && (
          <div className="timeline-flow-indicator">
            <div className="timeline-flow-arrow">
{/*               <span>Start</span> */}
{/*               <div className="arrow-group"><span className="arrow-line"></span><span className="arrow-head"></span></div> */}
{/*               <div className="arrow-group"><span className="arrow-line"></span><span className="arrow-head"></span></div> */}
{/*               <div className="arrow-group"><span className="arrow-line"></span><span className="arrow-head"></span></div> */}
{/*               <span>End</span> */}
            </div>
          </div>
        )}
        <div className="traceability-section">
          <h3 className="traceability-section-title"><p>{inputPinionLineLabel ? `${inputPinionLineLabel} ${sectionPartLabel} Process Traceability` : `${sectionPartLabel} Process Traceability`}</p></h3>
          {renderReportButtons(selectedItem?.partId, sectionPartLabel)}
          <div className="timeline-grid-container">{renderStepCards(inputPinionSteps, 4)}</div>
        </div>
      </div>
    );
  };

  // ------ AUTO FETCH on filter changes ------
  const fetchBoxDataByFilters = useCallback(async () => {
  if (boxDataAbortRef.current) boxDataAbortRef.current.cancel();

  setPartSearchTerm("");
  setSearchType(SearchType.DEFAULT);
  setSearchTerm("");
  setSelectedBoxId(null);
  setFilterpartdata([]);
  selectedBoxIdRef.current = null;
  setMessage(null);

  if (!lineFilter || !shipmentStatus) {
    setFilteredData([]);
    return;
  }

  setLoading(true);
  setError(null);

  const config = createRequestConfig(60000);
  boxDataAbortRef.current = config;

  try {
    const query = buildQuery();
    const url = `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${lineFilter}${query}&$top=500`;
    const response = await axios.get(url, { signal: config.signal, timeout: config.timeout });
    const rawData = response.data.objects || [];

    const processedData = rawData.map((item) => {
      const parsedDate = parseDateFromItem(item);
      return {
        box_id: item.box_id,
        date_time: item.date_time || item.time_stamp,    // keep original raw value
        parsedDate,                                      // Date object or null
        qty_1: item.qty_1,
        box_type: item.box_type,
        lp_no: item.lp_no,
        shipment_no: item.shipment_no,
        _table: lineFilter,
      };
    });

    if (processedData.length === 0) {
      showMessage("info", "No boxes found for the selected filters.");
    }

    setFilteredData(processedData);
    setFilteredBoxData(processedData);
  } catch (err) {
    if (axios.isCancel(err)) {
        console.log("Box fetch cancelled");
      } else if (err.code === 'ECONNABORTED') {
        setError("Network issue on server. Please try again.");
      } else {
        setError(err.message || "Failed to fetch box data.");
      }
    setFilteredData([]);
    setFilteredBoxData([]);
  } finally {
    setLoading(false);
    boxDataAbortRef.current = null;
  }
}, [lineFilter, startDate, endDate, shipmentStatus, showMessage]);

  // This effect triggers auto‑search whenever any filter changes
  useEffect(() => {
    if (lineFilter && shipmentStatus) {
      fetchBoxDataByFilters();
    }
  }, [lineFilter, shipmentStatus, startDate, endDate, fetchBoxDataByFilters]);

  // Empties the right-hand panel (Box Details and its part cards). It is called when a NEW search starts, so the result of the previous
  // search is never shown next to the new one - not while the new search is running and not when it finds nothing.
  const clearRightPanel = useCallback(() => {
    selectedBoxIdRef.current = null;
    setSelectedBoxId(null);
    setFilterpartdata([]);
    setBoxMasterInfo(null);
    setPartSearchTerm("");
    setCurrentTraceabilityData([]);
  }, []);

  const performSearch = useCallback(async () => {
  if (!searchTerm.trim() || searchType === SearchType.DEFAULT) return;
  if (abortControllerRef.current) abortControllerRef.current.cancel();
  const myRequestId = ++searchRequestIdRef.current;
  const isStale = () => searchRequestIdRef.current !== myRequestId;
  clearRightPanel();

  const config = createRequestConfig(30000);
  abortControllerRef.current = config;

  setLoading(true);
  setError(null);
  setMessage(null);
  if (![SearchType.BOX_ID, SearchType.PART_ID].includes(searchType)) setPartSearchTerm("");

  try {
    const searchConfig = {
      [SearchType.BOX_ID]: { tables: Object.values(line), filterKey: "box_id" },
      [SearchType.LP_NO]: { tables: Object.values(line), filterKey: "lp_no" },
      [SearchType.SHIPMENT_NO]: { tables: Object.values(line), filterKey: "shipment_no" },
      [SearchType.PART_ID]: { tables: Object.values(part), filterKey: "part_id" },
    }[searchType];
    if (!searchConfig) throw new Error("Invalid search type");

    // LP No.: the stored value may carry a suffix (6J...3682:ZA, :ZB, :ZC ...) or none (6J...7231), so it is matched by its
    // BEGINNING: typing 6J...3682 finds 6J...3682, 6J...3682:ZA, 6J...3682:ZB ... Typing the suffix too (6J...3682:ZA) narrows it.
    // The other search types still need an exact match.
    const term = searchTerm.trim();
    const filterExpr = searchType === SearchType.LP_NO
      ? `startswith(${searchConfig.filterKey}, '${term.replace(/'/g, "''")}')`
      : `${searchConfig.filterKey} eq '${term}'`;

    const searchPromises = searchConfig.tables.map(async (table) => {
      try {
        const response = await axios.get(
          `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${table}?$filter=${filterExpr}&$top=100`,
          { signal: config.signal, timeout: config.timeout }
        );
        return (response.data.objects || []).map((item) => ({
          ...item,
          date_time: item.date_time || item.time_stamp,
          _table: table,
        }));
      } catch (err) {
        if (axios.isCancel(err)) throw err;
        console.warn(`Search in ${table} failed:`, err.message);
        return [];
      }
    });

    const results = await Promise.allSettled(searchPromises);
    if (isStale()) return;                       // a newer search has started meanwhile
    const combinedResults = results
      .filter(r => r.status === 'fulfilled')
      .map(r => r.value)
      .flat()
      .map((item) => {
        const parsedDate = parseDateFromItem(item);
        return {
          ...item,
          date_time: item.date_time || item.time_stamp, // keep raw
          parsedDate,
        };
      });

    const uniqueResults = combinedResults.reduce((acc, current) => {
      if (!acc.find(item => item.box_id === current.box_id)) acc.push(current);
      return acc;
    }, []);

    if (uniqueResults.length === 0) {
      showMessage("info", "No results found for the given search term.");
    }

    setSearchResults(uniqueResults);
    setFilteredData(uniqueResults);
    setFilteredBoxData(uniqueResults);
  } catch (err) {
    if (isStale()) return;
    if (axios.isCancel(err)) {
      console.log("Search cancelled");
    } else if (err.code === 'ECONNABORTED') {
      setError('Search timed out. Please try a more specific search term.');
    } else {
      setError(err.message || "Search failed.");
    }
    setSearchResults([]);
    setFilteredData([]);
  } finally {
    if (!isStale()) {
      setLoading(false);
      abortControllerRef.current = null;
    }
  }
}, [searchType, searchTerm, showMessage, clearRightPanel]);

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

  const fetchBoxDetails = useCallback(async (boxId, currentLineFilter) => {
    setLoading(true);
    setError(null);
    setMessage(null);

    const config = createRequestConfig(20000);
    try {
      const validBoxId = selectedBoxIdRef.current || boxId;
      if (!validBoxId) throw new Error("No box ID provided");

      let partFilterTable;
      let additionalFilter = "";

      switch (currentLineFilter) {
        case line.IM_LINE:
        case line.PM_LINE: partFilterTable = part.IM_LINE; break;
        case line.INPUT_PINION_LINE: partFilterTable = part.INPUT_PINION_LINE; break;
        case line.INTERMEDIATE_LINE: partFilterTable = part.INTERMEDIATE_LINE; break;
        case line.W68_INTERMEDIATE_ASSEMBLY:
        case line.W68_INPUT_PINION: partFilterTable = part.W68_INTERMEDIATE_ASSEMBLY; break;
        case line.W68_ROTOR_SHAFT:
          partFilterTable = part.W68_ROTOR_SHAFT;
          break;
        case line["4DU_ROTOR_SHAFT"]: partFilterTable = part["4DU_ROTOR_SHAFT"]; break;
        case line["3DU_INPUT_PINION"]: partFilterTable = part["3DU_INPUT_PINION"]; break;
        case line.IRONMAN_ROTOR_SHAFT: partFilterTable = part.IRONMAN_ROTOR_SHAFT; break;
        default: throw new Error("Invalid lineFilter");
      }

      const response = await axios.get(
        `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${partFilterTable}?$filter=box_id eq '${validBoxId}'${additionalFilter}`,
        { signal: config.signal, timeout: config.timeout }
      );
      const objects = response.data.objects || [];
      if (selectedBoxIdRef.current !== validBoxId) return;     // another box was opened (or a new search started) meanwhile
      if (objects.length === 0) {
        showMessage("info", "No parts found in this box.");
      }
      setFilterpartdata(objects);
    } catch (err) {
      if (selectedBoxIdRef.current && selectedBoxIdRef.current !== boxId) return;     // an error of a box that is no longer the open one
      if (axios.isCancel(err)) {
        console.log("box details fetch cancelled");
      } else if (err.code === 'ECONNABORTED') {
        setError("Network issue on server. Please try again.");
      } else {
        setError("Failed to fetch box details.");
      }
      setFilterpartdata([]);
    } finally {
      config.cancel();
      setLoading(false);
    }
  }, [showMessage]);


  // The box's own row (LP No., shipment ...). Looks in the box table of the line first, then in the other box
  // tables (one part table serves several lines). Ignored if another box was selected meanwhile.
  const loadBoxMaster = async (boxId, preferredTable) => {
    const config = createRequestConfig(20000);
    const ask = async (table) => {
      try {
        const response = await axios.get(
          `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${table}?$filter=box_id eq '${boxId}'&$top=1`,
          { signal: config.signal, timeout: config.timeout }
        );
        return (response.data.objects || [])[0] || null;
      } catch (err) {
        if (axios.isCancel(err)) throw err;
        return null;
      }
    };
    try {
      let row = preferredTable ? await ask(preferredTable) : null;
      if (!row) {
        const others = Object.values(line).filter((t, i, all) => t !== preferredTable && all.indexOf(t) === i);
        row = (await Promise.all(others.map(ask))).find(Boolean) || null;
      }
      if (selectedBoxIdRef.current === boxId) {
        setBoxMasterInfo(row ? { ...row, box_id: boxId, parsedDate: parseDateFromItem(row) } : null);
      }
    } catch (err) {
      /* cancelled: nothing to show */
    } finally {
      config.cancel();
    }
  };

  const handleBoxidClick = async (boxId) => {
    setSelectedBoxId(boxId);
    selectedBoxIdRef.current = boxId;
    setFilterpartdata([]);                       // not the parts of the previously opened box while this one loads
    setBoxMasterInfo(null);
    setPartSearchTerm(searchType === SearchType.PART_ID && searchTerm ? searchTerm : "");
    setCurrentTraceabilityData([]);
    setShaft_dpm("N/A");
    setGear_dpm("N/A");

    const foundBox = searchResults.find(item => item.box_id === boxId) || filteredBoxData.find(item => item.box_id === boxId);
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
        kln_w68_rotor_box_master: line.W68_ROTOR_SHAFT,
        kln_4du_rotor_box_master: line["4DU_ROTOR_SHAFT"],
        kln_3du_input_box_master: line["3DU_INPUT_PINION"],
        kln_4du_rotor_part_master: line["4DU_ROTOR_SHAFT"],
        kln_3du_input_part_master: line["3DU_INPUT_PINION"],
        kln_ironman_box_master: line.IRONMAN_ROTOR_SHAFT,
        kln_ironman_part_master: line.IRONMAN_ROTOR_SHAFT,
      };
      const derivedLineFilter = tableToLineFilter[foundBox._table];
      if (Object.values(part).includes(foundBox._table)) loadBoxMaster(boxId, derivedLineFilter);   // Part ID search: get LP No. / shipment from the box row
      if (derivedLineFilter) {
        setLineFilter(derivedLineFilter);
        selectedBoxIdRef.currentLineFilter = derivedLineFilter;
        await fetchBoxDetails(boxId, derivedLineFilter);
      }
    }
    setPartSearchTerm(searchType === SearchType.PART_ID && searchTerm ? searchTerm : "");
  };

  const handlePartClick = async (partId) => {
    setMessage(null);
    // Bump the request token immediately — any response tied to an older
    // token (e.g. the user clicked a different part before this one finished)
    // gets ignored instead of clobbering newer state.
    const myRequestId = ++partClickRequestIdRef.current;
    const isStale = () => partClickRequestIdRef.current !== myRequestId;

    let mul_1_api, mul_2_api, mul_3_api, tabsArr;
    switch (lineFilter) {
      case line.IM_LINE: mul_1_api = "kln_mul_im_od"; mul_2_api = "kln_mul_im_pcd"; mul_3_api = null; tabsArr = ["PCD", "OD", "Process Traceability"]; break;
      case line.PM_LINE: mul_1_api = "kln_mul_pm_od"; mul_2_api = "kln_mul_pm_pcd"; mul_3_api = null; tabsArr = ["PCD", "OD", "Process Traceability"]; break;
      case line.INTERMEDIATE_LINE: mul_1_api = "kln_mul_intermediate_od_grt_1"; mul_2_api = null; mul_3_api = null; tabsArr = ["OD", "Process Traceability"]; break;
      case line.INPUT_PINION_LINE: mul_1_api = "kln_input_mul_od"; mul_2_api = "kln_input_mul_pcd"; mul_3_api = null; tabsArr = ["PCD", "OD", "Process Traceability"]; break;
      case line.W68_INTERMEDIATE_ASSEMBLY: mul_1_api = "kln_mul_w68_inter_od_grt"; mul_2_api = null; mul_3_api = null; tabsArr = ["OD_GRT", "Process Traceability"]; break;
      case line.W68_INPUT_PINION: mul_1_api = "kln_w68_input_mul_od"; mul_2_api = "kln_w68_input_mul_pcd"; mul_3_api = null; tabsArr = ["PCD", "OD", "Process Traceability"]; break;
      case line.W68_ROTOR_SHAFT:
        mul_1_api = "kln_mul_w68_rotor_final_mg"; mul_2_api = null; mul_3_api = null;
        tabsArr = ["Final_MG", "Process Traceability"];
        break;
      case line["4DU_ROTOR_SHAFT"]:
        mul_1_api = "kln_mul_4du_rotor_od"; mul_2_api = null; mul_3_api = null;
        tabsArr = ["OD", "Process Traceability"];
        break;
      case line["3DU_INPUT_PINION"]:
        mul_1_api = "kln_mul_3du_input_od";
        mul_2_api = "kln_mul_3du_input_pcd";
        mul_3_api = "kln_mul_3du_input_oiltube";
        tabsArr = ["Final_PCD", "Final_OD", "Final_OilTube", "Process Traceability"];
        break;
      case line.IRONMAN_ROTOR_SHAFT:
        mul_1_api = IRONMAN_ID_VIEW; mul_2_api = IRONMAN_PCD_VIEW; mul_3_api = null;
        tabsArr = ["ID", "PCD"];            // no "Process Traceability" tab: there is no timeline data for this line yet
        break;
      default: return;
    }

    // Open the modal and show its default tab RIGHT AWAY — don't wait for any
    // network call. Each tab's content area shows its own "no data yet" state
    // (tabData[tab] starts undefined) until its specific fetch resolves, so
    // the modal never sits blank/frozen behind a full-page loader.
    setTabs(tabsArr);
    setActiveTab(tabsArr[0]);
    setSelectedItem({ partId });
    setTabData({});
    setCurrentTraceabilityData([]);
    setShaft_dpm("N/A");
    setGear_dpm("N/A");
    setIsModalOpen(true);

    const config = createRequestConfig(55000);

    try {
      // Traceability is fired here but NOT awaited — it now runs concurrently
      // with the measurement (OD/PCD/etc.) fetches below instead of blocking
      // them. Whichever finishes first paints first.
      const traceabilityLineValue = traceabilityLineMap[lineFilter];
      if (traceabilityLineValue) {
        setTraceabilityLoading(true);
        fetchTraceabilityForPart(partId, traceabilityLineValue).then(traceData => {
          if (isStale()) return;
          setCurrentTraceabilityData(traceData);
          setTraceabilityLoading(false);
          // Background-prefetch any Heat Treatment report(s) this part's
          // traceability references, so clicking the step later is instant
          // instead of showing a spinner.
          const seenBatchIds = new Set();
          traceData.forEach(record => {
            if (record.process === "Heat Treatment" && record.tool && !seenBatchIds.has(record.tool)) {
              seenBatchIds.add(record.tool);
              prefetchHtReportForBatch(record.tool);
            }
          });
        });
      }

      // Fetch sub-part IDs for W68 Intermediate Assembly (like done for INTERMEDIATE_LINE)
      if (lineFilter === line.W68_INTERMEDIATE_ASSEMBLY) {
        try {
          const subPartRes = await axios.get(
            `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${part.W68_INTERMEDIATE_ASSEMBLY}?$filter=part_id eq '${partId}'`,
            { signal: config.signal, timeout: config.timeout }
          );
          if (isStale()) return;
          const obj = subPartRes.data?.objects?.[0];

            if (obj) {
                setSub_part_one(obj.sub_part_one || "N/A");
                setSub_part_two(obj.sub_part_two || "N/A");
                setAssbly_No(obj.part_id || "N/A");

                setShaft_dpm(obj.shaft_dpm || "N/A");
                setGear_dpm(obj.gear_dpm || "N/A");
            }
        } catch (e) { console.warn("Sub-part fetch for W68 assembly failed", e); }
      }

      let mul1Response, mul2Response, mul3Response;
      if (lineFilter === line["3DU_INPUT_PINION"]) {
        [mul1Response, mul2Response, mul3Response] = await Promise.all([
          axios.get(`https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${mul_1_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT'&$orderby=Time_Stamp desc&$top=1`, { signal: config.signal, timeout: config.timeout })
            .then(res => { if (!isStale()) setTabData(prev => ({ ...prev, Final_OD: res.data })); return res; }),
          axios.get(`https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${mul_2_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT'&$orderby=Time_Stamp desc&$top=1`, { signal: config.signal, timeout: config.timeout })
            .then(res => { if (!isStale()) setTabData(prev => ({ ...prev, Final_PCD: res.data })); return res; }),
          axios.get(`https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${mul_3_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT'&$orderby=Time_Stamp desc&$top=1`, { signal: config.signal, timeout: config.timeout })
            .then(res => { if (!isStale()) setTabData(prev => ({ ...prev, Final_OilTube: res.data })); return res; }),
        ]);

        if (isStale()) return;

        const hasMeasurementData =
          (mul1Response?.data?.objects?.length > 0) ||
          (mul2Response?.data?.objects?.length > 0) ||
          (mul3Response?.data?.objects?.length > 0);

        if (!hasMeasurementData) {
          showMessage("info", "No measurement data found for this part.");
        }

        setSelectedItem({ partId, mul_1: mul1Response?.data, mul_2: mul2Response?.data, mul_3: mul3Response?.data });
      } else {
        if (!mul_1_api) {
          mul1Response = { data: null };
          mul2Response = { data: null };
        } else if (lineFilter === line.W68_INTERMEDIATE_ASSEMBLY) {
          mul1Response = await axios.get(
            `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${mul_1_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT'&$orderby=Time_Stamp desc&$top=1`,
            { signal: config.signal, timeout: config.timeout }
          );
          if (!isStale()) setTabData(prev => ({ ...prev, OD_GRT: mul1Response?.data, INOUT: showTimeline }));
        } else if (lineFilter === line.INTERMEDIATE_LINE) {
          // Sub-part (shaft/gear ID + dpm) is independent of the OD/PCD
          // measurement fetch, so kick it off in parallel instead of waiting
          // for the measurement chain to finish first.
          const subPartPromise = axios.get(
            `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${part.INTERMEDIATE_LINE}?$filter=part_id eq '${partId}'`,
            { signal: config.signal, timeout: config.timeout }
          ).then(subPartRes => {
            if (isStale()) return;
            const obj = subPartRes.data?.objects?.[0];
            if (obj) {
              setSub_part_one(obj.sub_part_one || "N/A");
              setSub_part_two(obj.sub_part_two || "N/A");
              setAssbly_No(obj.part_id || "N/A");
              setShaft_dpm(obj.shaft_dpm || "N/A");
              setGear_dpm(obj.gear_dpm || "N/A");
            }
          }).catch(e => { console.warn("Sub-part fetch failed", e); });

          // One OD tab. kln_mul_intermediate_od_grt_1 reads OD_GRT_ASSLY_1 and
          // falls back to OD_GRT_ASSLY_2 for parts that only exist there, so a
          // single request covers both stations.
          mul1Response = await axios.get(`https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${mul_1_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT'&$orderby=Time_Stamp desc&$top=1`, { signal: config.signal, timeout: config.timeout })
            .then(res => { if (!isStale()) setTabData(prev => ({ ...prev, OD: res.data })); return res; });
          mul2Response = { data: null };
          if (!isStale()) setTabData(prev => ({ ...prev, INOUT: showTimeline }));
          await subPartPromise;
        } else if (lineFilter === line.IRONMAN_ROTOR_SHAFT) {
          // Ironman Rotor Shaft: two gauges, tab ID and tab PCD
          [mul1Response, mul2Response] = await Promise.all([
            axios.get(`https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${mul_1_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT'&$orderby=Time_Stamp desc&$top=1`, { signal: config.signal, timeout: config.timeout })
              .then(res => { if (!isStale()) setTabData(prev => ({ ...prev, ID: res.data })); return res; }),
            axios.get(`https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${mul_2_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT'&$orderby=Time_Stamp desc&$top=1`, { signal: config.signal, timeout: config.timeout })
              .then(res => { if (!isStale()) setTabData(prev => ({ ...prev, PCD: res.data })); return res; }),
          ]);
        } else {
          [mul1Response, mul2Response] = await Promise.all([
            axios.get(`https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${mul_1_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT'&$orderby=Time_Stamp desc&$top=1`, { signal: config.signal, timeout: config.timeout })
              .then(res => { if (!isStale()) setTabData(prev => ({ ...prev, OD: res.data, OD_GRT: res.data })); return res; }),
            mul_2_api
              ? axios.get(`https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${mul_2_api}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT'&$orderby=Time_Stamp desc&$top=1`, { signal: config.signal, timeout: config.timeout })
                  .then(res => { if (!isStale()) setTabData(prev => ({ ...prev, PCD: res.data })); return res; })
              : Promise.resolve({ data: null }),
          ]);
        }

        if (isStale()) return;

        const hasMeasurementData = mul1Response?.data?.objects?.length > 0 || mul2Response?.data?.objects?.length > 0;
        if (!hasMeasurementData && mul_1_api) {
          showMessage("info", "No measurement data found for this part.");
        }

        setSelectedItem({ partId, mul_1: mul1Response?.data, mul_2: mul2Response?.data });
        // Final consolidated write — harmless if the incremental .then() above
        // already set the same values; this is just a safety net (e.g. covers
        // the W68_ROTOR_SHAFT / 4DU_ROTOR_SHAFT single-endpoint branches that
        // don't have an incremental update of their own above).
        if (lineFilter === line.W68_ROTOR_SHAFT) {
          setTabData(prev => ({ ...prev, Final_MG: mul1Response?.data, INOUT: showTimeline }));
        } else if (lineFilter === line["4DU_ROTOR_SHAFT"]) {
          setTabData(prev => ({ ...prev, OD: mul1Response?.data }));
        }
      }
    } catch (err) {
      if (isStale()) return;
      if (axios.isCancel(err)) {
        console.log("Measurement request cancelled");
      } else if (err.code === 'ECONNABORTED') {
        setError("Measurement data request timed out.");
      } else if (err.response?.status !== 404) {
        setError("Failed to fetch part measurement data");
      }
    } finally {
      config.cancel();
    }
  };


  // The box that is open in the details panel, found by the Box ID that was clicked.
  // (The panel used to read the FIRST item of the box list, so every box showed the
  // first box's LP No., date and shipment.)
  const selectedBox = selectedBoxId
    ? filteredBoxData.find((b) => b.box_id === selectedBoxId) ||
      searchResults.find((b) => b.box_id === selectedBoxId) ||
      null
    : null;

  // Box search: the clicked row is the box row. Part ID search: the box row was fetched separately.
  const boxExtra = boxMasterInfo && boxMasterInfo.box_id === selectedBoxId ? boxMasterInfo : null;
  const boxLpNo = selectedBox?.lp_no || boxExtra?.lp_no;
  const boxShipmentNo = selectedBox?.shipment_no || boxExtra?.shipment_no;

  const filteredParts = filterpartdata
    .filter((item) => item.part_id && item.part_id.toLowerCase().includes((partSearchTerm || "").toLowerCase()))
    .filter((item, index, self) => index === self.findIndex((t) => t.part_id === item.part_id));

  const convertToCSV = (data, headers, renameMap = {}) => {
    if (!data || data.length === 0) return null;
    const displayHeaders = headers.map(h => renameMap[h] || h);
    const csvHeaders = displayHeaders.join(",") + "\n";
    const csvRows = data
      .map((row) =>
        headers.map((header) => {
          const value = row[header];
          return value !== undefined && value !== null ? value : "";
        }).join(",")
      )
      .join("\n");
    return csvHeaders + csvRows;
  };

  const updateProgress = async (setterFn, value) => {
    return new Promise((resolve) => {
      requestAnimationFrame(() => {
        setTimeout(() => {
          setterFn(value);
          resolve();
        }, 0);
      });
    });
  };

  const runExport = async (ctx) => {
  // Screen updates of the run are skipped while it goes on in the background (prefetch); the button switches them on.
  const exportSay = (text) => { if (!ctx.silent) setExportMessage(text); };
  const exportProg = async (value) => { if (!ctx.silent) await updateProgress((v) => setExportProgress((prev) => Math.max(prev, v)), value); };   // the bar never goes back
  const exportFail = (text) => { ctx.failed = text; if (ctx.silent) ctx.failedSilently = true; else setError(text); };
  const lineFilter = ctx.lineFilter;      // fixed when the run starts: the user may select another box meanwhile
  try {
    await exportProg(0);
    exportSay("🔍 Fetching box information…");
    const exportT0 = performance.now();                      // timing, printed to the console at the end
    const exportStats = { requests: 0, rows: 0, plan: "one by one", ms: {} };
    const mark = (name) => { exportStats.ms[name] = Math.round(performance.now() - exportT0); };

    if (!ctx.boxId) {
      exportFail("Invalid Box ID");
      return;
    }
    const validBoxId = ctx.boxId;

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
      case line.W68_ROTOR_SHAFT:
        exportPartfilter = part.W68_ROTOR_SHAFT;
        break;
      case line["4DU_ROTOR_SHAFT"]:
        exportPartfilter = part["4DU_ROTOR_SHAFT"];
        break;
      case line["3DU_INPUT_PINION"]:
        exportPartfilter = part["3DU_INPUT_PINION"];
        break;
      case line.IRONMAN_ROTOR_SHAFT:
        exportPartfilter = part.IRONMAN_ROTOR_SHAFT;
        break;
      default:
        exportFail("Invalid lineFilter");
        return;
    }

    // The export view (if the line has one): all measurements of the box in one request, asked at the same time as the other two.
    const viewDef = EXPORT_VIEWS[lineFilter];
    const viewCfg = viewDef && !((exportViewPausedUntil[viewDef.view] || 0) > Date.now()) ? viewDef : null;
    const fetchViewRows = async () => {
      try {
        const all = [];
        let url = `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${viewCfg.view}?$filter=box_id eq '${validBoxId}'`;
        while (url) {
          if (ctx.cancelled) return null;
          exportStats.requests += 1;
          const res = await axios.get(url, { timeout: 120000 });
          const objs = res.data.objects || [];
          exportStats.rows += objs.length;
          all.push(...objs);
          url = res.data['@odata.nextLink'] || null;
        }
        return all;
      } catch (e) {
        return null;                       // the view does not exist (yet) or failed: the export below works as before
      }
    };

    const fetchViewRowsInBudget = () => new Promise((resolve) => {
      const timer = setTimeout(() => { exportViewPausedUntil[viewCfg.view] = Date.now() + EXPORT_VIEW_PAUSE_MS; resolve(null); }, EXPORT_VIEW_BUDGET_MS);
      fetchViewRows().then((rows) => {
        clearTimeout(timer);
        if (rows === null && !ctx.cancelled) exportViewPausedUntil[viewCfg.view] = Date.now() + EXPORT_VIEW_PAUSE_MS;       // missing or failing: stop asking for a while
        resolve(rows);
      });
    });

    exportStats.requests += 2;
    const [boxRes, partsRes, viewRows] = await Promise.all([
      axios.get(`https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${lineFilter}?$filter=box_id eq '${validBoxId}'&$top=1`, { timeout: 120000 }),
      axios.get(`https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${exportPartfilter}?$filter=box_id eq '${validBoxId}'`, { timeout: 120000 }),
      viewCfg ? fetchViewRowsInBudget() : null,
    ]);

    await exportProg(10);
    mark("box+parts");
    if (ctx.cancelled) return null;
    exportSay("✅ Box and part list fetched. Preparing measurement data…");

    const partsData = partsRes.data.objects || [];
    if (partsData.length === 0) {
      exportFail("No parts found for the selected box.");
      return;
    }

    // Measurements from the export view, by part. Used only when the view has a row for EVERY part of the box (the local copy
    // behind it can be a minute behind); otherwise the view is ignored and the measurements are fetched as before.
    let viewMeas = null;
    if (viewCfg && viewRows) {
      const byPart = new Map();
      viewRows.forEach(r => {
        const row = {};
        Object.keys(r).forEach(k => { row[k.toLowerCase()] = r[k]; });
        if (row.part_id && !byPart.has(row.part_id)) byPart.set(row.part_id, row);
      });
      if (partsData.every(p => byPart.has(p.part_id))) {
        viewMeas = {};
        partsData.forEach(p => {
          const row = byPart.get(p.part_id);
          const meas = {};
          Object.entries(viewCfg.tabs).forEach(([tab, pre]) => {
            const ts = row[pre + 'time_stamp'];
            if (ts === null || ts === undefined) { meas[tab] = {}; return; }       // no ACCEPT measurement for this part
            const rid = row[pre + 'result_id'];
            const obj = { result_id: rid !== undefined && rid !== null ? rid : 'ACCEPT', time_stamp: ts };
            Object.keys(row).forEach(k => {
              if (k.startsWith(pre) && /^d\d+$/.test(k.slice(pre.length))) obj[k.slice(pre.length)] = row[k];
            });
            meas[tab] = obj;
          });
          viewMeas[p.part_id] = meas;
        });
        // A view that has the parts but not one single measurement for the whole box does not match the gauge tables (another part number
        // format, another parts table): trust it only when it found a measurement for at least one part; otherwise export the normal way.
        const anyMeasurement = partsData.some(p => Object.values(viewMeas[p.part_id]).some(o => Object.keys(o).length > 0));
        if (!anyMeasurement) {
          viewMeas = null;
          console.warn(`[export] ${viewCfg.view} returned no measurement for any part of box ${validBoxId}; exporting the normal way`);
        }
      }
    }

    // this box's own row; if the request finds nothing (e.g. the line was guessed from a part table) use what the page already has
    const boxInfo = boxRes.data.objects[0] || boxExtra || selectedBox || {};
    const allCsvData = [];

    // ---------- Helpers ----------
    // Every measurement request goes through this gate: at most 6 at a time (the browser allows 6 per server anyway). When one
    // finishes, its slot goes straight to the next waiting request, so no slot sits idle (the two tabs share the 6 slots).
    // In the background (prefetch) only 3 run at a time, so the page stays responsive; 6 as soon as the user waits for the file.
    const gateSize = () => (ctx.silent ? 3 : 6);
    let gateActive = 0;
    const gateQueue = [];
    const gatePump = () => { while (gateQueue.length && gateActive < gateSize()) { gateActive++; gateQueue.shift()(); } };
    ctx.pump = gatePump;
    const gate = async (fn) => {
      await new Promise(resolve => { gateQueue.push(resolve); gatePump(); });
      try {
        if (ctx.cancelled) throw new Error("export cancelled");
        return await fn();
      } finally { gateActive--; gatePump(); }
    };

    const fetchAllPages = async (baseUrl, signal) => {
      let all = [];
      let url = baseUrl;
      let incomplete = false;
      while (url) {
        let resp = null;
        for (let attempt = 0; attempt < 3 && !resp; attempt++) {          // a failed page is tried again, twice
          try {
            resp = await gate(() => axios.get(url, { signal, timeout: 60000 }));
          } catch (e) {
            if (ctx.cancelled) throw e;
            console.warn(`Pagination error (attempt ${attempt + 1} of 3):`, e.message);
            if (attempt < 2) await new Promise(r => setTimeout(r, 400 * (attempt + 1)));
          }
        }
        if (!resp) { incomplete = true; break; }                           // gave up: the list stops here
        exportStats.requests += 1;
        exportStats.rows += (resp.data.objects || []).length;
        all = all.concat(resp.data.objects || []);
        url = resp.data['@odata.nextLink'] || null;
      }
      all.incomplete = incomplete;
      return all;
    };

    const animateProgressTo = (from, to, stepMs = 500) => {
      let stop = false;
      let resolvePromise;
      const promise = new Promise(resolve => { resolvePromise = resolve; });
      const run = async () => {
        let current = from;
        while (!stop && current < to) {
          current = Math.min(current + 1, to);
          await exportProg(current);
          await new Promise(r => setTimeout(r, stepMs));
        }
        resolvePromise();
      };
      run();
      return { stop: () => { stop = true; }, promise };
    };

    const getMeasurementConfig = () => {
      switch (lineFilter) {
        case line.IM_LINE:           return { tables: ['kln_mul_im_od', 'kln_mul_im_pcd'], tabs: ['OD', 'PCD'] };
        case line.PM_LINE:           return { tables: ['kln_mul_pm_od', 'kln_mul_pm_pcd'], tabs: ['OD', 'PCD'] };
        case line.INPUT_PINION_LINE: return { tables: ['kln_input_mul_od', 'kln_input_mul_pcd'], tabs: ['OD', 'PCD'] };
        case line.INTERMEDIATE_LINE: return { tables: ['kln_mul_intermediate_od_grt_1'], tabs: ['OD'] };
        case line.W68_INTERMEDIATE_ASSEMBLY: return { tables: ['kln_mul_w68_inter_od_grt'], tabs: ['OD_GRT'] };
        case line.W68_INPUT_PINION:  return { tables: ['kln_w68_input_mul_od', 'kln_w68_input_mul_pcd'], tabs: ['OD', 'PCD'] };
        case line.W68_ROTOR_SHAFT:   return { tables: ['kln_mul_w68_rotor_final_mg'], tabs: ['Final_MG'] };
        case line["4DU_ROTOR_SHAFT"]: return { tables: ['kln_mul_4du_rotor_od'], tabs: ['OD'] };
        case line["3DU_INPUT_PINION"]: return { tables: ['kln_mul_3du_input_od', 'kln_mul_3du_input_pcd', 'kln_mul_3du_input_oiltube'], tabs: ['Final_OD', 'Final_PCD', 'Final_OilTube'] };
        case line.IRONMAN_ROTOR_SHAFT: return { tables: [IRONMAN_ID_VIEW, IRONMAN_PCD_VIEW], tabs: ['ID', 'PCD'] };
        default: return { tables: [], tabs: [] };
      }
    };
    const { tables: measTables, tabs: measTabs } = getMeasurementConfig();

    const buildDimensionRow = (measObjectsByTab) => {
      const row = {};
      const lineMapping = DIMENSION_FIELDS[lineFilter];
      if (!lineMapping) return row;
      Object.keys(lineMapping).forEach(tab => {
        const dimFields = lineMapping[tab];
        const measObj = measObjectsByTab[tab] || {};
        const hasData = Object.keys(measObj).length > 0;
        let prefix;
        if (tab === 'OD' || tab === 'Final_OD' || tab === 'OD_GRT' || tab === 'Final_MG') prefix = 'd';
        else if (tab === 'OD2') prefix = 'od2_d';
        else if (tab === 'ID') prefix = 'id_d';
        else if (tab === 'PCD' || tab === 'Final_PCD') prefix = 'pcd_d';
        else if (tab === 'Final_OilTube') prefix = 'oil_d';
        else prefix = 'd';
        dimFields.forEach((field, idx) => {
          row[`${prefix}${idx + 1}`] = hasData
            ? (measObj[field] !== undefined && measObj[field] !== null ? measObj[field] : "N/A")
            : "N/A";
        });
      });
      return row;
    };

    // ---------- Helpers for part_id format ----------
    const extractPrefix = (id) => {
      const pos = id?.lastIndexOf(':');
      return pos > 0 ? id.substring(0, pos + 1) : id;
    };
    const getBareSerial = (pid) => {
      const colonIdx = pid.lastIndexOf(':');
      return colonIdx > 0 ? pid.substring(colonIdx + 1) : pid;
    };

    const firstPrefix = extractPrefix(partsData[0]?.part_id);
    const samePrefix = partsData.every(p => extractPrefix(p.part_id) === firstPrefix);

    // A box whose serials fall into a few ranges (e.g. 750 consecutive serials = 1 range; 305 parts from 12 days = 12 ranges)
    // needs only a handful of requests, so the "everything with this prefix" request (tens of thousands of rows, dozens
    // of pages) is skipped for it. Parts of SEVERAL prefixes (-A: and -B:) count as separate ranges and work the same way.
    const pfxOf = (p) => (p.part_id.includes(':') ? extractPrefix(p.part_id) : '');
    const MAX_FAST_RANGES = 60;     // a box that fits in at most 60 ranges is asked by range; wider spread: the old plans
    const chooseRangeWidth = () => {
      let best = 0, bestCount = Infinity;
      for (const k of [3, 4]) {     // k trailing characters of the serial stay open: 1000 or 10000 serials per request
        const ranges = new Set();
        partsData.forEach(p => { const b = getBareSerial(p.part_id); ranges.add(pfxOf(p) + '\u0001' + b.slice(0, Math.max(1, b.length - k))); });
        if (ranges.size < bestCount) { best = k; bestCount = ranges.size; }   // the wider range only wins if it needs FEWER requests
      }
      return bestCount <= MAX_FAST_RANGES ? best : 0;
    };
    const fastK = measTables.length > 0 ? chooseRangeWidth() : 0;

    const measByPartId = {};
    if (viewMeas) Object.assign(measByPartId, viewMeas);

    // ---------- Helper: fetch a single measurement for one part from one table ----------
    const fetchSingleMeas = async (partId, table) => {
      const bareSerial = getBareSerial(partId);
      exportStats.requests += 1;
      try {
        // Try full part_id first
        let res = await gate(() => axios.get(
          `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${table}?$filter=part_nbr eq '${partId}' and result_id eq 'ACCEPT'&$orderby=Time_Stamp desc&$top=1`,
          { timeout: 95000 })
        );
        // If no result, retry with bare serial (covers tables that store part_nbr without prefix)
        if (!res.data.objects?.length && bareSerial !== partId) {
          exportStats.requests += 1;
          res = await gate(() => axios.get(
            `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/${table}?$filter=part_nbr eq '${bareSerial}' and result_id eq 'ACCEPT'&$orderby=Time_Stamp desc&$top=1`,
            { timeout: 95000 })
          );
        }
        return res.data.objects?.[0] || null;
      } catch {
        return null;
      }
    };

    if (viewMeas) {
      exportStats.plan = "export view";
      exportSay("📦 Measurements received from the export view…");
    } else if (measTables.length > 0 && (samePrefix || fastK)) {
      // ---- BULK FETCH (paginated) / BOX RANGES ----
      exportStats.plan = fastK ? `box ranges (${Math.pow(10, fastK)} serials per request)` : "prefix bulk + ranges";
      exportSay(fastK ? "📦 Fetching the measurements of this box…" : "📦 Fetching all measurement data…");
      const anim = fastK ? { stop: () => {}, promise: Promise.resolve() } : animateProgressTo(5, 60);
      try {
        const baseUrl = `https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/`;

        // Fetch using the full prefix (covers tables that store part_nbr with prefix)
        const filterByFullPrefix = `startswith(part_nbr, '${firstPrefix}') and result_id eq 'ACCEPT'`;
        // fastK (a dense box, see above): skip "everything with this prefix"; the second pass below asks by serial range
        const tableResults = await Promise.all(
          measTables.map(table =>
            fastK ? [] : fetchAllPages(`${baseUrl}${table}?$filter=${filterByFullPrefix}&$orderby=Time_Stamp desc`, null)
          )
        );

        // Build maps keyed by part_nbr
        const mapPerTable = measTables.map(() => new Map());
        tableResults.forEach((objs, idx) => {
          objs.forEach(obj => {
            if (!mapPerTable[idx].has(obj.part_nbr)) {
              mapPerTable[idx].set(obj.part_nbr, obj);
            }
          });
        });

        // For INTERMEDIATE_LINE: merge two OD tables (prefer first)
        if (lineFilter === line.INTERMEDIATE_LINE && mapPerTable.length >= 2) {
          const merged = new Map();
          mapPerTable[0].forEach((v, k) => merged.set(k, v));
          mapPerTable[1].forEach((v, k) => { if (!merged.has(k)) merged.set(k, v); });
          mapPerTable[0] = merged;
          mapPerTable.splice(1);
        }

        // First pass: fill from bulk results
        partsData.forEach(p => {
          const pid = p.part_id;
          const bareSerial = getBareSerial(pid);
          measByPartId[pid] = {};
          measTabs.forEach((tab, idx) => {
            if (idx < mapPerTable.length) {
              // Try full part_id key first, then bare serial key
              const obj = mapPerTable[idx].get(pid) || mapPerTable[idx].get(bareSerial) || null;
              measByPartId[pid][tab] = obj || {};
            } else {
              measByPartId[pid][tab] = {};
            }
          });
        });

        // Second pass. The first request asks for EVERY measurement with this part-number prefix, newest first.
        // For a part that is not in its answer (the answer stopped early, or the table keeps the serial without the
        // prefix) the measurement is asked for again - but by SERIAL RANGE, not part by part: serials that differ only in
        // their last 2 characters (<= 100 parts) are one request. A 750-part box used to need 1500-3000 requests here
        // (the bar stood at 74 % for half an hour); now it needs a few dozen.
        const missedParts = partsData.filter(p => {
          const pid = p.part_id;
          // A part is "missed" if its PRIMARY measurement tab (index 0) came back empty
          return Object.keys(measByPartId[pid]?.[measTabs[0]] || {}).length === 0;
        });

        if (missedParts.length > 0) {
          anim.stop();
          await anim.promise;
          const PROG_FROM = fastK ? 12 : 60;
          await exportProg(PROG_FROM);

          const BUCKET_TAIL = fastK || 2;   // serials that differ only in their last characters share one request
          const MAX_BUCKETS = 60;           // more ranges than this: one request per part, as before
          const POOL = 6;           // the gate above lets 6 requests run at once in total; more workers only queue
          const tablesOfTab = (i) => (lineFilter === line.INTERMEDIATE_LINE && i === 0 && measTables.length > 1)
            ? [measTables[0], measTables[1]] : [measTables[i]];
          const isMissing = (p, i) => Object.keys(measByPartId[p.part_id][measTabs[i]] || {}).length === 0;
          const rangeKey = (p) => { const bare = getBareSerial(p.part_id); return pfxOf(p) + '\u0001' + bare.slice(0, Math.max(1, bare.length - BUCKET_TAIL)); };

          let totalUnits = 0, doneUnits = 0, shown = PROG_FROM;
          const report = async (force) => {
            const pct = Math.min(74, Math.max(shown, PROG_FROM + Math.floor(((74 - PROG_FROM) * doneUnits) / Math.max(1, totalUnits))));
            const counter = totalUnits > 0 ? ` ${doneUnits} / ${totalUnits}` : "";
            exportSay(fastK
              ? `🔄 Fetching the measurements of ${partsData.length} parts…${counter}`
              : `🔄 Looking up measurements of ${missedParts.length} parts that the first request did not return…${counter}`);
            if (pct !== shown || force) { shown = pct; await exportProg(pct); }
          };
          const runPool = async (jobs) => {
            let next = 0;
            const worker = async () => { while (next < jobs.length) { await jobs[next++](); } };
            await Promise.all(Array.from({ length: Math.min(POOL, jobs.length) }, worker));
          };

          // Does the table keep ANY part_nbr as the bare serial (without the prefix)? One tiny request per table answers it.
          // If it does not, a "serial only" lookup can never find anything, so those ranges are skipped (they used to
          // double the number of requests for every part that simply has no measurement).
          const bareLeads = [...new Set(partsData.map(p => getBareSerial(p.part_id).slice(0, 4)))];
          const bareStored = async (i) => {
            if (bareLeads.length > 3) return true;
            try {
              for (const table of tablesOfTab(i)) {
                for (const lead of bareLeads) {
                  exportStats.requests += 1;
                  const res = await gate(() => axios.get(
                    `${baseUrl}${table}?$filter=startswith(part_nbr, '${lead}') and result_id eq 'ACCEPT'&$top=1`, { timeout: 60000 }));
                  if ((res.data.objects || []).length > 0) return true;
                }
              }
              return false;
            } catch (e) { return true; }                 // cannot tell: keep the old behaviour
          };

          const leftover = [];       // [part, tab index] that a range request could not settle: asked one by one below
          await report(true);
          await Promise.all(measTabs.map(async (_tab, i) => {
            let need = missedParts.filter(p => isMissing(p, i));
            const bareProbe = bareStored(i);             // runs while the ranges below are fetched
            for (const form of ['full', 'bare']) {       // 'full' = part_nbr with the prefix, 'bare' = serial only
              if (need.length === 0) break;
              if (form === 'bare' && !(await bareProbe)) break;
              if (form === 'bare') need = need.filter(p => pfxOf(p) !== '');     // no prefix: the "serial only" lookup is the same as the first one
              const ranges = new Map();
              need.forEach(p => { const k = rangeKey(p); if (!ranges.has(k)) ranges.set(k, []); ranges.get(k).push(p); });
              if (ranges.size > MAX_BUCKETS) { need.forEach(p => leftover.push([p, i])); need = []; break; }
              const tables = tablesOfTab(i);
              totalUnits += ranges.size * tables.length;
              const failedRanges = new Set();
              const jobs = [...ranges.entries()].map(([key, parts]) => async () => {
                const [pfx, slice] = key.split('\u0001');
                const starts = form === 'full' ? `${pfx}${slice}` : slice;
                const fetched = await Promise.all(tables.map(table => fetchAllPages(
                  `${baseUrl}${table}?$filter=startswith(part_nbr, '${starts}') and result_id eq 'ACCEPT'&$orderby=Time_Stamp desc`, null)));
                const found = new Map();
                fetched.forEach(rows => {                // tables in order, newest first: the first row of a part wins
                  if (rows.incomplete) failedRanges.add(key);
                  rows.forEach(o => { if (!found.has(o.part_nbr)) found.set(o.part_nbr, o); });
                });
                doneUnits += tables.length;
                await report();
                parts.forEach(p => {
                  const obj = found.get(form === 'full' ? p.part_id : getBareSerial(p.part_id));
                  if (obj) measByPartId[p.part_id][measTabs[i]] = obj;
                });
              });
              await runPool(jobs);
              const stillMissing = need.filter(p => isMissing(p, i));
              stillMissing.forEach(p => { if (failedRanges.has(rangeKey(p))) leftover.push([p, i]); });   // a range that failed: part by part
              need = stillMissing.filter(p => !failedRanges.has(rangeKey(p)));
            }
          }));

          if (fastK && samePrefix && leftover.length > 0) {            // the range requests failed for these parts: try the old request before going part by part
            exportStats.plan += " -> prefix bulk";
            const tabsNeeded = [...new Set(leftover.map(([, i]) => i))];
            const bulkMaps = {};
            await Promise.all(tabsNeeded.map(async (i) => {
              const perTable = await Promise.all(tablesOfTab(i).map(table =>
                fetchAllPages(`${baseUrl}${table}?$filter=${filterByFullPrefix}&$orderby=Time_Stamp desc`, null)));
              const map = new Map();
              perTable.forEach(rows => rows.forEach(o => { if (!map.has(o.part_nbr)) map.set(o.part_nbr, o); }));
              bulkMaps[i] = map;
            }));
            const still = [];
            leftover.forEach(([p, i]) => {
              const o = bulkMaps[i].get(p.part_id) || bulkMaps[i].get(getBareSerial(p.part_id));
              if (o) measByPartId[p.part_id][measTabs[i]] = o; else still.push([p, i]);
            });
            leftover.length = 0;
            still.forEach(x => leftover.push(x));
          }

          if (leftover.length > 0) {                     // safety net = the old behaviour, now at least with a moving counter
            totalUnits += leftover.length;
            const jobs = leftover.map(([p, i]) => async () => {
              const pid = p.part_id;
              let result = null;
              if (lineFilter === line.INTERMEDIATE_LINE && i === 0) {
                result = await fetchSingleMeas(pid, measTables[0]);
                if (!result && measTables.length > 1) result = await fetchSingleMeas(pid, measTables[1]);
              } else {
                result = await fetchSingleMeas(pid, measTables[i]);
              }
              measByPartId[pid][measTabs[i]] = result || {};
              doneUnits += 1;
              if (doneUnits % 5 === 0) await report();
            });
            await runPool(jobs);
          }
          await report(true);
        }

      } catch (err) {
        if (ctx.cancelled) throw err;                    // stopped on purpose (another box was selected): not an error
        console.error('Bulk measurement fetch failed:', err);
      } finally {
        anim.stop();
        await anim.promise;
      }
    } else {
      // ---- ONE-BY-ONE FALLBACK ----
      exportSay("🔄 Fetching part details one by one…");
      const anim = animateProgressTo(5, 74, 2800);


      const processPart = async (p) => {
        const pid = p.part_id;
        const measObj = {};
        measByPartId[pid] = measObj;
        await Promise.all(measTabs.map(async (tab, i) => {        // OD and PCD of a part at the same time
          let result = null;
          if (lineFilter === line.INTERMEDIATE_LINE && i === 0) {
            result = await fetchSingleMeas(pid, measTables[0]);
            if (!result && measTables.length > 1) {
              result = await fetchSingleMeas(pid, measTables[1]);
            }
          } else {
            result = await fetchSingleMeas(pid, measTables[i]);
          }
          measObj[tab] = result || {};
        }));
        return p;
      };

      // A pool of workers instead of chunks of 5 that each waited for their slowest part; the gate keeps the number of
      // requests in flight at 6 (3 in the background).
      let nextPart = 0;
      const partWorker = async () => {
        while (nextPart < partsData.length) {
          await processPart(partsData[nextPart++]).catch(() => null);
        }
      };
      await Promise.all(Array.from({ length: 6 }, partWorker));

      anim.stop();
      await anim.promise;
    }

    mark("measurements");
    if (ctx.cancelled) return null;
    await exportProg(75);
    exportSay("📊 Measurement data received. Processing rows…");

    // ---------- Build CSV rows ----------
    for (let i = 0; i < partsData.length; i++) {
      const p = partsData[i];
      const pid = p.part_id;
      const meas = measByPartId[pid] || {};

      const row = {
        box_id: validBoxId,
        rev_no: boxInfo.rev1_no,
        lp_no: boxInfo.lp_no || "NA",
        shipment_no: boxInfo.shipment_no || "NA",
        box_operator_name: boxInfo.operator_name,
        part_id: pid,
        part_date_time: p.time_stamp || p.date_time || "N/A",
      };

      Object.assign(row, buildDimensionRow(meas));

      const primaryTab = measTabs[0];
      row.od_result_id = meas[primaryTab]?.result_id || "N/A";
      row.od_time_stamp = meas[primaryTab]?.time_stamp || "N/A";

      if (measTabs.includes('PCD') || measTabs.includes('Final_PCD')) {
        const pcdTab = measTabs.find(t => ['PCD', 'Final_PCD'].includes(t));
        row.pcd_result_id = meas[pcdTab]?.result_id || "N/A";
        row.pcd_time_stamp = meas[pcdTab]?.time_stamp || "N/A";
      }
      if (measTabs.includes('ID')) {
        row.id_result_id = meas.ID?.result_id || "N/A";
        row.id_time_stamp = meas.ID?.time_stamp || "N/A";
      }
      if (lineFilter === line["3DU_INPUT_PINION"]) {
        row.oil_result_id = meas.Final_OilTube?.result_id || "N/A";
        row.oil_time_stamp = meas.Final_OilTube?.time_stamp || "N/A";
      }

      allCsvData.push(row);

      if ((i + 1) % 25 === 0 || i === partsData.length - 1) {          // every 25 parts: each update waits for a screen frame
        const prog = 75 + Math.round(((i + 1) / partsData.length) * 15);
        await exportProg(prog);
      }
    }


    if (allCsvData.length === 0) {
      exportFail("No valid measurement data could be exported.");
      return;
    }

    // ---------- Build columns and rename map ----------
    await exportProg(99);
    exportSay("📄 Generating CSV file…");

    const commonCols = ["box_id", "rev_no", "lp_no", "shipment_no", "box_operator_name", "part_id", "part_date_time"];
    const requiredColumns = [...commonCols];

    const lineMapping = DIMENSION_FIELDS[lineFilter];
    const renameMap = {};

    if (lineMapping) {
      Object.keys(lineMapping).forEach(tab => {
        let prefix, resultKey, timeKey;
        if (tab === 'OD' || tab === 'Final_OD' || tab === 'OD_GRT' || tab === 'Final_MG') {
          prefix = 'd'; resultKey = 'od_result_id'; timeKey = 'od_time_stamp';
        } else if (tab === 'OD2') {
          prefix = 'od2_d'; resultKey = 'od2_result_id'; timeKey = 'od2_time_stamp';
        } else if (tab === 'ID') {
          prefix = 'id_d'; resultKey = 'id_result_id'; timeKey = 'id_time_stamp';
        } else if (tab === 'PCD' || tab === 'Final_PCD') {
          prefix = 'pcd_d'; resultKey = 'pcd_result_id'; timeKey = 'pcd_time_stamp';
        } else if (tab === 'Final_OilTube') {
          prefix = 'oil_d'; resultKey = 'oil_result_id'; timeKey = 'oil_time_stamp';
        } else {
          return;
        }
        if (!requiredColumns.includes(resultKey)) requiredColumns.push(resultKey, timeKey);
        const dimFields = lineMapping[tab];
        const staticNames = staticValuesMapping[lineFilter]?.[tab] || [];
        dimFields.forEach((field, idx) => {
          const key = `${prefix}${idx + 1}`;
          requiredColumns.push(key);
          renameMap[key] = staticNames[idx]?.dimensionName || key;
        });
      });
    }

    const csvData = convertToCSV(allCsvData, requiredColumns, renameMap);
    if (!csvData) {
      exportFail("Error converting data to CSV.");
      return;
    }

    await exportProg(99.5);
    const blob = new Blob([csvData], { type: "text/csv;charset=utf-8;" });

    mark("total");
    console.info(`[export] box ${validBoxId}${ctx.prefetch ? " (background)" : ""}: ${partsData.length} parts, plan: ${exportStats.plan}, ${exportStats.requests} requests, ${exportStats.rows} measurement rows read, ms:`, exportStats.ms);
    return { blob, filename: `ExportedData_${validBoxId}.csv` };
  } catch (error) {
    if (!ctx.cancelled) {
      exportFail(`Failed to export CSV – ${error.message}`);
      console.error("Export error:", error);
    }
    return null;
  }
};

  // ---- Export to CSV. The work is done by runExport (above). It is started in the background as soon as a box has been
  //      selected (prefetch), so the button usually finds the file ready, or half done: it then only attaches to that run.
  const PREFETCH_EXPORT = true;               // false = the export starts only when the button is pressed (as before)
  const PREFETCH_DELAY_MS = 1500;             // the box must stay selected this long (browsing quickly starts nothing)
  const PREFETCH_MAX_AGE_MS = 10 * 60 * 1000; // a prefetched file older than this is not used (LP No. / shipment may have changed)
  const EXPORT_MIN_VISIBLE_MS = 600;           // the progress window of an already finished export stays at least this long (0 = no minimum)
  const exportCacheRef = useRef(null);        // { boxId, lineFilter, ctx, promise, startedAt }
  const runExportRef = useRef(null);
  runExportRef.current = runExport;

  const exportEntryUsable = (entry, boxId) =>
    !!entry && entry.boxId === boxId && entry.lineFilter === lineFilter && !entry.ctx.cancelled &&
    Date.now() - entry.startedAt < PREFETCH_MAX_AGE_MS;

  const startExportPrefetch = () => {
    const boxId = selectedBoxIdRef.current;
    if (!PREFETCH_EXPORT || !boxId || !lineFilter) return;
    const old = exportCacheRef.current;
    if (exportEntryUsable(old, boxId) && !old.ctx.failed) return;          // already going, or done
    if (old && old.ctx.silent) old.ctx.cancelled = true;                   // a background run for something else: stop it
    const ctx = { boxId, lineFilter, silent: true, prefetch: true };
    const entry = { boxId, lineFilter, ctx, startedAt: Date.now() };
    entry.promise = runExportRef.current(ctx).catch(() => null);
    exportCacheRef.current = entry;
  };

  useEffect(() => {
    if (!PREFETCH_EXPORT || !selectedBoxId || !lineFilter) return undefined;
    const timer = setTimeout(startExportPrefetch, PREFETCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [selectedBoxId, lineFilter]);            // eslint-disable-line react-hooks/exhaustive-deps

  // another box was selected (or the page is left): a background run for the old box stops asking for more
  useEffect(() => () => {
    const entry = exportCacheRef.current;
    if (entry && entry.ctx.silent) entry.ctx.cancelled = true;
  }, [selectedBoxId]);

  const handleExport = async () => {
    const boxId = selectedBoxIdRef.current;
    if (!boxId) { setError("Invalid Box ID"); return; }
    // The window opens at 0%. Set at once, not one screen frame later: the first frame would still show the 100% of the last export.
    setExportProgress(0);
    setExportMessage("🔍 Fetching details…");
    setExportLoading(true);
    try {
      let result = null;
      const entry = exportCacheRef.current;
      if (exportEntryUsable(entry, boxId) && !entry.ctx.failed) {
        // a run for this box exists (finished or still going): from now on the screen shows its progress
        entry.ctx.silent = false;
        if (entry.ctx.pump) entry.ctx.pump();
        // The bar fills from 0% (it never goes back); a run that is already finished is still shown for EXPORT_MIN_VISIBLE_MS so that it
        // does not just flash. A run that is still going keeps showing its own steps (the bar only moves forward).
        let shown = 0;
        const ramp = setInterval(() => { shown = Math.min(90, shown + 10); setExportProgress((prev) => Math.max(prev, shown)); }, 60);
        try {
          const done = await Promise.all([entry.promise, new Promise((r) => setTimeout(r, EXPORT_MIN_VISIBLE_MS))]);
          result = done[0];
        } finally {
          clearInterval(ramp);
        }
        if (!result && entry.ctx.failed && !entry.ctx.failedSilently) return;     // it failed while the screen was watching: the message is shown
      }
      if (!result) {                                                              // nothing usable: run it now
        const ctx = { boxId, lineFilter, silent: false };
        const running = runExport(ctx);
        // written down at once: the background timer must not start a second run for the same box while this one is going,
        // and a second click finds the finished file
        exportCacheRef.current = { boxId, lineFilter, ctx, startedAt: Date.now(), promise: running };
        result = await running;
      }
      if (result) {
        saveAs(result.blob, result.filename);
        await updateProgress(setExportProgress, 100);
        setExportMessage("✅ Export complete!");
      }
    } catch (error) {
      setError(`Failed to export CSV – ${error.message}`);
      console.error("Export error:", error);
    } finally {
      setExportLoading(false);
    }
  };

  const applyFilters = useCallback(() => {
    let filtered = data;
    if (searchTerm && searchType !== SearchType.DEFAULT) {
      const searchValue = searchTerm.toLowerCase();
      filtered = filtered.filter((item) => {
        switch (searchType) {
          case SearchType.BOX_ID: return item.box_id?.toLowerCase().includes(searchValue);
          case SearchType.LP_NO: return item.lp_no?.toLowerCase().includes(searchValue);
          case SearchType.SHIPMENT_NO: return item.shipment_no?.toLowerCase().includes(searchValue);
          case SearchType.PART_ID: return item.part_id?.toLowerCase().includes(searchValue);
          default: return true;
        }
      });
    }
    if (lineFilter) filtered = filtered.filter((item) => item._table === lineFilter);
    if (shipmentStatus) filtered = filtered.filter((item) => item.shipment_status === shipmentStatus);
    if (startDate || endDate) {
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;
      filtered = filtered.filter((item) => {
        if (!item.date_time) return false;
        const itemDate = new Date(item.date_time);
        return (!start || itemDate >= start) && (!end || itemDate <= end);
      });
    }
    if (searchTerm) filtered = filtered.filter((item) => item.box_id.toLowerCase().includes(searchTerm.toLowerCase()));
    setFilteredData(filtered);
  }, [data, lineFilter, shipmentStatus, startDate, endDate, searchTerm, searchType]);

  useEffect(() => { applyFilters(); }, [applyFilters]);

  // NOTE: previously `if (loading) return <p>Loading...</p>;` and the equivalent
  // for `error` UNMOUNTED THE ENTIRE PAGE (search bar, box grid, everything)
  // on every box fetch / search / part click, since all three flows share this
  // one `loading` flag. That's the biggest reason the app felt like it "reloads"
  // on every interaction — replaced with a small non-blocking indicator below
  // that renders inside the main tree instead of replacing it.

  // ---------- EXPORT LOADER OVERLAY ----------
  if (exportLoading) {
    return (
      <div className="export-overlay">
        <div className="export-loading-box">
          <div className="export-emojis">
            <span>📦</span> <span>🔍</span> <span>📊</span>
          </div>
          <h2 className="export-heading">Export in Progress</h2>
          <p className="export-status">
            {exportMessage || "Fetching all parts and measurement data. Please be patient, thank you!"}
          </p>
          <div className="export-progress-bar">
            <div className="export-progress-fill" style={{ width: `${exportProgress}%` }}></div>
          </div>
          <p className="export-percent">{Math.round(exportProgress)}%</p>
        </div>
      </div>
    );
  }

  return (
    <>
    {loading && (
      <div className="global-loading-indicator">
        <span className="global-loading-spinner" />
        Loading...
      </div>
    )}
    {error && (
      <div className="global-error-banner" onClick={() => setError(null)}>
        ⚠ {error}
      </div>
    )}
    {message && (
        <div className={`app-toast ${message.type}`} onClick={() => setMessage(null)}>
          {message.text}
        </div>
      )}
      <div className="Heading"><span>Part Id Search Dashboard</span></div>
      <div className="filter-section">
        <label>Line Filter: </label>
        <select value={lineFilter} onChange={(e) => setLineFilter(e.target.value)}>
          <option value="" disabled>Select a line</option>
          <option value={line.IM_LINE}>Everest Rotorshaft IM</option>
          <option value={line.PM_LINE}>Everest Rotorshaft PM</option>
          <option value={line.INTERMEDIATE_LINE}>Everest Intermediate Assembly</option>
          <option value={line.INPUT_PINION_LINE}>Everest Input Pinion</option>
          <option value={line.W68_INTERMEDIATE_ASSEMBLY}>W68 Intermediate Assembly</option>
          <option value={line.W68_INPUT_PINION}>W68 Input Pinion</option>
          <option value={line.W68_ROTOR_SHAFT}>W68 Rotor Shaft</option>
          <option value={line["4DU_ROTOR_SHAFT"]}>4DU Rotor Shaft</option>
          <option value={line["3DU_INPUT_PINION"]}>3DU Input Pinion</option>
          <option value={line.IRONMAN_ROTOR_SHAFT}>Ironman Rotor Shaft</option>
        </select>
        <label>Box Status: </label>
        <select value={shipmentStatus} onChange={(e) => setShipmentStatus(e.target.value)}>
          <option value="" disabled>Select a Box</option>
          <option value="Shipped Box">Shipped Box</option>
          <option value="Not Shipped Box">Not Shipped Box</option>
          <option value="Packing In Progress">Packing In Progress</option>
        </select>
        <label>Start Date:</label>
        <input type="date" ref={startDateRef} value={startDate} onChange={(e) => setStartDate(e.target.value)} onClick={() => startDateRef.current?.showPicker()} onFocus={() => startDateRef.current?.showPicker()} />
        <label>End Date:</label>
        <input type="date" ref={endDateRef} value={endDate} onChange={(e) => setEndDate(e.target.value)} onClick={() => endDateRef.current?.showPicker()} onFocus={() => endDateRef.current?.showPicker()} />
      </div>
      <div className="app-container">
        <div className="left-panel">
          <div className="search-box">
            <select value={searchType} onChange={handleSearchTypeChange} className="search-type-dropdown">
              <option value={SearchType.DEFAULT} disabled>Select Search Type</option>
              {Object.entries(SearchType).map(([key, value]) => key !== "DEFAULT" && <option key={value} value={value}>{key.replace(/_/g, " ")}</option>)}
            </select>
            <div className="search-container">
              <div className="search-box flex-grow relative">
                <input ref={searchInputRef} type="text" placeholder={searchType === SearchType.DEFAULT ? "Search" : `Search by ${searchType.replace("_", " ").toUpperCase()}`} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} onKeyPress={(e) => { if (e.key === "Enter" && searchType !== SearchType.DEFAULT) performSearch(); }} className={`search-input w-full ${searchType === SearchType.DEFAULT ? "bg-gray-100 cursor-not-allowed" : ""}`} disabled={searchType === SearchType.DEFAULT} />
                <FaSearch className={`search-icon ${searchType === SearchType.DEFAULT ? "cursor-not-allowed text-gray-400" : "cursor-pointer"}`} onClick={() => { if (searchType !== SearchType.DEFAULT) performSearch(); }} />
              </div>
            </div>
          </div>
          <p className="total-box-count">Total Boxes: <strong>{filteredBoxData.filter(item => item.parsedDate).length}</strong></p>
          <ul className="serial-list">
          {filteredBoxData
            .filter(item => item.parsedDate)
            .map((item, index) => (
              <li
                key={index}
                onClick={() => handleBoxidClick(item.box_id)}
                className={selectedBoxId === item.box_id ? "active" : ""}
              >
                <span className="box-id">{item.box_id}</span>
                <div className="box-details">
                  <FaBox className="icon-box" />
                  <span>
                    {item.parsedDate
                      ? item.parsedDate.toLocaleString()
                      : "No date"}
                  </span>
                </div>
              </li>
            ))}
        </ul>
        </div>
        {selectedBoxId && (
          <div className="right-panel">
            <div>
              <div className="flexspacebetween"><span>Box Details</span><input type="text" placeholder="Search by Part ID" value={partSearchTerm} onChange={(e) => setPartSearchTerm(e.target.value)} className="search-bar-input" /></div>
              <div className="flexspacebetween"><p>Content Label ID: {selectedBoxId && <strong>{selectedBoxId}</strong>}</p><p>LP Number: <strong>{boxLpNo || "N/A"}</strong></p></div>
              <div className="flexspacebetween"><p>Date: <strong>{selectedBox?.parsedDate
                    ? selectedBox.parsedDate.toLocaleString()
                    : "No date"}</strong></p><p>Shipment No.: <strong>{boxShipmentNo || "N/A"}</strong></p></div>
              <div className="flexspacebetween"><p>Total Part Count:<strong> {filteredParts.length}</strong></p></div>
              <button className="export-button" onClick={handleExport} disabled={loading || exportLoading}>{loading || exportLoading ? "Downloading..." : "Export to CSV"}</button>
            </div>
            <div className="parts-cards">
              {filteredParts.map((item, index) => {
                const partDateObj = parseDateFromItem(item);
                return (

                  <div key={index} onClick={() => handlePartClick(item.part_id)} className="part-card">
                    <div className="part-card-header"><span className="part-id">{item.part_id}</span><FaGaugeHigh className="part-icon" /></div>
                    <div className="part-card-footer"><span className="date-time">{partDateObj ? partDateObj.toLocaleString() : "N/A"}</span></div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {isModalOpen && (
          <>
            <div className="modal-overlay" onClick={() => setIsModalOpen(false)}></div>
            <div className="modal-container">
              <div><button className="modal-close-button" onClick={() => setIsModalOpen(false)}>&times;</button></div>
              <div className="modal-header"></div>
              <div className="id"><div className="right-element">Content Label ID: <strong>{selectedBoxId}</strong></div><div className="left-element">{(lineFilter === line.INTERMEDIATE_LINE || lineFilter === line.W68_INTERMEDIATE_ASSEMBLY) ? <>Assbly. No: <strong>{assbly_No || "N/A"}</strong></> : <>Part Id: <strong>{selectedItem?.partId || "N/A"}</strong></>}</div></div>
              <div className="no"><div className="left-element">Shipment No.: <strong>{boxShipmentNo || "N/A"}</strong></div><div className="right-element">LP No.: <strong>{boxLpNo || "N/A"}</strong></div></div>
              <div className="id">{(lineFilter === line.INTERMEDIATE_LINE || lineFilter === line.W68_INTERMEDIATE_ASSEMBLY) && (<><div className="left-element">Shaft ID: <strong>{sub_part_one}</strong></div><div className="right-element">Gear ID: <strong>{sub_part_two}</strong></div></>)}</div>
              <div className="id">{(lineFilter === line.INTERMEDIATE_LINE || lineFilter === line.W68_INTERMEDIATE_ASSEMBLY) && (<><div className="left-element">Shaft DPM: <strong>{shaft_dpm}</strong></div><div className="right-element">Gear DPM: <strong>{gear_dpm}</strong></div></>)}</div>
              <div className="id">{(lineFilter === line.INPUT_PINION_LINE || lineFilter === line.W68_INPUT_PINION) && (<div className="left-element">DPM: <strong>{traceabilityLoading ? "…" : (currentTraceabilityData.find((r) => r.shaft_dpm && String(r.shaft_dpm).trim() !== "")?.shaft_dpm || "N/A")}</strong></div>)}</div>
              <div className="tabs-container center-element">
                {tabs.map((tab) => (
                  <button key={tab} onClick={() => setActiveTab(tab)} className={`tab-button ${activeTab === tab ? "active" : ""}`}>{tabNameMap[lineFilter]?.[tab] || tab}</button>
                ))}
              </div>
              <div>
                {activeTab && (
                  <div>
                    {tabData[activeTab]?.objects?.length > 0 ? (
                      <div className="table-container">
                        <table className="data-table">
                          <thead><tr><th>Dimension Name</th><th>Time</th><th>UTL</th><th>LTL</th><th>Actual Value</th></tr></thead>
                          <tbody>
                            {(() => {
                              const dimensionFields = getDimensionFields(lineFilter, activeTab);
                              const staticValues = staticValuesMapping[lineFilter]?.[activeTab] || [];
                              const measurementData = tabData[activeTab]?.objects[0] || {};
                              return dimensionFields.map((field, index) => {
                                const staticValue = staticValues[index] || {};
                                const rawActual = measurementData[field];
                                const actual = rawActual !== undefined ? rawActual : "N/A";
                                const utl = staticValue.utl !== undefined ? staticValue.utl : "N/A";
                                const ltl = staticValue.ltl !== undefined ? staticValue.ltl : "N/A";
                                let backgroundColor = "transparent";

                                let displayValue;
                                if (actual === "N/A") {
                                  displayValue = "N/A";
                                } else if (typeof actual === 'number' || (typeof actual === 'string' && actual.trim() !== '' && !isNaN(actual))) {
                                  displayValue = Number(actual).toFixed(4);
                                } else {
                                  displayValue = actual;
                                }

                                if (actual !== "N/A" && utl !== "N/A" && ltl !== "N/A") {
                                  const actualStr = String(actual).trim().toUpperCase();
                                  if (actualStr === "OK") {
                                    backgroundColor = "#0080005e";
                                  } else if (actualStr === "NOT OK") {
                                    backgroundColor = "#ff00005e";
                                  } else {
                                    const numericActual = parseFloat(actual);
                                    const numericLtl = parseFloat(ltl);
                                    const numericUtl = parseFloat(utl);
                                    if (!isNaN(numericActual) && !isNaN(numericLtl) && !isNaN(numericUtl)) {
                                      backgroundColor = (numericActual >= numericLtl && numericActual <= numericUtl)
                                        ? "#0080005e"
                                        : "#ff00005e";
                                    }
                                  }
                                }

                                return (
                                  <tr key={field}>
                                    <td>{staticValue.dimensionName || field.toUpperCase() || "N/A"}</td>
                                    <td>{measurementData.time_stamp || "N/A"}</td>
                                    <td>{utl}</td>
                                    <td>{ltl}</td>
                                    <td style={{ backgroundColor, fontWeight: 'bold' }}>{displayValue}</td>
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
                          {lineFilter === line.W68_INTERMEDIATE_ASSEMBLY || lineFilter === line.INTERMEDIATE_LINE ? (
                            traceabilityLoading ? <div className="traceability-loading"><p>Loading traceability data...</p></div> : renderW68IntermediateAssemblyTraceability()
                          ) : lineFilter === line.W68_INPUT_PINION || lineFilter === line.INPUT_PINION_LINE || lineFilter === line["3DU_INPUT_PINION"] || lineFilter === line.W68_ROTOR_SHAFT || lineFilter === line["4DU_ROTOR_SHAFT"] ? (
                            traceabilityLoading ? <div className="traceability-loading"><p>Loading traceability data...</p></div> : renderW68InputPinionTraceability()
                          ) : (
                            <p>Currently not available for this line.</p>
                          )}
                        </Container>
                      </React.Fragment>
                    ) : activeTab !== "Process Traceability" && tabData[activeTab] === undefined ? (
                      <div className="tab-loading-indicator">
                        <span className="global-loading-spinner" />
                        Loading {tabNameMap[lineFilter]?.[activeTab] || activeTab} data...
                      </div>
                    ) : (
                      <p className="empty-state">No data available for {tabNameMap[lineFilter]?.[activeTab] || activeTab}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
        {/* Incoming Inspection Modal */}
        {showInspectionModal && (
          <div className="inspection-modal-overlay" onClick={() => setShowInspectionModal(false)}>
            <div className="inspection-modal-container" onClick={e => e.stopPropagation()}>
              {/* Header */}
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"1.5vh", paddingBottom:"1vh", borderBottom:"0.1vh solid #e2e8f0" }}>
                <div style={{ display:"flex", alignItems:"center", gap:"1vh" }}>
                  <div style={{ width:"3.6vh", height:"3.6vh", borderRadius:"0.8vh", background:"linear-gradient(135deg,#6366f1,#7c3aed)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                    <span style={{ fontSize:"1.8vh" }}>📋</span>
                  </div>
                  <div>
                    <p style={{ fontSize:"1.8vh", fontWeight:700, color:"#1e293b", margin:0 }}>Incoming Inspection Report</p>
                    {!inspectionLoading && inspectionData.length > 0 && (
                      <p style={{ fontSize:"1.2vh", color:"#94a3b8", margin:0, fontFamily:"JetBrains Mono, monospace" }}>{inspectionData.length} record{inspectionData.length !== 1 ? "s" : ""} found</p>
                    )}
                  </div>
                </div>
                <button className="inspection-modal-close-button" onClick={() => setShowInspectionModal(false)}>&times;</button>
              </div>

              {/* Body */}
              {inspectionLoading ? (
                <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"20vh", gap:"1vh", color:"#64748b", fontSize:"1.4vh" }}>
                  <svg style={{ animation:"spin 1s linear infinite" }} width="2vh" height="2vh" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="9" stroke="#818cf8" strokeWidth="2.5" strokeDasharray="28" strokeDashoffset="10"/>
                  </svg>
                  Loading inspection data...
                </div>
              ) : inspectionData.length === 0 ? (
                <div style={{ textAlign:"center", padding:"4vh 0", color:"#94a3b8" }}>
                  <p style={{ fontSize:"2.5vh", marginBottom:"1vh" }}>📭</p>
                  <p style={{ fontSize:"1.4vh" }}>No inspection records found for this part.</p>
                </div>
              ) : (
                <div style={{ display:"flex", flexDirection:"column", gap:"1.5vh" }}>
                  {inspectionData.map((item, idx) => (
                    <div key={idx} style={{ background:"#f8fafc", border:"0.1vh solid #e2e8f0", borderRadius:"1vh", overflow:"hidden" }}>
                      {/* Card header */}
                      <div style={{ background:"linear-gradient(135deg,#334155,#1e293b)", padding:"0.8vh 1.5vh", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                        <span style={{ fontFamily:"JetBrains Mono, monospace", fontSize:"1.3vh", fontWeight:700, color:"#fff" }}>
                          {item.batch_id || `Record #${idx + 1}`}
                        </span>
                        <span style={{ fontSize:"1.1vh", color:"rgba(255,255,255,0.5)", fontFamily:"JetBrains Mono, monospace", textTransform:"uppercase", letterSpacing:"0.08em" }}>
                          Incoming Inspection
                        </span>
                      </div>
                      {/* Card body */}
                      <div style={{ padding:"1.2vh 1.5vh", display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:"1.2vh 2vh" }}>
                        {[
                          { label:"Component Name", value:item.component_name },
                          { label:"Drawing No",     value:item.drawing_no,   mono:true },
                          { label:"Invoice No",     value:item.invoice_no,   mono:true },
                          { label:"Supplier",       value:item.supplier_name },
                          { label:"Lot Qty",        value:item.lot_qty },
                          { label:"Sample Size",    value:item.sample_size },
                          { label:"Record Date",    value:item.record_date ? new Date(item.record_date).toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}) : null },
                          { label:"Rev Date",       value:item.rev_date    ? new Date(item.rev_date).toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}) : null },
                        ].map((f, fi) => (
                          <div key={fi} style={{ display:"flex", flexDirection:"column", gap:"0.3vh" }}>
                            <span style={{ fontFamily:"JetBrains Mono, monospace", fontSize:"1vh", color:"#94a3b8", textTransform:"uppercase", letterSpacing:"0.1em", fontWeight:600 }}>{f.label}</span>
                            <span style={{ fontSize:"1.3vh", fontWeight:600, color: f.value ? "#1e293b" : "#cbd5e1", fontFamily: f.mono ? "JetBrains Mono, monospace" : "inherit" }}>
                              {f.value ?? "—"}
                            </span>
                          </div>
                        ))}
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Heat Treatment Report Modal */}
        {htReportModal.open && (
          <div className="htr-modal-overlay" onClick={() => setHtReportModal(prev => ({ ...prev, open: false }))}>
            <div className="htr-modal-container" onClick={e => e.stopPropagation()}>
              {/* Header */}
              <div className="htr-modal-header">
                <div className="htr-modal-header-top">
                  <div>
                    <p className="htr-modal-title">Heat Treatment Report</p>
                    <p className="htr-modal-subtitle">
                      Batch ID: {htReportModal.batchId}
                      {htReportModal.header?.report_no ? ` · Report No: ${htReportModal.header.report_no}` : ""}
                      {htReportModal.header?.report_date ? ` · ${new Date(htReportModal.header.report_date).toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"})}` : ""}
                    </p>
                  </div>
                  <button className="htr-modal-close" onClick={() => setHtReportModal(prev => ({ ...prev, open: false }))}>&times;</button>
                </div>
                {htReportModal.header && (
                  <div className="htr-modal-header-actions">
                    <div className="htr-toggle-pill">
                      <button
                        className={`htr-toggle-btn ${htDataView === "CMM" ? "active" : ""}`}
                        onClick={() => setHtDataView("CMM")}
                      >
                        CMM
                      </button>
                      <button
                        className={`htr-toggle-btn ${htDataView === "GMM" ? "active" : ""}`}
                        onClick={() => setHtDataView("GMM")}
                      >
                        GMM
                      </button>
                    </div>
                    <button
                      className="htr-header-btn"
                      onClick={() => {
                        const header = htReportModal.header;
                        if (!header) {
                          showMessage("info", "No report header loaded.");
                          return;
                        }

                        // batch_id is the folder name on disk (e.g. "KD4-DUMMY003").
                        const batchId = htReportModal.batchId;
                        if (!batchId) {
                          showMessage("info", "Batch ID not available – cannot locate report.");
                          return;
                        }

                        const reportDateRaw = header.report_date;
                        if (!reportDateRaw) {
                          showMessage("info", "Report date not available – cannot locate report.");
                          return;
                        }

                        // Parse report date into a Date object.
                        const d = new Date(reportDateRaw);
                        if (isNaN(d.getTime())) {
                          showMessage("info", "Invalid report date – cannot locate report.");
                          return;
                        }

                        // Date folder is DD-MM-YY (e.g. 10 July 2026 -> "10-07-26").
                        const day   = String(d.getDate()).padStart(2, "0");
                        const month = String(d.getMonth() + 1).padStart(2, "0");
                        const year2 = String(d.getFullYear()).slice(-2);
                        const dateFolder = `${day}-${month}-${year2}`;
                        const year = d.getFullYear();

                        // Map current lineFilter to the on-disk line folder name.
                        const lineFolderMap = {
                          [line.IM_LINE]:                   "EVEREST",
                          [line.PM_LINE]:                   "EVEREST",
                          [line.INTERMEDIATE_LINE]:         "EVEREST",
                          [line.INPUT_PINION_LINE]:         "EVEREST",
                          [line.W68_INTERMEDIATE_ASSEMBLY]: "W68",
                          [line.W68_INPUT_PINION]:          "W68",
                          [line.W68_ROTOR_SHAFT]:           "W68",
                          [line["4DU_ROTOR_SHAFT"]]:        "4DU",
                          [line["3DU_INPUT_PINION"]]:       "3DU",
                        };
                        const lineFolder = lineFolderMap[lineFilter];
                        if (!lineFolder) {
                          showMessage("info", "Report folder is not mapped for this line.");
                          return;
                        }

                        // The file service (ht_report_server.py) resolves the folder
                        //   D:\Metallurgy Reports\HT REPORTS DATA\Reports\<year>\After_Grinding\<LINE>\<batch_id>\<DD-MM-YY>\
                        // finds the single file inside it, and streams it inline for
                        // preview. Opening it as a top-level tab avoids CE's 403 on
                        // raw paths and needs no CORS.
                        const params = new URLSearchParams({
                          year: String(year),
                          line: lineFolder,
                          batch: batchId,
                          date: dateFolder,
                        });
                        window.open(`${HT_REPORT_API}?${params.toString()}`, "_blank", "noopener,noreferrer");
                      }}
                    >
                      📄 Report
                    </button>
                    <button className="htr-header-btn" onClick={downloadHtReportCsv}>
                      ⬇ CSV
                    </button>
                  </div>
                )}
              </div>

              {/* Next Part navigation */}
              {htReportModal.header && (
                <div className="htr-nav-bar">
                  <span className="htr-nav-current">
                    Current Part <span className="htr-nav-current-id">{htReportModal.currentPartId || "—"}</span>
                  </span>
                  <button
                    className="htr-nav-btn"
                    disabled={htReportModal.navLoading}
                    onClick={goToNextPart}
                  >
                    {htReportModal.navLoading ? "Finding next part..." : "Next Part ›"}
                  </button>
                </div>
              )}

              {/* Body */}
              <div className="htr-modal-body">
                {htReportModal.loading ? (
                  <div className="htr-loading-state">
                    <svg style={{ animation: "spin 1s linear infinite" }} width="4vh" height="4vh" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="9" stroke="var(--primary)" strokeWidth="2.5" strokeDasharray="28" strokeDashoffset="10"/>
                    </svg>
                    <span>Loading heat treatment report...</span>
                  </div>
                ) : !htReportModal.header ? (
                  <div className="htr-empty-state">
                    <span style={{ fontSize: "3vh" }}>📭</span>
                    <span>No heat treatment lab report found for batch {htReportModal.batchId}.</span>
                    <span style={{ fontSize: "1.35vh" }}>This batch may not have been sampled for lab inspection, or the report hasn't been entered yet.</span>
                  </div>
                ) : (
                  <>
                    {/* Process Parameters */}
                    <div>
                      <p className="htr-section-label">Process Parameters</p>
                      <div className="htr-param-grid">
                        {[
                          { label: "Report No", value: htReportModal.header.report_no },
                          { label: "Report Date", value: htReportModal.header.report_date ? new Date(htReportModal.header.report_date).toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}) : null },
                          { label: "Batch ID", value: htReportModal.header.batch_no },
//                           { label: "Die No", value: htReportModal.header.die_no },
                          { label: "Grinding Type", value: htReportModal.header.grinding_type },
//                           { label: "Temp (°C)", value: htReportModal.header.temperature },
                        ].map((f, fi) => (
                          <div key={fi} className="htr-param-card">
                            <div className="htr-param-value">{f.value ?? "—"}</div>
                            <div className="htr-param-label">{f.label}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* CMM view: Key Quality Metrics — built dynamically from whatever measurement parameters exist for this batch */}
                    {htDataView === "CMM" && htReportModal.measurements.length > 0 && (
                      <div>
                        <p className="htr-section-label">Key Quality Metrics</p>
                        <div className="htr-metric-grid">
                          {htReportModal.measurements.map((m, mi) => (
                            <div key={mi} className="htr-metric-card">
                              <div className="htr-metric-label">{m.parameter}{m.test_location ? ` — ${m.test_location}` : ""}</div>
                              <div className="htr-metric-value">{m.average_value ?? "—"}</div>
                              {m.specification && <div className="htr-metric-unit">{m.specification}</div>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Measurement Readings */}
                    {htDataView === "CMM" && htReportModal.measurements.length > 0 && (
                      <div>
                        <div className="htr-readings-header">
                          <p className="htr-section-label" style={{ margin: 0 }}>
                            Measurement Readings{htReportModal.header.report_no ? ` — ${htReportModal.header.report_no}` : ""}
                          </p>
                          <div className="htr-view-toggle">
                            <button
                              className={`htr-view-toggle-btn ${htViewMode === "table" ? "active" : ""}`}
                              onClick={() => setHtViewMode("table")}
                            >
                              ▦ Table
                            </button>
                            <button
                              className={`htr-view-toggle-btn ${htViewMode === "chart" ? "active" : ""}`}
                              onClick={() => setHtViewMode("chart")}
                            >
                              📊 Chart
                            </button>
                          </div>
                        </div>

                        {htViewMode === "table" ? (
                          <div className="htr-table-wrap">
                            <table className="htr-table">
                              <thead>
                                <tr>
                                  <th>Characteristic</th>
                                  <th>Test Location</th>
                                  <th>Measured Values</th>
                                  <th>Average</th>
                                  <th>Specification</th>
                                </tr>
                              </thead>
                              <tbody>
                                {htReportModal.measurements.map((m, mi) => {
                                  let values = m.measurement_values;
                                  try {
                                    if (typeof values === "string") values = JSON.parse(values);
                                  } catch (e) { /* leave as raw string if not valid JSON */ }
                                  const valuesDisplay = Array.isArray(values) ? values.join(", ") : (values ?? "—");
                                  return (
                                    <tr key={mi}>
                                      <td style={{ fontWeight: 600 }}>{m.parameter}</td>
                                      <td>{m.test_location || "—"}</td>
                                      <td style={{ fontFamily: "JetBrains Mono, monospace" }}>{valuesDisplay}</td>
                                      <td style={{ fontWeight: 700 }}>{m.average_value ?? "—"}</td>
                                      <td style={{ color: "var(--text-secondary)" }}>{m.specification || "—"}</td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <div className="htr-chart-wrap">
                            {groupMeasurementsByCategory(htReportModal.measurements).map((group, gi) => (
                              <div key={gi} className="htr-chart-group">
                                <p className="htr-chart-group-title">{group.category}</p>
                                <div className="htr-chart-group-rows">
                                  {group.rows.map((m, mi) => {
                                    const range = parseSpecRange(m.specification);
                                    const actual = Number(m.average_value);
                                    let status = "unknown";
                                    let fillPct = 100; // no range -> show a full neutral block, same as before
                                    if (range && !isNaN(actual)) {
                                      const span = range.utl - range.ltl;
                                      const pct = span > 0 ? ((actual - range.ltl) / span) * 100 : 50;
                                      // Clamp so an out-of-tolerance reading still renders (0-100%)
                                      // instead of overflowing/collapsing the bar.
                                      fillPct = Math.max(0, Math.min(100, pct));
                                      if (actual < range.ltl || actual > range.utl) {
                                        status = "out";
                                      } else if (span > 0 && (pct <= 10 || pct >= 90)) {
                                        status = "near";
                                      } else {
                                        status = "within";
                                      }
                                    }
                                    return (
                                      <div key={mi} className="htr-chart-bar-cell">
                                        {range && <span className="htr-chart-tol-label htr-chart-tol-utl">UTL {range.utl}</span>}
                                        <div className="htr-chart-bar-value">{isNaN(actual) ? "—" : actual}</div>
                                        <div className="htr-chart-bar-track">
                                          <div
                                            className={`htr-chart-bar-block htr-chart-status-${status}`}
                                            style={{ height: `${fillPct}%` }}
                                          />
                                        </div>
                                        <div className="htr-chart-bar-label">{m.parameter}{m.test_location ? ` (${m.test_location})` : ""}</div>
                                        {range && <span className="htr-chart-tol-label htr-chart-tol-ltl">LTL {range.ltl}</span>}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                            <div className="htr-chart-legend">
                              <span className="htr-chart-legend-item"><span className="htr-chart-legend-swatch htr-chart-status-within" /> Within Tolerance</span>
                              <span className="htr-chart-legend-item"><span className="htr-chart-legend-swatch htr-chart-status-near" /> Near Limit</span>
                              <span className="htr-chart-legend-item"><span className="htr-chart-legend-swatch htr-chart-status-out" /> Out of Tolerance</span>
                              <span className="htr-chart-legend-item"><span className="htr-chart-legend-line" /> Tolerance Limit (UTL/LTL)</span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Characteristics & Observations */}
                    {htDataView === "GMM" && htReportModal.characteristics.length > 0 && (
                      <div>
                        <p className="htr-section-label">Characteristics &amp; Observations</p>
                        <div className="htr-table-wrap">
                          <table className="htr-table">
                            <thead>
                              <tr>
                                <th>Characteristic</th>
                                <th>Specification</th>
                                <th>Observation</th>
                                <th>Remark</th>
                              </tr>
                            </thead>
                            <tbody>
                              {htReportModal.characteristics.map((c, ci) => (
                                <tr key={ci}>
                                  <td style={{ fontWeight: 600 }}>{c.characteristics}</td>
                                  <td style={{ color: "var(--text-secondary)" }}>{c.specification || "—"}</td>
                                  <td>{c.observation || "—"}</td>
                                  <td className={c.remark === "OK" ? "htr-remark-ok" : ""}>{c.remark || "—"}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Burn investigation, if flagged */}
                    {(htReportModal.header.burn_investigation_specs || htReportModal.header.burn_investigation_remark) && (
                      <div className="htr-burn-card">
                        <p className="htr-section-label" style={{ marginBottom: "0.5vh" }}>Burn Investigation</p>
                        <p style={{ fontSize: "1.3vh", margin: "0 0 0.3vh" }}>{htReportModal.header.burn_investigation_specs}</p>
                        <p className="htr-remark-ok" style={{ fontSize: "1.2vh", margin: 0 }}>{htReportModal.header.burn_investigation_remark}</p>
                      </div>
                    )}

                    {/* Approvals */}
                    <div className="htr-modal-footer">
                      <span>
                        Checked by <strong>{htReportModal.header.checked_by || "—"}</strong>
                        {htReportModal.header.approved_by && <> · Approved by <strong>{Array.isArray(htReportModal.header.approved_by) ? htReportModal.header.approved_by.join(", ") : htReportModal.header.approved_by}</strong></>}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}


        {/* Document Preview Modal */}
        {docModal.open && (
          <div className="modal-overlay" style={{ zIndex: 1100 }} onClick={closeDocModal}>
            <div className="modal-container" onClick={(e) => e.stopPropagation()}
              style={{ maxWidth: '90vw', width: '900px', height: '85vh', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.75rem' }}>
                <h3 style={{ margin: 0, fontSize: '1rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {docModal.filename}
                </h3>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <button className="report-btn"
                    style={{ display: 'inline-flex', alignItems: 'center' }}
                    disabled={!docModal.blob}
                    onClick={() => docModal.blob && saveAs(docModal.blob, docModal.filename)}>
                    ⬇ Download
                  </button>
                  <button className="modal-close-button" style={{ position: 'static' }}
                    onClick={closeDocModal}>&times;</button>
                </div>
              </div>
              {docModal.loading ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <p>Loading document...</p>
                </div>
              ) : (
                <iframe title={docModal.filename} src={docModal.previewUrl}
                  style={{ flex: 1, width: '100%', border: '1px solid #e2e8f0', borderRadius: '8px' }} />
              )}
            </div>
          </div>
        )}

        {/* Report PDF Preview Modal — dedicated class, isolated styling */}
        {pdfModal.open && (
          <div className="pdf-preview-overlay" onClick={closePdfModal}>
            <div className="pdf-preview-container" onClick={(e) => e.stopPropagation()}>
              <div className="pdf-preview-header">
                <span className="pdf-preview-title" title={pdfModal.filename}>
                  {pdfModal.filename}
                </span>
                <div className="pdf-preview-actions">
                  <a
                    className="pdf-preview-download"
                    href={pdfModal.url}
                    download={pdfModal.filename}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    ⬇ Download
                  </a>
                  <button className="pdf-preview-close" onClick={closePdfModal}>&times;</button>
                </div>
              </div>
              <iframe
                title={pdfModal.filename}
                src={pdfModal.url}
                className="pdf-preview-frame"
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default Qrcodesearchh;