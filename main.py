
# # -*- mode: python; coding: utf-8 -*-
# #
# # Copyright (C) 1990 - 2016 CONTACT Software GmbH
# # All rights reserved.
# # http://www.contact.de/

# __docformat__ = "restructuredtext en"
# __revision__ = "$Id: main.py 142800 2016-06-17 12:53:51Z js $"

import os
import sys
import json
import traceback
from cdb import rte
from cdb import sig
from cdb import sqlapi
from cdb import util

from cs.platform.web import static
from cs.platform.web.root import Root

from cs.web.components.base.main import BaseApp
from cs.web.components.base.main import BaseModel

# Add the current directory to Python path to ensure portal_gmm_api can be imported
current_dir = os.path.dirname(os.path.abspath(__file__))
if current_dir not in sys.path:
    sys.path.insert(0, current_dir)
    print(f"Added {current_dir} to Python path")

# Import the GMM API endpoints from portal_gmm_api.py
try:
    import portal_gmm_api
    print("Successfully imported portal_gmm_api")
    print(f"portal_gmm_api location: {portal_gmm_api.__file__}")
except ImportError as e:
    print(f"Error importing portal_gmm_api: {e}")
    # Try to list files in current directory for debugging
    print(f"Files in {current_dir}:")
    try:
        for file in os.listdir(current_dir):
            if file.endswith('.py'):
                print(f"  - {file}")
    except:
        pass


class Traceability_portalApp(BaseApp):
    pass


@Root.mount(app=Traceability_portalApp, path="/kalyani.iot/portal")
def _mount_app():
    return Traceability_portalApp()


@Traceability_portalApp.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "Traceability_portal"


@Traceability_portalApp.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot-traceability_portal", "0.0.1")
    return "kalyani-iot-traceability_portal-MainComponent"


##  Inspection Routing ##
class Inspection(BaseApp):
    pass


# Route for Inspection
@Root.mount(app=Inspection, path="/kalyani.iot/inspection")
def _mount_app():
    return Inspection()


# Inspection
@Inspection.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "Inspection"


# Inspection
@Inspection.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot-traceability_portal", "0.0.1")
    return "kalyani-iot-traceability_portal-Inspection"


# Inspection
@Inspection.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


##  SPC Routing ##
class SPC(BaseApp):
    pass


# Route for SPC
@Root.mount(app=SPC, path="/kalyani.iot/spc")
def _mount_app():
    return SPC()


# SPC
@SPC.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "Data View2"


# SPC
@SPC.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot-traceability_portal", "0.0.1")
    return "kalyani-iot-traceability_portal-SPC"


# SPC
@SPC.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


class Bom(BaseApp):
    pass


# Route for BOM
@Root.mount(app=Bom, path="/kalyani.iot/bom")
def _mount_app():
    return Bom()


# Bom
@Bom.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "Bom"


# Bom
@Bom.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot-traceability_portal", "0.0.1")
    return "kalyani-iot-traceability_portal-Bom"


# Bom
@Bom.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


##  Goodshipped ##
class Goodshipped(BaseApp):
    pass


# Route for Goodshipped
@Root.mount(app=Goodshipped, path="/kalyani.iot/goodshipped")
def _mount_app():
    return Goodshipped()


# Goodshipped
@Goodshipped.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "Goodshipped"


# Goodshipped
@Goodshipped.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot-traceability_portal", "0.0.1")
    return "kalyani-iot-traceability_portal-Goodshipped"


# Goodshipped
@Goodshipped.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


class Cmm(BaseApp):
    pass


# Route for Cmm
@Root.mount(app=Cmm, path="/kalyani.iot/cmm")
def _mount_app():
    return Cmm()


# Cmm
@Cmm.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "Cmm"


# Cmm
@Cmm.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot-traceability_portal", "0.0.1")
    return "kalyani-iot-traceability_portal-Cmm"


# Cmm
@Cmm.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


##  Calibration Routing ##
class Calibration(BaseApp):
    pass


# Route for Calibration
@Root.mount(app=Calibration, path="/kalyani.iot/calibration")
def _mount_app():
    return Calibration()


# Calibration
@Calibration.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "Calibration"


# Calibration
@Calibration.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot-traceability_portal", "0.0.1")
    return "kalyani-iot-traceability_portal-Calibration"


# Calibration
@Calibration.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


##    Inventory Level ##
class InventoryLevel(BaseApp):
    pass


# Route for Inventory Level
@Root.mount(app=InventoryLevel, path="/kalyani.iot/inventorylevel")
def _mount_app():
    return InventoryLevel()


# Inventory Level
@InventoryLevel.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "InventoryLevel"


