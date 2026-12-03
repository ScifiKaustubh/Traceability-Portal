import React, { useState, useEffect } from "react";
import "./Header.css";
// import kalyani from "../../../resources/kalyani.png";

function Header() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const handleLogout = () => {
    window.location.href = "https://ktflkhedcesrv.kalyanicorp.com/server/__quit__";
  };

  const time = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const date = now.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <header className="tp-header">
      <div className="tp-brand">
        {/* Precision-trace mark: a crosshair locked inside a hexagon — pinpointing
            a part as it moves through the manufacturing chain. */}
        <div className="tp-brand__mark" aria-hidden="true">
          {/* <img src={kalyani} alt="Kalyani Logo" className="tp-brand__logo" /> */}
          <svg viewBox="0 0 48 48" className="tp-brand__svg">
            <defs>
              <linearGradient id="tpMark" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#60a5fa" />
                <stop offset="1" stopColor="#6366f1" />
              </linearGradient>
            </defs>
            <path
              d="M24 4 L40.6 13.5 L40.6 32.5 L24 42 L7.4 32.5 L7.4 13.5 Z"
              fill="none"
              stroke="url(#tpMark)"
              strokeWidth="2.4"
              strokelinejoin="round"
            />
            <circle cx="24" cy="24" r="6.2" fill="none" stroke="#fff" strokeWidth="2.2" />
            <circle cx="24" cy="24" r="1.9" fill="#fff" />
            <line x1="24" y1="9" x2="24" y2="15.4" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="24" y1="32.6" x2="24" y2="39" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="9.5" y1="24" x2="15.9" y2="24" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="32.1" y1="24" x2="38.5" y2="24" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </div>

        <div className="tp-brand__text">
          <div className="tp-brand__title">
            Traceability Portal
{/*             <span className="tp-brand__title-accent"> Portal</span> */}
          </div>
          <div className="tp-brand__subtitle">
            Kalyani Technoforge Ltd.
            <span className="tp-brand__dot" />
            Complete Manufacturing Traceability
          </div>
        </div>
      </div>

      <div className="tp-header__right">
        <div className="tp-clock" role="timer" aria-live="off">
          <span className="tp-clock__time">{time}</span>
          <span className="tp-clock__date">{date}</span>
        </div>

        <span className="tp-header__divider" aria-hidden="true" />

        <button className="tp-logout" onClick={handleLogout}>
          <svg viewBox="0 0 24 24" className="tp-logout__icon" aria-hidden="true">
            <path
              d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M10 8l-4 4 4 4M6 12h11"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}

export default Header;