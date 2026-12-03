import React, { useState, useEffect } from 'react';
import './Navigation.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faRulerCombined,
  faCrosshairs,
  faHome,
  faQrcode,
  faChartLine,
  faAnglesLeft,
  faBars,
  faClipboardList,
  faIndustry,
} from '@fortawesome/free-solid-svg-icons';

const NAV_ITEMS = [
  { path: '/portal',            label: 'Home',      icon: faHome,          href: 'https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/portal' },
  { path: '/qrcodesearch',      label: 'QR Search', icon: faQrcode,        href: 'https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/qrcodesearch' },
  { path: '/perodicinspection', label: 'GMM',       icon: faRulerCombined, href: 'https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/perodicinspection' },
  { path: '/CMM',               label: 'CMM',       icon: faCrosshairs,    href: 'https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/CMM' },
  { path: '/spc',               label: 'SPC',       icon: faChartLine,     href: 'https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/spc' },
  { path: '/bom',               label: 'BOM',       icon: faClipboardList, href: 'https://ktflkhedcesrv.kalyanicorp.com/kalyani.iot/bom' },
];

const NavigationBar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [activePath, setActivePath] = useState('');

  useEffect(() => {
    setActivePath(window.location.pathname);
  }, []);

  return (
    <nav className={`nav${collapsed ? ' nav--collapsed' : ''}`}>

      <div className="nav__header">
        <div className="nav__brand">
          <span className="nav__brand-mark">
            <FontAwesomeIcon icon={faIndustry} className="nav__brand-icon" />
          </span>
          {!collapsed && (
            <div className="nav__brand-copy">
              <span className="nav__brand-text">Navigation</span>
              <span className="nav__brand-sub">Modules</span>
            </div>
          )}
        </div>
        <button
          className="nav__toggle"
          onClick={() => setCollapsed(c => !c)}
          aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
        >
          <FontAwesomeIcon icon={collapsed ? faBars : faAnglesLeft} />
        </button>
      </div>

      <ul className="nav__menu" role="menubar">
        {NAV_ITEMS.map(({ path, label, icon, href }) => {
          const active = activePath.includes(path);
          return (
            <li
              key={path}
              role="menuitem"
              className={`nav__item${active ? ' nav__item--active' : ''}`}
              onClick={() => { window.location.href = href; }}
              data-tooltip={label}
              aria-current={active ? 'page' : undefined}
            >
              <span className="nav__item-indicator" />
              <FontAwesomeIcon icon={icon} className="nav__icon" aria-hidden="true" />
              {!collapsed && <span className="nav__label">{label}</span>}
            </li>
          );
        })}
      </ul>

      <div className="nav__footer">
        <span className="nav__footer-pulse" aria-hidden="true" />
        {!collapsed && <span className="nav__footer-text">Traceability&nbsp;·&nbsp;v2</span>}
      </div>

    </nav>
  );
};

export default NavigationBar;