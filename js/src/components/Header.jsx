import React from "react";
import "./Header.css";
// import kalyani from "../../../resources/kalyani.png";


function Header() {
  const handleLogout = () => {
    // Redirect to the given URL
    window.location.href =
      "https://ktflkhedcesrv.kalyanicorp.com/server/__quit__";
  };
  
  return (
    <header className="header">
      <div className="header-search">
        <div className="sidebar-logoo">
          {/* <img src={kalyani} alt="Kalyani Logo" className="imag" /> */}
          <div className="sidebar-logoo">
          Kalyani Technoforge Limited, Khed</div>
        </div>
      </div>
      <div className="header-options">
        {/* Logout Button */}
        <button className="header-button" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}

export default Header;
