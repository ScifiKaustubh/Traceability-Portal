/* Landing Page for Traceability Portal */
import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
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
} from '@fortawesome/free-solid-svg-icons';
import './App.css';

function Landingpage() {

    const routeChange = () => {
        const path = "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/spc";
        window.location.href = path;
    };

    const inspection = () => {
        const path = "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/inspection";
        window.location.href = path;
    };

    const kal = () => {
        const path = "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/calibration";
        window.location.href = path;
    };

    const Inprocessinspection = () => {
        const path = "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/inprocessinspection";
        window.location.href = path;
    };

    const Incominginspection = () => {
        const path = "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/incominginspection";
        window.location.href = path;
    };

    const Perodicinspection = () => {
        const path = "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/perodicinspection";
        window.location.href = path;
    };

    const Inprocessspc = () => {
        const path = "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/inprocessspc";
        window.location.href = path;
    };

    const Incominginspectionspc = () => {
        const path = "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/incominginspectionspc";
        window.location.href = path;
    };

    const Periodicspcinspection = () => {
        const path = "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/periodicspcinspection";
        window.location.href = path;
    };

    const Calibrationspc = () => {
        const path = "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/Calibrationspc";
        window.location.href = path;
    };

    return (
        <div className="container">

            {/* Heading for Row 1 */}
            <h1><FontAwesomeIcon icon={faClipboardCheck} /> QRcode Search</h1>
            <div className="icon-grid">
                <div className="icon-item">
                    <FontAwesomeIcon icon={faQrcode} size="2x" onClick={routeChange} />
                    <p>Inspections</p>
                </div>
                <div className="icon-item">
                    <FontAwesomeIcon icon={faShapes} size="2x" onClick={kal} />
                    <p>Periodic</p>
                </div>
                <div className="icon-item">
                    <FontAwesomeIcon icon={faShapes} size="2x" />
                    <p>Calibration</p>
                </div>
            </div>

            {/* Heading for Row 2 */}
            <div className="icon-grid">
                <div className="icon-item">
                    <FontAwesomeIcon icon={faMagnifyingGlass} size="2x" />
                    <p>Search</p>
                </div>
                <div>
                    {/* Placeholder for future icons */}
                </div>
                <div>
                    {/* Placeholder for future icons */}
                </div>
                <div>
                    {/* Placeholder for future icons */}
                </div>
            </div>

            {/* Heading for Row 3 */}
            <h1><FontAwesomeIcon icon={faShapes} /> Inspection</h1>
            <div className="icon-grid">
                <div className="icon-item">
                    <FontAwesomeIcon icon={faShapes} size="2x" onClick={Inprocessinspection} />
                    <p>In Process Inspection</p>
                </div>
                <div className="icon-item">
                    <FontAwesomeIcon icon={faBoxOpen} size="2x" onClick={Incominginspection} />
                    <p>Incoming Inspection</p>
                </div>
                <div className="icon-item">
                    <FontAwesomeIcon icon={faBoxOpen} size="2x" onClick={Perodicinspection} />
                    <p>Periodic Inspection</p>
                </div>
                <div>
                    {/* Placeholder for future icons */}
                </div>
            </div>

            {/* Heading for Row 4 */}
            <h1><FontAwesomeIcon icon={faSlidersH} /> SPC</h1>
            <div className="icon-grid">
                <div className="icon-item">
                    <FontAwesomeIcon icon={faLaptop} size="2x" onClick={Inprocessspc} />
                    <p>In Process SPC</p>
                </div>
                <div className="icon-item">
                    <FontAwesomeIcon icon={faChartPie} size="2x" onClick={Incominginspectionspc} />
                    <p>Incoming Inspection SPC</p>
                </div>
                <div className="icon-item">
                    <FontAwesomeIcon icon={faChartColumn} size="2x" onClick={Periodicspcinspection} />
                    <p>Periodic SPC Inspection</p>
                </div>
                <div className="icon-item">
                    <FontAwesomeIcon icon={faChartArea} size="2x" onClick={Calibrationspc} />
                    <p>Calibration SPC</p>
                </div>
            </div>

            {/* Heading for Row 5 */}
            <h1><FontAwesomeIcon icon={faCalculator} /> Production Numbers</h1>
            <div className="icon-grid">
                <div className="icon-item">
                    <FontAwesomeIcon icon={faCircleNotch} size="2x" />
                    <p>OEE</p>
                </div>
                <div className="icon-item">
                    <FontAwesomeIcon icon={faTruck} size="2x" />
                    <p>Goods Shipped</p>
                </div>
                <div className="icon-item">
                    <FontAwesomeIcon icon={faCartShopping} size="2x" />
                    <p>Goods Produced</p>
                </div>
                <div className="icon-item">
                    <FontAwesomeIcon icon={faWarehouse} size="2x" />
                    <p>Inventory Level</p>
                </div>
            </div>

            {/* Heading for Row 6 */}
            <h1><FontAwesomeIcon icon={faStethoscope} /> Quality Issue</h1>
            <div className="icon-grid">
                <div className="icon-item">
                    <FontAwesomeIcon icon={faStethoscope} size="2x" />
                    <p>Quality Issue</p>
                </div>
                <div>
                    {/* Placeholder for future icons */}
                </div>
                <div>
                    {/* Placeholder for future icons */}
                </div>
                <div>
                    {/* Placeholder for future icons */}
                </div>
            </div>

            {/* Heading for Row 7 */}
            <h1><FontAwesomeIcon icon={faGauge} /> Calibration</h1>
            <div className="icon-grid">
                <div className="icon-item">
                    <FontAwesomeIcon icon={faRulerCombined} size="2x" />
                    <p>In Process Calibration</p>
                </div>
                <div className="icon-item">
                    <FontAwesomeIcon icon={faPenRuler} size="2x" />
                    <p>Periodic Calibration</p>
                </div>
                <div>
                    {/* Placeholder for future icons */}
                </div>
                <div>
                    {/* Placeholder for future icons */}
                </div>
            </div>
        </div>
    );
}

export default Landingpage;
