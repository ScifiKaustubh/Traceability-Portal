# -*- mode: python; coding: utf-8 -*-
#
# Copyright (C) 1990 - 2016 CONTACT Software GmbH
# All rights reserved.
# http://www.contact.de/

__docformat__ = "restructuredtext en"
__revision__ = "$Id: main.py 142800 2016-06-17 12:53:51Z js $"

import os
from cdb import rte
from cdb import sig

from cs.platform.web import static
from cs.platform.web.root import Root

from cs.web.components.base.main import BaseApp
from cs.web.components.base.main import BaseModel
import json
import csv
from pathlib import Path

class WebApp(BaseApp):
    pass


@Root.mount(app=WebApp, path="/kalyani.iot/kal-data-view")
def _mount_app():
    return WebApp()


@WebApp.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "Data View"


@WebApp.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot", "0.0.1")
    return "kalyani-iot-MainComponent"


@WebApp.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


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
    request.app.include("kalyani-iot", "0.0.1")
    return "kalyani-iot-Inspection"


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
    request.app.include("kalyani-iot", "0.0.1")
    return "kalyani-iot-SPC"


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
    request.app.include("kalyani-iot", "0.0.1")
    return "kalyani-iot-Bom"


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
    request.app.include("kalyani-iot", "0.0.1")
    return "kalyani-iot-Goodshipped"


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
    request.app.include("kalyani-iot", "0.0.1")
    return "kalyani-iot-Cmm"


# Inspection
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
    request.app.include("kalyani-iot", "0.0.1")
    return "kalyani-iot-Calibration"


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
    request.app.include("kalyani-iot", "0.0.1")
    return "kalyani-iot-InventoryLevel"


# Inventory Level
@InventoryLevel.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path

#InProcessInspection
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
    request.app.include("kalyani-iot", "0.0.1")
    return "kalyani-iot-Inprocessinspection"


# InProcessInspection
@Inprocessinspection.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path




class Gmmadmin(BaseApp):
    pass


# Route for InProcessInspection
@Root.mount(app=Gmmadmin, path="/kalyani.iot/gmmadmin")
def _mount_app():
    return Gmmadmin()


# InProcessInspection
@Gmmadmin.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "Gmmadmin"


# InProcessInspection
@Gmmadmin.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot", "0.0.1")
    return "kalyani-iot-GmmConfigPage"


# InProcessInspection
@Gmmadmin.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


#Incominginspection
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
    request.app.include("kalyani-iot", "0.0.1")
    return "kalyani-iot-Incominginspection"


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
    request.app.include("kalyani-iot", "0.0.1")
    return "kalyani-iot-Perodicinspection"


# Perodicinspection
@Perodicinspection.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path



# @Perodicinspection.view(model=BaseModel, name="get_csv_data", internal=True)
# def get_csv_data(self, request):
#     csv_file_path = Path("C:\Users\ektf04864\OneDrive - Bharat Forge LImited\Desktop\KLB 1,2 &3 CSV files of different revisions\KLB01\Assembly\E_1921821_00_ D_INTM_110T_P.csv")

    
#     # Read the CSV file
#     with open(csv_file_path, mode='r', newline='', encoding='utf-8') as file:
#         csv_reader = csv.DictReader(file)
#         data = list(csv_reader)  # Convert CSV rows into a list of dictionaries

#     return json.dumps(data)

# Qrcodesearch
class Qrcodesearch(BaseApp):
    pass


# Route for Qrcodesearch
@Root.mount(app=Qrcodesearch, path="/kalyani.iot/qrcodesearch")
def _mount_app():
    return Qrcodesearch()


# Qrcodesearch
@Qrcodesearch.view(model=BaseModel, name="document_title", internal=True)
def default_document_title(self, request):
    return "Qrcodesearch"


# Qrcodesearch
@Qrcodesearch.view(model=BaseModel, name="app_component", internal=True)
def _setup(self, request):
    request.app.include("kalyani-iot", "0.0.1")
    return "kalyani-iot-Qrcodesearch"


# Qrcodesearch
@Qrcodesearch.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path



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
    request.app.include("kalyani-iot", "0.0.1")
    return "kalyani-iot-InprocessSPC"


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
    request.app.include("kalyani-iot", "0.0.1")
    return "kalyani-iot-IncominginspectionSPC"


# IncominginspectionSPC
@IncominginspectionSPC.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path



# # Periodcspcinspection
# class Periodicspcinspection(BaseApp):
#     pass


# # Route for Periodcspcinspection
# @Root.mount(app=Periodicspcinspection, path="/kalyani.iot/periodicspcinspection")
# def _mount_app():
#     return Periodicspcinspection()


# # Periodcspcinspection
# @Periodicspcinspection.view(model=BaseModel, name="document_title", internal=True)
# def default_document_title(self, request):
#     return "Periodicspcinspection"


# # Periodcspcinspection
# @Periodicspcinspection.view(model=BaseModel, name="app_component", internal=True)
# def _setup(self, request):
#     request.app.include("kalyani-iot", "0.0.1")
#     return "kalyani-iot-Periodicspcinspection"


# # Periodcspcinspection
# @Periodicspcinspection.view(model=BaseModel, name="base_path", internal=True)
# def get_base_path(self, request):
#     return request.path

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
    request.app.include("kalyani-iot", "0.0.1")
    return "kalyani-iot-Calibrationspc"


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
    request.app.include("kalyani-iot", "0.0.1")
    return "kalyani-iot-Productionnumbers"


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
    request.app.include("kalyani-iot", "0.0.1")
    return "kalyani-iot-Configuration"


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
    request.app.include("kalyani-iot", "0.0.1")
    return "kalyani-iot-Sitemap"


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
    request.app.include("kalyani-iot", "0.0.1")
    return "kalyani-iot-About"


# About
@About.view(model=BaseModel, name="base_path", internal=True)
def get_base_path(self, request):
    return request.path


@sig.connect(rte.APPLICATIONS_LOADED_HOOK)
def _register_libraries():
    lib = static.Library("kalyani-iot", "0.0.1",
                         os.path.join(os.path.dirname(__file__), 'js', 'build'))
    lib.add_file("kalyani-iot.js")
    lib.add_file("kalyani-iot.js.map")
    static.Registry().add(lib)


