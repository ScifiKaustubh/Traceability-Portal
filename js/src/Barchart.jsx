import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faQrcode,
  faShapes,
  faBoxOpen,
  faLaptop,
  faSlidersH,
  faTruck,
  faWarehouse,
  faClipboardCheck,
  faPenRuler,
  faGauge,
  faCalculator,
} from "@fortawesome/free-solid-svg-icons";
import "./Barchart.css";

// Dashboard data structure remains the same for easy management
const sectionsData = [
  {
    title: "QR Code Search",
    icon: faClipboardCheck,
    items: [
      {
        label: "QR Code Search",
        icon: faQrcode,
        url: "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/qrcodesearch",
      },
    ],
  },
  {
    title: "Inspection",
    icon: faShapes,
    items: [
      {
        label: "CMM",
        icon: faBoxOpen,
        url: "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/cmm",
      },
      {
        label: "GMM",
        icon: faPenRuler,
        url: "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/perodicinspection",
      },
      {
        label: "In-process",
        icon: faLaptop,
        url: "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/inprocessinspection",
      },
    ],
  },
  {
    title: "Statistical Process Control (SPC)",
    icon: faSlidersH,
    items: [
      {
        label: "SPC",
        icon: faGauge,
        url: "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/spc",
      },
      {
        label: "In-process SPC",
        icon: faLaptop,
        url: "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/inprocessspc",
      },
    ],
  },
  {
    title: "Production & Inventory",
    icon: faCalculator,
    items: [
      {
        label: "Goods Shipped",
        icon: faTruck,
        url: "#",
      },
      {
        label: "Inventory Level",
        icon: faWarehouse,
        url: "#",
      },
    ],
  },
];

function Barchart() {
  const handleIconClick = (url) => {
    window.location.href = url;
  };

  return (
    <div className="dashboard-container">
      {sectionsData.map((section, index) => (
        <section key={index} className="dashboard-section">
          <h2 className="section-heading">
            <FontAwesomeIcon icon={section.icon} /> {section.title}
          </h2>
          <div className="icon-grid">
            {section.items.map((item, itemIndex) => (
              <div
                key={itemIndex}
                className="icon-item"
                onClick={() => handleIconClick(item.url)}
              >
                <FontAwesomeIcon icon={item.icon} size="2x" />
                <p>{item.label}</p>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default Barchart;
