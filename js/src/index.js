import {Registry} from 'cs-web-components-base';
import {prefixNS} from './helpers';
//import DataReducer from './reducers';
//import './output.css';
import MainComponent from './containers/MainComponent';
//import setupListSagas from './sagas';
import {DATA_STORE} from './constants';
import SPC from './containers/SPC';
import Inspection from './containers/Inspection';
import Calibration from './containers/Calibration';
import Inprocessinspection from './containers/Inprocessinspection';
import Incominginspection from './containers/Incominginspection';
import Perodicinspection from './containers/Perodicinspection';
import InprocessSPC from './containers/InprocessSPC';
import Periodicspcinspection from './containers/Periodicspcinspection';
import Calibrationspc from './containers/Calibrationspc';
import Qrcodesearch from './containers/Qrcodesearch';
import Productionnumbers from './containers/Productionnumbers';
import Configuration from './containers/Configuration';
import Sitemap from './containers/Sitemap';
import About from './containers/About';
import Bom from './containers/Bom';
import CMM from './containers/CMM';
//import Goodshipped from './containers/Goodshipped';
//import InventoryLevel from './containers/InventoryLevel';
//import GmmConfigPage from './containers/gmmConfigPage';
import Aboutpage from './components/Aboutpage';


//console.log("GmmAdmin imported:", GmmConfigPage);

Registry.registerComponent(prefixNS('Aboutpage'), Aboutpage)
Registry.registerComponent(prefixNS('CMM'),CMM);
Registry.registerComponent(prefixNS('Bom'),Bom);
Registry.registerComponent(prefixNS('About'), About);
Registry.registerComponent(prefixNS('Sitemap'), Sitemap);
Registry.registerComponent(prefixNS('Configuration'), Configuration);
Registry.registerComponent(prefixNS('Productionnumbers'), Productionnumbers);
Registry.registerComponent(prefixNS('Qrcodesearch'), Qrcodesearch);
Registry.registerComponent(prefixNS('Calibrationspc'), Calibrationspc);
Registry.registerComponent(prefixNS('Periodicspcinspection'), Periodicspcinspection);
Registry.registerComponent(prefixNS('InprocessSPC'), InprocessSPC);
Registry.registerComponent(prefixNS('Perodicinspection'), Perodicinspection);
Registry.registerComponent(prefixNS('Inprocessinspection'), Inprocessinspection);
Registry.registerComponent(prefixNS('Incominginspection'), Incominginspection);
Registry.registerComponent(prefixNS('Calibration'), Calibration);
Registry.registerComponent(prefixNS('Inspection'), Inspection);
Registry.registerComponent(prefixNS('SPC'), SPC);
//Registry.registerComponent(prefixNS('GmmConfigPage'), GmmConfigPage);
Registry.registerComponent(prefixNS('MainComponent'), MainComponent);
//Registry.registerComponent(prefixNS('Goodshipped'), Goodshipped);
//Registry.registerComponent(prefixNS('InventoryLevel'), InventoryLevel)
//Registry.registerReducer(DATA_STORE, DataReducer);
//Registry.registerSaga(setupListSagas);

export default {
    MainComponent,
    SPC,
    Inspection,
    Calibration,
    Inprocessinspection,
    Incominginspection,
    Perodicinspection,
    InprocessSPC,
    Periodicspcinspection,
    Calibrationspc,
    Qrcodesearch,
    Productionnumbers,
    Configuration,
    Sitemap,
    About,
    Bom,
    CMM,
//  Goodshipped,
//  InventoryLevel,
    Aboutpage
//  GmmConfigPage,
};