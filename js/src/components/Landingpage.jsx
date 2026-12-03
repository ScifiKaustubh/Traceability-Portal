import React, { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import './app.css';
import {
    faQrcode,
    faMagnifyingGlass,
    faShapes,
    faBoxOpen,
    faLaptop,
    faChartPie,
    faChartColumn,
    faChartArea,
    faCircleNotch,
    faTruck,
    faCartShopping,
    faWarehouse,
    faStethoscope,
    faRulerCombined,
    faPenRuler,
    faGauge,
    faClipboardCheck,
    faSlidersH,
    faCalculator,
    faFilePdf,
} from '@fortawesome/free-solid-svg-icons';

// ── Version check for cache‑busting ─────────────────
const APP_VERSION = '2.0.0';

// ── API Service ──────────────────────────────────────
const API_BOXES = 'https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/kln_khed_box_master';
const API_LINES = 'https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/kln_khed_line_name';
const API_BOM   = 'https://ktflkhedcesrv.kalyanicorp.com/api/v1/collection/kln_portal_bom';

// Lines that must not appear on the portal. Names are compared after
// normalising case, underscores and repeated spaces, so "FD Gear",
// "FD GEAR" and "fd_gear" are all caught.
const EXCLUDED_LINES = ['LSD', 'VP4', 'FD GEAR'];
const normalizeLineName = (name) =>
    (name || '').toUpperCase().replace(/[\s_]+/g, ' ').trim();

async function fetchBoxData() {
    try {
        const response = await fetch(API_BOXES);
        if (!response.ok) throw new Error('Failed to fetch data');
        const data = await response.json();
        const boxes = data.objects || [];
        return boxes.filter(box => !EXCLUDED_LINES.includes(normalizeLineName(box.line_name)));
    } catch (error) {
        console.error('Error fetching box data:', error);
        return [];
    }
}

async function fetchLines() {
    try {
        const res = await fetch(API_LINES);
        if (!res.ok) throw new Error('Failed to fetch lines');
        const data = await res.json();
        return data.objects || [];
    } catch (e) {
        console.error(e);
        return [];
    }
}

async function fetchBOM() {
    try {
        const res = await fetch(API_BOM);
        if (!res.ok) throw new Error('Failed to fetch BOM');
        const data = await res.json();
        return data.objects || [];
    } catch (e) {
        console.error(e);
        return [];
    }
}

// ── Line name display helper ─────────────────────────
function toTitleCase(str) {
    if (!str) return '';
    return str
        .toLowerCase()
        .split(/[\s_]+/)
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

function getDisplayPartName(box) {
    const rawLine = (box.line_name || '').trim();
    const rawPart = (box.part_type1 || '').trim();
    if (!rawPart) return toTitleCase(rawLine) || '—';

    const lineTitle = toTitleCase(rawLine);
    const partTitle = toTitleCase(rawPart);

    // part_type1 already carries the line (e.g. EVEREST_INPUT_PINION)
    if (lineTitle && partTitle.toLowerCase().startsWith(lineTitle.toLowerCase())) {
        return partTitle;
    }
    // otherwise prefix the line so the part is identifiable (W68 + INPUT_PINION,
    // 4DU + P1627639, ...). Short codes keep their original casing.
    const isCode = rawLine.length > 0 && !rawLine.includes(' ') && rawLine.length <= 6;
    const linePrefix = isCode ? rawLine : lineTitle;
    return linePrefix ? `${linePrefix} ${partTitle}` : partTitle;
}

// ── Utility Functions ────────────────────────────────
function getDateRange(period, customRange = null) {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    let startDate, endDate;

    switch (period) {
        case 'This Month':
            startDate = new Date(currentYear, currentMonth, 1);
            endDate = now;
            break;
        case 'Quarter':
            const quarterStartMonth = Math.floor(currentMonth / 3) * 3;
            startDate = new Date(currentYear, quarterStartMonth, 1);
            endDate = now;
            break;
        case 'YTD':
            startDate = new Date(currentYear, 0, 1);
            endDate = now;
            break;
        case 'Custom':
            if (customRange && customRange.start && customRange.end) {
                startDate = new Date(customRange.start);
                endDate = new Date(customRange.end);
                endDate.setHours(23, 59, 59, 999);
            } else {
                startDate = new Date(currentYear, currentMonth, 1);
                endDate = now;
            }
            break;
        default:
            startDate = new Date(currentYear, currentMonth, 1);
            endDate = now;
    }

    return { startDate, endDate };
}

function getPeriodLabel(period, startDate, endDate, customRange = null) {
    const formatDate = (date) =>
        date.toLocaleDateString('en-US', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    const formatMonthYear = (date) =>
        date.toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric',
        });

    switch (period) {
        case 'This Month':
            return startDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        case 'Quarter': {
            const quarterEnd = new Date(startDate);
            quarterEnd.setMonth(startDate.getMonth() + 2);
            return `${formatMonthYear(startDate)} to ${formatMonthYear(quarterEnd)}`;
        }
        case 'YTD':
            return `${formatMonthYear(startDate)} to ${formatMonthYear(endDate)}`;
        case 'Custom':
            if (customRange && customRange.start && customRange.end)
                return `${formatDate(startDate)} to ${formatDate(endDate)}`;
            return 'Custom Range';
        default:
            return '';
    }
}

function filterBoxesByDate(boxes, startDate, endDate) {
    return boxes.filter(box => {
        const boxDate = new Date(box.date_time);
        return boxDate >= startDate && boxDate <= endDate;
    });
}

function calculateKPIs(filteredBoxes) {
    const totalBoxes = filteredBoxes.length;
    const shippedBoxes = filteredBoxes.filter(box => box.shipment_no && box.shipment_no.trim() !== '').length;
    const notShippedBoxes = totalBoxes - shippedBoxes;
    return { total: totalBoxes, shipped: shippedBoxes, notShipped: notShippedBoxes };
}

// Month colours for bar backgrounds
const MONTH_COLORS = {
    0: '#e0f2fe', 1: '#fce7f3', 2: '#f0fdf4', 3: '#fef3c7',
    4: '#f3e8ff', 5: '#e0e7ff', 6: '#fef2f2', 7: '#ecfdf5',
    8: '#fff7ed', 9: '#f0f9ff', 10: '#fdf2f8', 11: '#f5f3ff',
};

function toLocalDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

// ── Bar data generators ──────────────────────────────
function generateDailyData(filteredBoxes, startDate, endDate) {
    const dailyMap = new Map();
    const currentDate = new Date(startDate);
    const endTime = endDate.getTime();

    while (currentDate.getTime() <= endTime) {
        const dateKey = toLocalDateKey(currentDate);
        dailyMap.set(dateKey, {
            date: new Date(currentDate),
            day: currentDate.getDate(),
            count: 0,
            shipped: 0,
            notShipped: 0,
            monthIndex: currentDate.getMonth(),
            label: currentDate.getDate().toString(),
        });
        currentDate.setDate(currentDate.getDate() + 1);
    }

    filteredBoxes.forEach(box => {
        const dateKey = box.date_time.split('T')[0];
        if (dailyMap.has(dateKey)) {
            const dayData = dailyMap.get(dateKey);
            dayData.count++;
            if (box.shipment_no && box.shipment_no.trim() !== '') {
                dayData.shipped++;
            } else {
                dayData.notShipped++;
            }
        }
    });

    return Array.from(dailyMap.values()).map(data => ({
        ...data,
        status: data.shipped >= data.notShipped ? 'shipped' : 'notShipped',
    }));
}

function generateAdaptiveBars(filteredBoxes, startDate, endDate, targetBars = 30) {
    const monthSlots = [];
    const cursor = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
    const endMonth = new Date(endDate.getFullYear(), endDate.getMonth(), 1);

    while (cursor <= endMonth) {
        const mStart = new Date(Math.max(
            cursor.getTime(),
            new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate()).getTime()
        ));
        const mEnd = new Date(Math.min(
            new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getTime(),
            new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate()).getTime()
        ));
        monthSlots.push({ mStart, mEnd, monthIndex: cursor.getMonth(), monthName: cursor.toLocaleString('default', { month: 'short' }) });
        cursor.setMonth(cursor.getMonth() + 1);
    }

    const totalDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
    const segments = [];

    for (const slot of monthSlots) {
        const slotDays = Math.ceil((slot.mEnd - slot.mStart) / (1000 * 60 * 60 * 24)) + 1;
        const barsForMonth = Math.max(1, Math.round((slotDays / totalDays) * targetBars));
        const segSizeDays = Math.max(1, Math.ceil(slotDays / barsForMonth));

        let segCursor = new Date(slot.mStart);
        while (segCursor <= slot.mEnd) {
            const segEnd = new Date(segCursor);
            segEnd.setDate(segCursor.getDate() + segSizeDays - 1);
            if (segEnd > slot.mEnd) segEnd.setTime(slot.mEnd.getTime());

            const startDay = segCursor.getDate();
            const endDay = segEnd.getDate();
            const label = segSizeDays === 1 ? startDay.toString() : `${startDay}-${endDay}`;

            segments.push({
                startDate: new Date(segCursor),
                endDate: new Date(segEnd),
                monthIndex: slot.monthIndex,
                monthName: slot.monthName,
                label,
                count: 0,
                shipped: 0,
                notShipped: 0,
            });

            segCursor.setDate(segCursor.getDate() + segSizeDays);
        }
    }

    filteredBoxes.forEach(box => {
        const key = box.date_time.split('T')[0];
        const shipped = box.shipment_no && box.shipment_no.trim() !== '';
        for (const seg of segments) {
            const segStart = toLocalDateKey(seg.startDate);
            const segEnd = toLocalDateKey(seg.endDate);
            if (key >= segStart && key <= segEnd) {
                seg.count++;
                shipped ? seg.shipped++ : seg.notShipped++;
                break;
            }
        }
    });

    return segments.map(seg => ({
        ...seg,
        status: seg.shipped >= seg.notShipped ? 'shipped' : 'notShipped',
    }));
}