# Inventory Level
@InventoryLevel.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot-traceability_portal", "0.0.1")
    return "kalyani-iot-traceability_portal-InventoryLevel"


# Inventory Level
@InventoryLevel.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


# InProcessInspection
class Inprocessinspection(BaseApp):
    pass


# Route for InProcessInspection
@Root.mount(app=Inprocessinspection, path="/kalyani.iot/inprocessinspection")
def _mount_app():
    return Inprocessinspection()


# InProcessInspection
@Inprocessinspection.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "Inprocessinspection"


# InProcessInspection
@Inprocessinspection.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot-traceability_portal", "0.0.1")
    return "kalyani-iot-traceability_portal-Inprocessinspection"


# InProcessInspection
@Inprocessinspection.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


class Gmmadmin(BaseApp):
    pass


# Route for Gmmadmin
@Root.mount(app=Gmmadmin, path="/kalyani.iot/gmmadmin")
def _mount_app():
    return Gmmadmin()


# Gmmadmin
@Gmmadmin.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "Gmmadmin"


# Gmmadmin
@Gmmadmin.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot-traceability_portal", "0.0.1")
    return "kalyani-iot-traceability_portal-GmmConfigPage"


# Gmmadmin
@Gmmadmin.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


# Incominginspection
class Incominginspection(BaseApp):
    pass


# Route for Incominginspection
@Root.mount(app=Incominginspection, path="/kalyani.iot/incominginspection")
def _mount_app():
    return Incominginspection()


# Incominginspection
@Incominginspection.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "Incominginspection"


# Incominginspection
@Incominginspection.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot-traceability_portal", "0.0.1")
    return "kalyani-iot-traceability_portal-Incominginspection"


# Incominginspection
@Incominginspection.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


# Perodicinspection
class Perodicinspection(BaseApp):
    pass


# Route for Perodicinspection
@Root.mount(app=Perodicinspection, path="/kalyani.iot/perodicinspection")
def _mount_app():
    return Perodicinspection()


# Perodicinspection
@Perodicinspection.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "Perodicinspection"


# Perodicinspection
@Perodicinspection.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot-traceability_portal", "0.0.1")
    return "kalyani-iot-traceability_portal-Perodicinspection"


# Perodicinspection
@Perodicinspection.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


# ============================================
# Qrcodesearch Data Endpoint
# ============================================
class Qrcodesearch(BaseApp):
    pass


# Route for Qrcodesearch
@Root.mount(app=Qrcodesearch, path="/kalyani.iot/qrcodesearch")
def _mount_app():
    return Qrcodesearch()


# Helper function to convert RecordSet to list of dictionaries
def recordset_to_dict(recordset):
    """Convert a RecordSet to a list of dictionaries"""
    result = []
    try:
        for record in recordset:
            row = {}
            for col in record.columns:
                try:
                    value = getattr(record, col, None)
                    if hasattr(value, 'isoformat'):
                        value = value.isoformat()
                    elif isinstance(value, (bytes, bytearray)):
                        value = value.decode('utf-8', errors='ignore')
                    elif value is None:
                        value = None
                    else:
                        try:
                            value = str(value)
                        except:
                            value = None
                    row[col] = value
                except Exception as e:
                    print(f"Error processing column {col}: {e}")
                    row[col] = None
            result.append(row)
    except Exception as e:
        print(f"Error in recordset_to_dict: {e}")
    return result


# Qrcodesearch
@Qrcodesearch.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "Qrcodesearch"


# Qrcodesearch
@Qrcodesearch.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot-traceability_portal", "0.0.1")
    return "kalyani-iot-traceability_portal-Qrcodesearch"


# Qrcodesearch
@Qrcodesearch.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


@Qrcodesearch.view(model=BaseModel, name="lines")
def get_lines(self, request):
    lines = [
        {"label": "IM Line", "value": "kln_im_pm_box_master", "icon": "im"},
        {"label": "PM Line", "value": "kln_pm_box_master", "icon": "pm"},
        {"label": "Intermediate Line", "value": "kln_intermediate_box_master", "icon": "intermediate"},
        {"label": "Input Pinion", "value": "kln_input_pinion_box_master", "icon": "pinion"},
        {"label": "W68 Intermediate", "value": "kln_w68_inter_input_box_master", "icon": "w68_inter"},
        {"label": "W68 Input Pinion", "value": "kln_w68_inputpinion_box_master", "icon": "w68_input"}
    ]
    return json.dumps({"lines": lines})


