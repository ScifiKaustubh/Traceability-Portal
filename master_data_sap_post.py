from cs.platform.web import JsonAPI
from cs.platform.web.root import Internal
from cdb import sqlapi
from datetime import datetime
import traceback
import tempfile


def print_log(message, exc=None):
    try:
        log_message = f"\n{datetime.now().strftime('%d.%m.%Y %H:%M:%S')}: {message}"
        if exc:
            log_message += f"\n{traceback.format_exc()}"

        with open(f"{tempfile.gettempdir()}\\master_data_api_log.txt", "a+") as log_file:
            log_file.write(log_message)
    except Exception as e:
        print(f"Error writing log: {e}")

class MasterData(JsonAPI):
    pass

@Internal.mount(app=MasterData, path="kln_master_data")
def _mount_app():
    return MasterData()

class MasterDataCreate:
    def single_object(self, data=None):
        try:
            print_log("Received single object data", None)
            if not data or "DATA" not in data:
                print_log("Invalid single object data format")
                return {"error": "Invalid data format"}

            data = data["DATA"]
            print_log(f"Processing single object: {data}")

            r_new = sqlapi.Record(
                "kln_master_data",
                die_number=data.get("die_number"), customer_name=data.get("customer_name"),
                part_name=data.get("part_name"), rm_grade=data.get("rm_grade"), rm_section=data.get("rm_section"),
                net_wt=data.get("net_wt"), cut_wt=data.get("cut_wt"), gross_wt=data.get("gross_wt"),
                cycle_time=data.get("cycle_time"), flash_slug_wt=data.get("flash_slug_wt"),
                burr_wt=data.get("burr_wt"), endpc_wt=data.get("endpc_wt"), cut_length=data.get("cut_length"),
                ht_process=data.get("ht_process"), forge_price=data.get("forge_price"),
                forge_scrap_price=data.get("forge_scrap_price"), forge_press=data.get("forge_press"),
                country=data.get("country"), rm_rate_kg=data.get("rm_rate_kg"), currency=data.get("currency"),
                out_net_wt=data.get("out_net_wt"), ht_cycle=data.get("ht_cycle"), plant_code=data.get("plant_code"),
                r_code=data.get("r_code"), last_updated=datetime.now().strftime("%d.%m.%Y %H:%M:%S")
            )
            r_new.insert()
            print_log(f"Inserted single object with die_number: {data.get('die_number')}")
            return {"status": "success"}
        except Exception as e:
            print_log("Error while inserting single object", e)
            return {"error": "Internal server error"}

    def multiple_objects(self, objects):
        try:
            print_log("Received multiple objects")
            if not objects or "DATA" not in objects or not isinstance(objects["DATA"], list):
                print_log("Invalid multiple objects data format")
                return {"error": "Invalid data format"}, 400

            for obj in objects["DATA"]:
                if not obj:
                    continue
                print_log(f"Inserting object: {obj}")
                try:
                    r_new = sqlapi.Record(
                        "kln_master_data",
                        die_number=obj.get("die_number"), customer_name=obj.get("customer_name"),
                        part_name=obj.get("part_name"), rm_grade=obj.get("rm_grade"), rm_section=obj.get("rm_section"),
                        net_wt=obj.get("net_wt"), cut_wt=obj.get("cut_wt"), gross_wt=obj.get("gross_wt"),
                        cycle_time=obj.get("cycle_time"), flash_slug_wt=obj.get("flash_slug_wt"),
                        burr_wt=obj.get("burr_wt"), endpc_wt=obj.get("endpc_wt"), cut_length=obj.get("cut_length"),
                        ht_process=obj.get("ht_process"), forge_price=obj.get("forge_price"),
                        forge_scrap_price=obj.get("forge_scrap_price"), forge_press=obj.get("forge_press"),
                        country=obj.get("country"), rm_rate_kg=obj.get("rm_rate_kg"), currency=obj.get("currency"),
                        out_net_wt=obj.get("out_net_wt"), ht_cycle=obj.get("ht_cycle"), plant_code=obj.get("plant_code"),
                        r_code=obj.get("r_code"), last_updated=datetime.now().strftime("%d.%m.%Y %H:%M:%S")
                    )
                    r_new.insert()
                    print_log(f"Successfully inserted object with die_number: {obj.get('die_number')}")
                except Exception as e:
                    print_log(f"Error inserting object with die_number: {obj.get('die_number')}", e)

            return {"status": "success"}
        except Exception as e:
            print_log("Error while processing multiple objects", e)
            return {"error": "Internal server error"}, 500

    def get_order_data(self):
        print_log("Fetching dummy order data")
        orders = [
            {"order_id": "12345", "customer": "John Doe", "amount": 250},
            {"order_id": "67890", "customer": "Jane Doe", "amount": 150}
        ]
        return {"data": orders}