function generateBarData(filteredBoxes, startDate, endDate, period) {
    if (period === 'This Month') {
        return generateDailyData(filteredBoxes, startDate, endDate);
    }
    if (period === 'Quarter' || period === 'YTD') {
        return generateAdaptiveBars(filteredBoxes, startDate, endDate, 30);
    }
    if (period === 'Custom') {
        const daysDiff = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
        if (daysDiff <= 31) return generateDailyData(filteredBoxes, startDate, endDate);
        return generateAdaptiveBars(filteredBoxes, startDate, endDate, 30);
    }
    return [];
}

// ── Modals ────────────────────────────────────────────

/* Universal detail modal */
function DetailModal({ title, subtitle, children, onClose }) {
    return (
        <div className="home-modal-overlay" onClick={onClose}>
            <div className="home-modal-container" onClick={e => e.stopPropagation()}>
                <div className="home-modal-header">
                    <div>
                        <div className="home-modal-title">{title}</div>
                        {subtitle && <div className="home-modal-subtitle">{subtitle}</div>}
                    </div>
                    <button className="modal-close-btn" onClick={onClose}>✕</button>
                </div>
                <div className="modal-body">
                    {children}
                </div>
            </div>
        </div>
    );
}

/* Box Detail Modal */
function BoxDetailModal({ title, boxes, onClose, lineMap }) {
    // Sorting state:
    //   sortMode 'time'   -> by timestamp; dir 'desc' = LIFO (default), 'asc' = FIFO
    //   sortMode 'status' -> group by shipped/not-shipped, each group by timestamp desc;
    //                        dir 'shipped' = Shipped on top, 'notShipped' = Not Shipped on top
    const [sortMode, setSortMode] = useState('time');
    const [timeDir, setTimeDir] = useState('desc');       // default LIFO
    const [statusDir, setStatusDir] = useState('shipped');

    if (!boxes) return null;

    const tsOf = (box) => {
        const t = new Date(box.date_time).getTime();
        return isNaN(t) ? 0 : t;
    };
    const isShippedBox = (box) => !!(box.shipment_no && box.shipment_no.trim() !== '');

    const sortedBoxes = [...boxes].sort((a, b) => {
        if (sortMode === 'status') {
            const sa = isShippedBox(a) ? 1 : 0;
            const sb = isShippedBox(b) ? 1 : 0;
            if (sa !== sb) {
                // statusDir 'shipped' -> shipped first; 'notShipped' -> not-shipped first
                return statusDir === 'shipped' ? sb - sa : sa - sb;
            }
            // within the same status group, newest first
            return tsOf(b) - tsOf(a);
        }
        // time mode: desc = LIFO (newest top), asc = FIFO (oldest top)
        return timeDir === 'desc' ? tsOf(b) - tsOf(a) : tsOf(a) - tsOf(b);
    });

    const handleTimeSort = () => {
        if (sortMode !== 'time') {
            setSortMode('time');
            setTimeDir('desc');            // re-entering time sort starts at LIFO
        } else {
            setTimeDir(d => (d === 'desc' ? 'asc' : 'desc'));
        }
    };
    const handleStatusSort = () => {
        if (sortMode !== 'status') {
            setSortMode('status');
            setStatusDir('shipped');       // first click: Shipped on top
        } else {
            setStatusDir(d => (d === 'shipped' ? 'notShipped' : 'shipped'));
        }
    };

    const timeArrow = sortMode === 'time' ? (timeDir === 'desc' ? '▼' : '▲') : '⇅';
    const statusArrow = sortMode === 'status' ? (statusDir === 'shipped' ? '▼' : '▲') : '⇅';
    const sortIconStyle = {
        marginLeft: '0.6vh',
        fontSize: '1.2vh',
        opacity: 0.75,
        cursor: 'pointer',
        userSelect: 'none',
    };

    return (
        <div className="home-modal-overlay" onClick={onClose}>
            <div className="home-modal-container" onClick={e => e.stopPropagation()}>
                <div className="home-modal-header">
                    <div>
                        <div className="home-modal-title">{title}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.2vh' }}>
                        <span
                            style={{
                                background: 'rgba(255,255,255,0.2)',
                                color: '#fff',
                                padding: '0.4vh 1.2vh',
                                borderRadius: '2vh',
                                fontSize: '1.4vh',
                                fontWeight: 600,
                            }}
                        >
                            {boxes.length} boxes
                        </span>
                        <button className="modal-close-btn" onClick={onClose}>✕</button>
                    </div>
                </div>
                <div className="modal-body">
                    {boxes.length === 0 ? (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4vh', color: '#94a3b8', fontSize: '1.6vh' }}>
                            No boxes found for this selection.
                        </div>
                    ) : (
                        <table className="modal-table">
                            <thead>
                                <tr>
                                    {['#', 'CONTENT LABEL ID', 'TIMESTAMP', 'QTY (PARTS)', 'PART NAME', 'STATUS'].map(h => {
                                        const isTime = h === 'TIMESTAMP';
                                        const isStatus = h === 'STATUS';
                                        const clickable = isTime || isStatus;
                                        return (
                                            <th
                                                key={h}
                                                className={h === '#' || h === 'QTY (PARTS)' ? 'center' : ''}
                                                onClick={isTime ? handleTimeSort : isStatus ? handleStatusSort : undefined}
                                                style={clickable ? { cursor: 'pointer', whiteSpace: 'nowrap' } : undefined}
                                                title={isTime ? 'Sort by timestamp (LIFO / FIFO)' : isStatus ? 'Sort by status (Shipped / Not Shipped on top)' : undefined}
                                            >
                                                {h}
                                                {isTime && <span style={sortIconStyle}>{timeArrow}</span>}
                                                {isStatus && <span style={sortIconStyle}>{statusArrow}</span>}
                                            </th>
                                        );
                                    })}
                                </tr>
                            </thead>
                            <tbody>
                                {sortedBoxes.map((box, i) => {
                                    const isShipped = box.shipment_no && box.shipment_no.trim() !== '';
                                    const date = new Date(box.date_time);
                                    const dateStr = date.toLocaleDateString('en-GB', {
                                        day: 'numeric',
                                        month: 'short',
                                        year: 'numeric',
                                    });
                                    const partDisplay = getDisplayPartName(box);
                                    return (
                                        <tr key={i}>
                                            <td style={{ textAlign: 'center', color: '#64748b' }}>{i + 1}</td>
                                            <td className="mono">{box.box_id || '—'}</td>
                                            <td>{dateStr}</td>
                                            <td style={{ textAlign: 'center', fontWeight: 700, color: '#0f172a' }}>{box.qty_1 ?? '—'}</td>
                                            <td style={{ whiteSpace: 'nowrap' }}>{partDisplay}</td>
                                            <td>
                                                <span className={`modal-status-badge ${isShipped ? 'shipped' : 'not-shipped'}`}>
                                                     {isShipped ? 'Shipped' : 'Not Shipped'}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}

/* Lines Modal */
function LinesModal({ lines, bomGrouped, onClose, onBomClick }) {
    return (
        <DetailModal title="Active Lines" subtitle={`${lines.length} line(s)`} onClose={onClose}>
            {lines.length === 0 ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4vh', color: '#94a3b8', fontSize: '1.6vh' }}>
                    No lines found.
                </div>
            ) : (
                <table className="modal-table">
                    <thead>
                        <tr>
                            <th className="center">#</th>
                            <th>LINE NAME</th>
                            <th className="center">BOM</th>
                        </tr>
                    </thead>
                    <tbody>
                        {lines.map((line, idx) => {
                            const name = line.line_name;
                            const hasBom = bomGrouped[name] && bomGrouped[name].length > 0;
                            return (
                                <tr key={idx}>
                                    <td style={{ textAlign: 'center', color: '#64748b' }}>{idx + 1}</td>
                                    <td>{name}</td>
                                    <td style={{ textAlign: 'center' }}>
                                        {hasBom ? (
                                            <button className="bom-link-btn" onClick={() => onBomClick(name)}>
                                                BOM
                                            </button>
                                        ) : '—'}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            )}
        </DetailModal>
    );
}

/* BOM Modal */
function BomDetailModal({ lineName, bomItems, onClose }) {
    return (
        <DetailModal
            title={`BOM – ${lineName}`}
            subtitle={`${bomItems.length} component(s)`}
            onClose={onClose}
        >
            <table className="modal-table">
                <thead>
                    <tr>
                        {['Sr. No.', 'Tier', 'Part Number', 'Part Description', 'QTY/Assy', 'Drawing Rev & Date', 'Raw Material', 'Supplier', 'Location', 'PPAP'].map(h => (
                            <th key={h} className={['Sr. No.', 'QTY/Assy', 'PPAP'].includes(h) ? 'center' : ''}>
                                {h}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {bomItems.map((item, idx) => {
                        const revDate = item.drawing_date_time
                            ? `${item.drawing_rev_no || ''} ${new Date(item.drawing_date_time).toLocaleDateString('en-GB')}`
                            : item.drawing_rev_no || '—';
                        return (
                            <tr key={idx}>
                                <td style={{ textAlign: 'center', color: '#64748b' }}>{idx + 1}</td>
                                <td>{item.tier_level ?? '—'}</td>
                                <td className="mono">{item.part_id || '—'}</td>
                                <td>{item.part_description || '—'}</td>
                                <td style={{ textAlign: 'center', fontWeight: 600, color: '#0f172a' }}>{item.qty_per_assem ?? '—'}</td>
                                <td>{revDate}</td>
                                <td>{item.raw_material || '—'}</td>
                                <td>{item.supplier_name || '—'}</td>
                                <td>{item.supplier_location || '—'}</td>
                                <td style={{ textAlign: 'center' }}>
                                    {item.upload_pdf ? (
                                        <a href={item.upload_pdf} target="_blank" rel="noopener noreferrer" title="Open PDF">
                                            <FontAwesomeIcon icon={faFilePdf} style={{ color: '#dc2626', fontSize: '1.6vh' }} />
                                        </a>
                                    ) : '—'}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </DetailModal>
    );
}

// ── Donut Chart ───────────────────────────────────────
function DonutChart({ shipped, notShipped, total, onSegmentClick }) {
    const cx = 80, cy = 80, r = 60, strokeW = 20;
    const circumference = 2 * Math.PI * r;
    const segments = [
        { count: shipped, color: '#22c55e', label: 'Shipped', start: 0 },
        ...(notShipped > 0
            ? [{ count: notShipped, color: '#ef4444', label: 'Not Shipped', start: shipped / (total || 1) }]
            : []),
    ];

    return (
        <svg viewBox="0 0 160 160" className="donut-svg" aria-label="Box status donut chart">
            {segments.map((seg, i) => {
                const dashLen = (seg.count / (total || 1)) * circumference;
                const offset = circumference - seg.start * circumference;
                return (
                    <circle
                        key={i}
                        cx={cx}
                        cy={cy}
                        r={r}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth={strokeW}
                        strokeDasharray={`${dashLen} ${circumference - dashLen}`}
                        strokeDashoffset={offset}
                        style={{
                            transform: 'rotate(-90deg)',
                            transformOrigin: '80px 80px',
                            cursor: 'pointer',
                        }}
                        onClick={() => onSegmentClick && onSegmentClick(seg.label)}
                    />
                );
            })}
            {total === 0 && (
                <circle cx={cx} cy={cy} r={r} fill="none" stroke="#e2e8f0" strokeWidth={strokeW} />
            )}
            <text x={cx} y={cy - 6} textAnchor="middle" className="donut-num">{total}</text>
            <text x={cx} y={cy + 16} textAnchor="middle" className="donut-sub">boxes</text>
        </svg>
    );
}

// ── Bar Chart ─────────────────────────────────────────
// One bar per day / date-range. The bar's height reflects the box count and is
// split into a shipped (green) and a not-shipped (red) part, each taking a
// share equal to its boxes — so a bar with 8 shipped and 2 not shipped is 80%
// green / 20% red instead of being painted fully green.
function BarStack({ d, maxVal }) {
    return (
        <div
            className="bar-fill bar-fill--stack"
            style={{ height: `${(d.count / maxVal) * 100}%` }}
        >
            {d.count === 0 && <div className="bar-seg bar-seg--empty" />}
            {d.notShipped > 0 && (
                <div className="bar-seg bar-seg--pending" style={{ flexGrow: d.notShipped }} />
            )}
            {d.shipped > 0 && (
                <div className="bar-seg bar-seg--shipped" style={{ flexGrow: d.shipped }} />
            )}
        </div>
    );
}

const barTooltip = (d) =>
    `${d.label}: ${d.count} box${d.count === 1 ? '' : 'es'} — ${d.shipped} shipped, ${d.notShipped} not shipped`;

function BarChart({ barData, period, isSegmented, onBarClick }) {
    const maxVal = Math.max(...barData.map(d => d.count), 1);
    const barMaxWidth = '3.2vh';

    if (isSegmented) {
        const monthGroups = [];
        let currentMonth = null,
            currentGroup = null;
        barData.forEach((bar, idx) => {
            if (bar.monthIndex !== currentMonth) {
                currentMonth = bar.monthIndex;
                currentGroup = {
                    monthIndex: bar.monthIndex,
                    monthName: bar.monthName,
                    bars: [],
                    startIndex: idx,
                    endIndex: idx,
                };
                monthGroups.push(currentGroup);
            }
            currentGroup.bars.push(bar);
            currentGroup.endIndex = idx;
        });
        const totalBars = barData.length;

        return (
            <div className="bar-chart-wrapper">
                <div className="bar-chart" style={{ position: 'relative', justifyContent: 'center' }}>
                    {monthGroups.map((grp, i) => {
                        const left = (grp.startIndex / totalBars) * 100;
                        const width = (grp.bars.length / totalBars) * 100;
                        return (
                            <div
                                key={i}
                                className="month-bg-layer"
                                style={{
                                    left: `${left}%`,
                                    width: `${width}%`,
                                    backgroundColor: MONTH_COLORS[grp.monthIndex],
                                }}
                            />
                        );
                    })}
                    {barData.map((d, i) => (
                        <div
                            key={i}
                            className="bar-col"
                            style={{
                                position: 'relative',
                                zIndex: 2,
                                cursor: 'pointer',
                                maxWidth: barMaxWidth,
                            }}
                            title={barTooltip(d)}
                            onClick={() => onBarClick && onBarClick(d)}
                        >
                            <span className="bar-count">{d.count}</span>
                            <BarStack d={d} maxVal={maxVal} />
                            <span className="bar-label">{d.label}</span>
                        </div>
                    ))}
                </div>
                <div className="month-labels">
                    {monthGroups.map((grp, i) => {
                        const left = ((grp.startIndex + grp.bars.length / 2) / totalBars) * 100;
                        return (
                            <div
                                key={i}
                                className="month-label"
                                style={{
                                    position: 'absolute',
                                    left: `${left}%`,
                                    transform: 'translateX(-50%)',
                                }}
                            >
                                {grp.monthName}
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }

    return (
        <div className="bar-chart">
            {barData.map((d, i) => (
                <div
                    key={i}
                    className="bar-col"
                    style={{ cursor: 'pointer', maxWidth: barMaxWidth }}
                    title={barTooltip(d)}
                    onClick={() => onBarClick && onBarClick(d)}
                >
                    <span className="bar-count">{d.count}</span>
                    <BarStack d={d} maxVal={maxVal} />
                    <span className="bar-label">{d.label}</span>
                </div>
            ))}
        </div>
    );
}

// ── Period Tabs with Inline Date Picker ──────────────
function PeriodTabs({ active, onChange, onCustomClick, customRange, showDatePicker, onDateApply, onDatePickerClose }) {
    const startDateRef = useRef(null);
    const endDateRef = useRef(null);

    const handleStartDateChange = (e) => {
        const updated = { start: e.target.value, end: customRange?.end || '' };
        onDateApply(updated);
    };
    const handleEndDateChange = (e) => {
        const updated = { start: customRange?.start || '', end: e.target.value };
        onDateApply(updated);
    };

    useEffect(() => {
        if (showDatePicker && customRange?.start && customRange?.end) {
            const timer = setTimeout(() => onDatePickerClose(), 500);
            return () => clearTimeout(timer);
        }
    }, [customRange?.start, customRange?.end, showDatePicker, onDatePickerClose]);

    return (
        <div className="period-tabs-wrapper">
            <div className="period-tabs">
                {['This Month', 'Quarter', 'YTD', 'Custom'].map(t => (
                    <button
                        key={t}
                        className={`tab-btn${active === t ? ' tab-active' : ''}`}
                        onClick={() => (t === 'Custom' ? onCustomClick() : onChange(t))}
                    >
                        {t}
                    </button>
                ))}
            </div>
            {showDatePicker && (
                <div className="inline-date-picker">
                    <div className="date-inputs-row">
                        <div className="date-input-wrapper" onClick={() => startDateRef.current?.showPicker()}>
                            <input
                                ref={startDateRef}
                                type="date"
                                value={customRange?.start || ''}
                                onChange={handleStartDateChange}
                                className="date-input-inline"
                                placeholder="Start date"
                            />
                        </div>
                        <span className="date-separator">to</span>
                        <div className="date-input-wrapper" onClick={() => endDateRef.current?.showPicker()}>
                            <input
                                ref={endDateRef}
                                type="date"
                                value={customRange?.end || ''}
                                onChange={handleEndDateChange}
                                className="date-input-inline"
                                placeholder="End date"
                            />
                        </div>
                        <button className="btn-cancel-inline" onClick={onDatePickerClose}>×</button>
                    </div>
                </div>
            )}
        </div>
    );
}

// ── Main Component ────────────────────────────────────
export default function LandingPage() {
    useEffect(() => {
        const storedVersion = localStorage.getItem('app_version');
        if (storedVersion !== APP_VERSION) {
            if ('caches' in window) {
                caches.keys().then(keys => keys.forEach(key => caches.delete(key)))
                    .finally(() => {
                        localStorage.setItem('app_version', APP_VERSION);
                        window.location.reload(true);
                    });
            } else {
                localStorage.setItem('app_version', APP_VERSION);
                window.location.reload(true);
            }
        }
    }, []);

    const [period, setPeriod] = useState('This Month');
    const [loading, setLoading] = useState(true);
    const [allBoxes, setAllBoxes] = useState([]);
    const [filteredBoxes, setFilteredBoxes] = useState([]);
    const [kpis, setKpis] = useState({ total: 0, shipped: 0, notShipped: 0 });
    const [barData, setBarData] = useState([]);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [customRange, setCustomRange] = useState({ start: '', end: '' });
    const [periodLabel, setPeriodLabel] = useState('');
    const [isSegmentedBar, setIsSegmentedBar] = useState(false);

    const [allLines, setAllLines] = useState([]);
    const [lineCodeToFullName, setLineCodeToFullName] = useState({});
    const [bomGrouped, setBomGrouped] = useState({});

    const [modalBoxes, setModalBoxes] = useState(null);
    const [modalTitle, setModalTitle] = useState('');
    const [showLinesModal, setShowLinesModal] = useState(false);
    const [bomLineName, setBomLineName] = useState(null);
    const [bomItems, setBomItems] = useState([]);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            const [boxes, lines, bomItems] = await Promise.all([
                fetchBoxData(),
                fetchLines(),
                fetchBOM(),
            ]);
            setAllBoxes(boxes);
            setAllLines(lines);

            const map = {};
            lines.forEach(l => {
                const code = l.line_code || l.line_name;
                const fullName = l.line_name;
                map[code] = fullName;
                map[fullName] = fullName;
            });
            setLineCodeToFullName(map);

            const grouped = {};
            bomItems.forEach(bom => {
                const code = bom.line_code || bom.line_name;
                const full = map[code] || code || 'Unknown';
                if (!grouped[full]) grouped[full] = [];
                grouped[full].push(bom);
            });
            setBomGrouped(grouped);

            setLoading(false);
        };
        loadData();
    }, []);

    useEffect(() => {
        if (allBoxes.length === 0) return;
        const rangeToUse = period === 'Custom' ? customRange : null;
        const { startDate, endDate } = getDateRange(period, rangeToUse);
        const label = getPeriodLabel(period, startDate, endDate, customRange);
        setPeriodLabel(label);

        const filtered = filterBoxesByDate(allBoxes, startDate, endDate);
        setFilteredBoxes(filtered);
        setKpis(calculateKPIs(filtered));

        const newBarData = generateBarData(filtered, startDate, endDate, period);
        setBarData(newBarData);

        const isSeg = !(
            period === 'This Month' ||
            (period === 'Custom' &&
                Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1 <= 31)
        );
        setIsSegmentedBar(isSeg);
    }, [allBoxes, period, customRange]);

    const handlePeriodChange = (newPeriod) => {
        setPeriod(newPeriod);
        setCustomRange({ start: '', end: '' });
        setShowDatePicker(false);
    };

    const handleCustomClick = () => {
        setCustomRange({ start: '', end: '' });
        setPeriod('Custom');
        setShowDatePicker(true);
    };

    const handleDateApply = (range) => setCustomRange(range);

    const openModal = (title, boxes) => {
        setModalTitle(title);
        setModalBoxes(boxes);
    };

    const getBoxesForFilter = (key) => {
        if (key === 'all') return filteredBoxes;
        if (key === 'shipped') return filteredBoxes.filter(b => b.shipment_no && b.shipment_no.trim() !== '');
        if (key === 'notShipped') return filteredBoxes.filter(b => !b.shipment_no || b.shipment_no.trim() === '');
        return filteredBoxes;
    };

    const KPI_DATA = [
        { label: 'TOTAL BOXES PACKED', value: kpis.total, icon: '📦', filterKey: 'all' },
        {
            label: 'BOXES SHIPPED',
            value: kpis.shipped,
            sub: `${kpis.total > 0 ? Math.round((kpis.shipped / kpis.total) * 100) : 0}% of total`,
            subType: 'neutral',
            icon: '🚚',
            filterKey: 'shipped',
        },
        {
            label: 'NOT SHIPPED',
            value: kpis.notShipped,
            sub: `${kpis.total > 0 ? Math.round((kpis.notShipped / kpis.total) * 100) : 0}% pending dispatch`,
            subType: 'warning',
            icon: '🔴',
            filterKey: 'notShipped',
        },
        {
            label: 'ACTIVE LINE',
            value: allLines.length,
            icon: '🏭',
            filterKey: 'lines',
        },
    ];

    if (loading) {
        return (
            <div className="lp-root">
                <div className="loading-container">
                    <FontAwesomeIcon icon={faCircleNotch} spin size="3x" />
                    <p>Loading data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="lp-root">
            {/* Header */}
            <div className="lp-header">
                <div>
                    <h1 className="lp-title">Manufacturing Traceability Overview</h1>
                </div>
                <PeriodTabs
                    active={period}
                    onChange={handlePeriodChange}
                    onCustomClick={handleCustomClick}
                    customRange={customRange}
                    showDatePicker={showDatePicker}
                    onDateApply={handleDateApply}
                    onDatePickerClose={() => setShowDatePicker(false)}
                />
            </div>

            {/* KPI cards */}
            <div className="kpi-grid">
                {KPI_DATA.map((k, i) => (
                    <div
                        key={i}
                        className="kpi-card"
                        style={k.filterKey ? { cursor: 'pointer' } : {}}
                        onClick={() => {
                            if (k.filterKey === 'lines') {
                                setShowLinesModal(true);
                            } else if (k.filterKey) {
                                openModal(k.label, getBoxesForFilter(k.filterKey));
                            }
                        }}
                    >
                        <div className="kpi-top">
                            <span className="kpi-label">{k.label}</span>
                            <span className="kpi-icon">{k.icon}</span>
                        </div>
                        <span className="kpi-value">{k.value}</span>
                        {k.sub && <span className={`kpi-sub kpi-sub--${k.subType}`}>{k.sub}</span>}
                    </div>
                ))}
            </div>

            {/* Charts row */}
            <div className="charts-row">
                <div className="chart-card">
                    <div className="chart-card-header">
                        <span className="chart-card-title">Box Status Breakdown</span>
                        <span className="chart-card-badge">{kpis.total} total</span>
                    </div>
                    <div className="donut-row">
                        <DonutChart
                            shipped={kpis.shipped}
                            notShipped={kpis.notShipped}
                            total={kpis.total || 1}
                            onSegmentClick={(label) => {
                                const boxes =
                                    label === 'Shipped'
                                        ? filteredBoxes.filter(b => b.shipment_no && b.shipment_no.trim() !== '')
                                        : filteredBoxes.filter(b => !b.shipment_no || b.shipment_no.trim() === '');
                                openModal(`${label} Boxes`, boxes);
                            }}
                        />
                        <div className="donut-legend">
                            <div
                                className="legend-item"
                                onClick={() =>
                                    openModal('Shipped Boxes', getBoxesForFilter('shipped'))
                                }
                            >
                                <span className="legend-dot" style={{ background: '#22c55e' }} />
                                <span className="legend-label">Shipped</span>
                                <span className="legend-count">{kpis.shipped}</span>
                            </div>
                            <div
                                className="legend-item"
                                onClick={() =>
                                    openModal('Not Shipped Boxes', getBoxesForFilter('notShipped'))
                                }
                            >
                                <span className="legend-dot" style={{ background: '#ef4444' }} />
                                <span className="legend-label">Not Shipped</span>
                                <span className="legend-count">{kpis.notShipped}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="chart-card chart-card--grow">
                    <div className="chart-card-header">
                        <span className="chart-card-title">
                            Packing Activity ({periodLabel})
                        </span>
                        <span className="bar-legend">
                            <span className="bar-legend-item">
                                <span className="legend-dot" style={{ background: '#22c55e' }} />
                                Shipped
                            </span>
                            <span className="bar-legend-item">
                                <span className="legend-dot" style={{ background: '#ef4444' }} />
                                Not shipped
                            </span>
                        </span>
                        <span className="chart-card-badge">{kpis.total} boxes</span>
                    </div>
                    <BarChart
                        barData={barData}
                        period={period}
                        isSegmented={isSegmentedBar}
                        onBarClick={(d) => {
                            let boxes;
                            if (d.date && !d.startDate) {
                                const key = toLocalDateKey(d.date);
                                boxes = filteredBoxes.filter(b => b.date_time.split('T')[0] === key);
                            } else {
                                const segStart = new Date(d.startDate);
                                segStart.setHours(0, 0, 0, 0);
                                const segEnd = new Date(d.endDate);
                                segEnd.setHours(23, 59, 59, 999);
                                boxes = filteredBoxes.filter(b => {
                                    const bd = new Date(b.date_time);
                                    return bd >= segStart && bd <= segEnd;
                                });
                            }
                            openModal(`Boxes — ${d.label}`, boxes);
                        }}
                    />
                </div>
            </div>

            {/* Box Detail Modal */}
            <BoxDetailModal
                title={modalTitle}
                boxes={modalBoxes}
                onClose={() => setModalBoxes(null)}
                lineMap={lineCodeToFullName}
            />

            {/* Lines Modal */}
            {showLinesModal && (
                <LinesModal
                    lines={allLines}
                    bomGrouped={bomGrouped}
                    onClose={() => setShowLinesModal(false)}
                    onBomClick={(lineName) => {
                        setBomLineName(lineName);
                        setBomItems(bomGrouped[lineName] || []);
                    }}
                />
            )}

            {/* BOM Modal */}
            {bomLineName && (
                <BomDetailModal
                    lineName={bomLineName}
                    bomItems={bomItems}
                    onClose={() => setBomLineName(null)}
                />
            )}
        </div>
    );
}