@Qrcodesearch.view(model=BaseModel, name="data", request_method="GET", internal=False)
def get_data(self, request):
    """Handle GET requests to /kalyani.iot/qrcodesearch/data"""
    try:
        table = request.GET.get('table', '')
        filter_param = request.GET.get('filter', '')

        if not table:
            return json.dumps({"error": "Table name is required"}), 400

        if filter_param:
            if filter_param.startswith('?$filter='):
                filter_param = filter_param[9:]
            if '&$orderby=' in filter_param:
                filter_param = filter_param.split('&$orderby=')[0]
            sql = f"SELECT * FROM {table} WHERE {filter_param}"
        else:
            sql = f"SELECT * FROM {table}"

        records = sqlapi.RecordSet2(sql=sql)
        objects = recordset_to_dict(records)
        return json.dumps({"objects": objects})

    except Exception as e:
        traceback.print_exc()
        return json.dumps({"error": str(e)}), 500


# ============================================
# Other Apps (keep as is)
# ============================================
# InprocessSPC
class InprocessSPC(BaseApp):
    pass


# Route for InprocessSPC
@Root.mount(app=InprocessSPC, path="/kalyani.iot/inprocessspc")
def _mount_app():
    return InprocessSPC()


# InprocessSPC
@InprocessSPC.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "InprocessSPC"


# InprocessSPC
@InprocessSPC.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot-traceability_portal", "0.0.1")
    return "kalyani-iot-traceability_portal-InprocessSPC"


# InprocessSPC
@InprocessSPC.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


# IncominginspectionSPC
class IncominginspectionSPC(BaseApp):
    pass


# Route for IncominginspectionSPC
@Root.mount(app=IncominginspectionSPC, path="/kalyani.iot/incominginspectionspc")
def _mount_app():
    return IncominginspectionSPC()


# IncominginspectionSPC
@IncominginspectionSPC.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "IncominginspectionSPC"


# IncominginspectionSPC
@IncominginspectionSPC.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot-traceability_portal", "0.0.1")
    return "kalyani-iot-traceability_portal-IncominginspectionSPC"


# IncominginspectionSPC
@IncominginspectionSPC.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


# Calibrationspc
class Calibrationspc(BaseApp):
    pass


# Route for Calibrationspc
@Root.mount(app=Calibrationspc, path="/kalyani.iot/Calibrationspc")
def _mount_app():
    return Calibrationspc()


# Calibrationspc
@Calibrationspc.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "Calibrationspc"


# Calibrationspc
@Calibrationspc.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot-traceability_portal", "0.0.1")
    return "kalyani-iot-traceability_portal-Calibrationspc"


# Calibrationspc
@Calibrationspc.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


# Productionnumbers
class Productionnumbers(BaseApp):
    pass


# Route for Productionnumbers
@Root.mount(app=Productionnumbers, path="/kalyani.iot/Productionnumbers")
def _mount_app():
    return Productionnumbers()


# Productionnumbers
@Productionnumbers.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "Productionnumbers"


# Productionnumbers
@Productionnumbers.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot-traceability_portal", "0.0.1")
    return "kalyani-iot-traceability_portal-Productionnumbers"


# Productionnumbers
@Productionnumbers.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


# Configuration
class Configuration(BaseApp):
    pass


# Route for Configuration
@Root.mount(app=Configuration, path="/kalyani.iot/Configuration")
def _mount_app():
    return Configuration()


# Configuration
@Configuration.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "Configuration"


# Configuration
@Configuration.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot-traceability_portal", "0.0.1")
    return "kalyani-iot-traceability_portal-Configuration"


# Configuration
@Configuration.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


# Sitemap
class Sitemap(BaseApp):
    pass


# Route for Sitemap
@Root.mount(app=Sitemap, path="/kalyani.iot/Sitemap")
def _mount_app():
    return Sitemap()


# Sitemap
@Sitemap.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "Sitemap"


# Sitemap
@Sitemap.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot-traceability_portal", "0.0.1")
    return "kalyani-iot-traceability_portal-Sitemap"


# Sitemap
@Sitemap.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


# About
class About(BaseApp):
    pass


# Route for About
@Root.mount(app=About, path="/kalyani.iot/About")
def _mount_app():
    return About()


# About
@About.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "About"


# About
@About.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot-traceability_portal", "0.0.1")
    return "kalyani-iot-traceability_portal-About"


# About
@About.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


@Traceability_portalApp.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


@sig.connect(rte.APPLICATIONS_LOADED_HOOK)
def _register_libraries():
    lib = static.Library("kalyani-iot-traceability_portal", "0.0.1",
                         os.path.join(os.path.dirname(__file__), 'js', 'build'))
    lib.add_file("kalyani-iot-traceability_portal.js")
    lib.add_file("kalyani-iot-traceability_portal.js.map")
    static.Registry().add(lib)
