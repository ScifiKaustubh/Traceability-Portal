

















# -*- mode: python; coding: utf-8 -*-

import os
from cdb import rte
from cdb import sig
from cs.platform.web import static
from cs.platform.web.root import Root
from cs.web.components.base.main import BaseApp, BaseModel


# ================= COMMON VIEW =================
# def setup_views(app_class, title, component):
#     @app_class.view(model=BaseModel, name="document_title", internal=True)
#     def document_title(self, request):
#         return title
#
#     @app_class.view(model=BaseModel, name="app_component", internal=True)
#     def setup(self, request):
#         request.app.include("kalyani-iot", "0.0.1")
#         return component
#
#     @app_class.view(model=BaseModel, name="base_path", internal=True)
#     def base_path(self, request):
#         return request.path


# ================= APPS =================

# class WebApp(BaseApp): pass
# @Root.mount(app=WebApp, path="/kalyani.iot/portal")
# def mount_portal(): return WebApp()
# setup_views(WebApp, "Data View", "kalyani-iot-MainComponent")


# class Inspection(BaseApp): pass
# @Root.mount(app=Inspection, path="/kalyani.iot/inspection")
# def mount_inspection(): return Inspection()
# setup_views(Inspection, "Inspection", "kalyani-iot-Inspection")


# class SPC(BaseApp): pass
# @Root.mount(app=SPC, path="/kalyani.iot/spc")
# def mount_spc(): return SPC()
# setup_views(SPC, "Data View2", "kalyani-iot-SPC")


# class Bom(BaseApp): pass
# @Root.mount(app=Bom, path="/kalyani.iot/bom")
# def mount_bom(): return Bom()
# setup_views(Bom, "Bom", "kalyani-iot-Bom")


# class Goodshipped(BaseApp): pass
# @Root.mount(app=Goodshipped, path="/kalyani.iot/goodshipped")
# def mount_goodshipped(): return Goodshipped()
# setup_views(Goodshipped, "Goodshipped", "kalyani-iot-Goodshipped")


# class Cmm(BaseApp): pass
# @Root.mount(app=Cmm, path="/kalyani.iot/cmm")
# def mount_cmm(): return Cmm()
# setup_views(Cmm, "Cmm", "kalyani-iot-Cmm")


# class Calibration(BaseApp): pass
# @Root.mount(app=Calibration, path="/kalyani.iot/calibration")
# def mount_calibration(): return Calibration()
# setup_views(Calibration, "Calibration", "kalyani-iot-Calibration")


# class InventoryLevel(BaseApp): pass
# @Root.mount(app=InventoryLevel, path="/kalyani.iot/inventorylevel")
# def mount_inventory(): return InventoryLevel()
# setup_views(InventoryLevel, "InventoryLevel", "kalyani-iot-InventoryLevel")


# class Inprocessinspection(BaseApp): pass
# @Root.mount(app=Inprocessinspection, path="/kalyani.iot/inprocessinspection")
# def mount_inprocess(): return Inprocessinspection()
# setup_views(Inprocessinspection, "Inprocessinspection", "kalyani-iot-Inprocessinspection")


# class Gmmadmin(BaseApp): pass
# @Root.mount(app=Gmmadmin, path="/kalyani.iot/gmmadmin")
# def mount_gmmadmin(): return Gmmadmin()
# setup_views(Gmmadmin, "Gmmadmin", "kalyani-iot-GmmConfigPage")


# class Incominginspection(BaseApp): pass
# @Root.mount(app=Incominginspection, path="/kalyani.iot/incominginspection")
# def mount_incoming(): return Incominginspection()
# setup_views(Incominginspection, "Incominginspection", "kalyani-iot-Incominginspection")


# class Perodicinspection(BaseApp): pass
# @Root.mount(app=Perodicinspection, path="/kalyani.iot/perodicinspection")
# def mount_periodic(): return Perodicinspection()
# setup_views(Perodicinspection, "Perodicinspection", "kalyani-iot-Perodicinspection")


# class Qrcodesearch(BaseApp): pass
# @Root.mount(app=Qrcodesearch, path="/kalyani.iot/qrcodesearch")
# def mount_qr(): return Qrcodesearch()
# setup_views(Qrcodesearch, "Qrcodesearch", "kalyani-iot-Qrcodesearch")


# class InprocessSPC(BaseApp): pass
# @Root.mount(app=InprocessSPC, path="/kalyani.iot/inprocessspc")
# def mount_inprocess_spc(): return InprocessSPC()
# setup_views(InprocessSPC, "InprocessSPC", "kalyani-iot-InprocessSPC")


# class IncominginspectionSPC(BaseApp): pass
# @Root.mount(app=IncominginspectionSPC, path="/kalyani.iot/incominginspectionspc")
# def mount_incoming_spc(): return IncominginspectionSPC()
# setup_views(IncominginspectionSPC, "IncominginspectionSPC", "kalyani-iot-IncominginspectionSPC")


# class Calibrationspc(BaseApp): pass
# @Root.mount(app=Calibrationspc, path="/kalyani.iot/Calibrationspc")
# def mount_calib_spc(): return Calibrationspc()
# setup_views(Calibrationspc, "Calibrationspc", "kalyani-iot-Calibrationspc")


# class Productionnumbers(BaseApp): pass
# @Root.mount(app=Productionnumbers, path="/kalyani.iot/Productionnumbers")
# def mount_production(): return Productionnumbers()
# setup_views(Productionnumbers, "Productionnumbers", "kalyani-iot-Productionnumbers")


# class Configuration(BaseApp): pass
# @Root.mount(app=Configuration, path="/kalyani.iot/Configuration")
# def mount_config(): return Configuration()
# setup_views(Configuration, "Configuration", "kalyani-iot-Configuration")


# class Sitemap(BaseApp): pass
# @Root.mount(app=Sitemap, path="/kalyani.iot/Sitemap")
# def mount_sitemap(): return Sitemap()
# setup_views(Sitemap, "Sitemap", "kalyani-iot-Sitemap")


# class About(BaseApp): pass
# @Root.mount(app=About, path="/kalyani.iot/About")
# def mount_about(): return About()
# setup_views(About, "About", "kalyani-iot-About")


# ================= STATIC =================

# @sig.connect(rte.APPLICATIONS_LOADED_HOOK)
# def _register_libraries():
#     lib = static.Library("kalyani-iot", "0.0.1",
#                          os.path.join(os.path.dirname(__file__), 'js', 'build'))
#     lib.add_file("kalyani-iot.js")
#     lib.add_file("kalyani-iot.js.map")
#     static.Registry().add(lib)