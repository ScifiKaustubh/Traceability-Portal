import React from "react";
import "./Navigation.css";
import Bompage from "./Bompage";
import Cmm from "../containers/Cmm";
// import Goodshipped from "../containers/Goodshipped";

function NavigationBar() {

  const Home = () => {
    const path = "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/portal";
    window.location.href = path;
  };

  const Qrcodesearch = () => {
    const path = "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/qrcodesearch";
    window.location.href = path;
  }

  const Inspections = () => {
    const path = "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/perodicinspection";
    window.location.href = path;
  }

  const Spc = () => {
    const path = "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/spc";
    window.location.href = path;
  };

  const Bom = () => {
    const path = "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/bom";
    window.location.href = path;
  }

  const Cmm = () => {
    const path = "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/cmm";
    window.location.href = path;
  }
  const Gmm = () => {
    const path = "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/gmm";
    window.location.href = path;
  }

    const Goodshipped = () => {
      const path = "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/goodshipped";
      window.location.href = path;
    }

    const Inventorylevel = () => {
      const path = "https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/calibration"
      window.location.href = path;
    }

  const Archive = () => {
    const path = "https://teslamotorsinc-my.sharepoint.com/personal/shwilliams_tesla_com/_layouts/15/guestaccess.aspx?e=5%3aWImb5S&at=9&share=EnUpS6oTkw5AnMnFfO8mpwQBgWJ2SqOmU5mtOGw9KzH3xQ"
    window.open(path, "_blank");
  }

  return (
    <div className="sidebar">
      {/* <div className="sidebar-logo">Customer Portal KTFL</div> */}
      <ul className="sidebar-links">
        <li onClick={Home}>Home</li>
        <li onClick={Qrcodesearch}>QR Code Search</li>
        <li onClick={Inspections}>GMM</li>
        <li onClick={Spc}>SPC</li>
        <li onClick={Bom}>BOM</li>
        <li onClick={Cmm}>CMM</li>
        {/*         <li onClick={Goodshipped}>Good Shipped</li> */}
        {/*         <li onClick={Inventorylevel}>Inventory Level</li> */}
        <li onClick={Archive}>Archive</li>
      </ul>
    </div>
  );
}
export default NavigationBar;