@MasterData.path(model=MasterDataCreate, path="")
def _path():
    return MasterDataCreate()

@MasterData.json(model=MasterDataCreate, request_method="POST")
def _json(model, request):
    try:
        incoming_data = request.json
        print_log(f"POST request received with data: {incoming_data}")
        if isinstance(incoming_data.get("DATA"), list):
            return model.multiple_objects(incoming_data)
        return model.single_object(data=incoming_data)
    except Exception as e:
        print_log("Error in POST request handler", e)
        return {"error": "Bad request"}, 400

@MasterData.json(model=MasterDataCreate, request_method="GET")
def _get_json(model, request):
    print_log("GET request received")
    return model.get_order_data()


# from cs.platform.web import JsonAPI
# from cs.platform.web.root import Internal
# from cdb import sqlapi
# from datetime import datetime
# import traceback
# import tempfile
#
# def print_log(message, exc=None):
#     try:
#         log_message = f"\n{datetime.now().strftime('%d.%m.%Y %H:%M:%S')}: {message}"
#         if exc:
#             log_message += f"\n{traceback.format_exc()}"
#
#         with open(f"{tempfile.gettempdir()}\\master_data_api_log.txt", "a+") as log_file:
#             log_file.write(log_message)
#     except Exception as e:
#         print(f"Error writing log: {e}")
#
# class MasterData(JsonAPI):
#     pass
#
#
# @Internal.mount(app=MasterData, path="kln_master_data")
# def _mount_app():
#     return MasterData()
#
#
# class MasterDataCreate:
#     def single_object(self, data=None):
#         if not data or "DATA" not in data:
#             return {"error": "Invalid data format"}
#
#         data = data["DATA"]
#
#         die_number = data.get("die_number")
#         customer_name = data.get("customer_name")
#         part_name = data.get("part_name")
#         rm_grade = data.get("rm_grade")
#         rm_section = data.get("rm_section")
#         net_wt = data.get("net_wt")
#         cut_wt = data.get("cut_wt")
#         gross_wt = data.get("gross_wt")
#         cycle_time = data.get("cycle_time")
#         flash_slug_wt = data.get("flash_slug_wt")
#         burr_wt = data.get("burr_wt")
#         endpc_wt = data.get("endpc_wt")
#         cut_length = data.get("cut_length")
#         ht_process = data.get("ht_process")
#         forge_price = data.get("forge_price")
#         forge_scrap_price = data.get("forge_scrap_price")
#         country = data.get("country")
#         forge_press = data.get("forge_press")
#         rm_rate_kg = data.get("rm_rate_kg")
#         currency = data.get("currency")
#         out_net_wt = data.get("out_net_wt")
#         ht_cycle = data.get("ht_cycle")
#         r_code = data.get("r_code")
#         plant_code = data.get("plant_code")
#
#         last_updated = datetime.now().strftime("%d.%m.%Y %H:%M:%S")
#
#         r_new = sqlapi.Record(
#             "kln_master_data", die_number=die_number, customer_name=customer_name, part_name=part_name,
#             rm_grade=rm_grade, rm_section=rm_section, net_wt=net_wt, cut_wt=cut_wt, gross_wt=gross_wt,
#             cycle_time=cycle_time, flash_slug_wt=flash_slug_wt, burr_wt=burr_wt, endpc_wt=endpc_wt,
#             cut_length=cut_length, ht_process=ht_process, forge_price=forge_price, forge_scrap_price=forge_scrap_price,
#             forge_press=forge_press, country=country, rm_rate_kg=rm_rate_kg, currency=currency,
#             out_net_wt=out_net_wt, ht_cycle=ht_cycle, plant_code=plant_code, r_code=r_code, last_updated=last_updated)
#         r_new.insert()
#
#     def multiple_objects(self, objects):
#         if not objects or "DATA" not in objects or not isinstance(objects["DATA"], list):
#             return {"error": "Invalid data format"}, 400
#
#         for obj in objects["DATA"]:
#             if not obj:
#                 continue
#
#             die_number = obj.get("die_number")
#             customer_name = obj.get("customer_name")
#             part_name = obj.get("part_name")
#             rm_grade = obj.get("rm_grade")
#             rm_section = obj.get("rm_section")
#             net_wt = obj.get("net_wt")
#             cut_wt = obj.get("cut_wt")
#             gross_wt = obj.get("gross_wt")
#             cycle_time = obj.get("cycle_time")
#             flash_slug_wt = obj.get("flash_slug_wt")
#             burr_wt = obj.get("burr_wt")
#             endpc_wt = obj.get("endpc_wt")
#             cut_length = obj.get("cut_length")
#             ht_process = obj.get("ht_process")
#             forge_price = obj.get("forge_price")
#             forge_scrap_price = obj.get("forge_scrap_price")
#             country = obj.get("country")
#             forge_press = obj.get("forge_press")
#             rm_rate_kg = obj.get("rm_rate_kg")
#             currency = obj.get("currency")
#             out_net_wt = obj.get("out_net_wt")
#             ht_cycle = obj.get("ht_cycle")
#             r_code = obj.get("r_code")
#             plant_code = obj.get("plant_code")
#
#             last_updated = datetime.now().strftime("%d.%m.%Y %H:%M:%S")
#
#             r_new = sqlapi.Record(
#                 "kln_master_data", die_number=die_number, customer_name=customer_name, part_name=part_name,
#                 rm_grade=rm_grade, rm_section=rm_section, net_wt=net_wt, cut_wt=cut_wt, gross_wt=gross_wt,
#                 cycle_time=cycle_time, flash_slug_wt=flash_slug_wt, burr_wt=burr_wt, endpc_wt=endpc_wt,
#                 cut_length=cut_length, ht_process=ht_process, forge_price=forge_price,
#                 forge_scrap_price=forge_scrap_price, forge_press=forge_press, country=country, rm_rate_kg=rm_rate_kg,
#                 currency=currency, out_net_wt=out_net_wt, ht_cycle=ht_cycle, plant_code=plant_code, r_code=r_code,
#                 last_updated=last_updated)
#             r_new.insert()
#
#     # For GET Method
#     def get_order_data(self):
#         orders = [
#             {"order_id": "12345", "customer": "John Doe", "amount": 250},
#             {"order_id": "67890", "customer": "Jane Doe", "amount": 150}
#         ]
#         return {"data": orders}
#
#
# @MasterData.path(model=MasterDataCreate, path="")
# def _path():
#     return MasterDataCreate()
#
#
# @MasterData.json(model=MasterDataCreate, request_method="POST")
# def _json(model, request):
#     incoming_data = request.json
#
#     if isinstance(incoming_data["DATA"], list):
#         return model.multiple_objects(incoming_data)
#
#     return model.single_object(data=incoming_data)
#
#
# # For GET Method
# @MasterData.json(model=MasterDataCreate, request_method="GET")
# def _get_json(model, request):
#     return model.get_order_data()
