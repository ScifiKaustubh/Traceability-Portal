from cs.platform.web import JsonAPI
from cs.platform.web.root import Internal
from cdb import sqlapi
import pandas as pd
import numpy as np


def get_utl_ltl(column, result):
    # Ensure the result has at least two rows
    if len(result) < 2:
        return None, None  # Return default values if rows are missing

    utl = result[0].get(f'{column.replace("val", "utl")}', None)
    ltl = result[1].get(f'{column.replace("val", "ltl")}', None)

    return utl, ltl


class CMMInputPinionOp150(JsonAPI):
    pass


@Internal.mount(app=CMMInputPinionOp150, path="cmm_input_pinion_op_150")
def _mount_app():
    return CMMInputPinionOp150()


class CMMInputPinionOp150Data:

    def cmm_input_pinion_op_150(self, filters=None):
        table_name = "kln_cmm_input_pinion_op_150"

        # Build SQL query based on available filters
        where_clauses = []
        if filters:
            rev_no = filters.get('Rev No')
            start_date = filters.get('Start Date')
            end_date = filters.get('End Date')
            part_id = filters.get('Part ID')

            if rev_no:
                where_clauses.append(f"rev_no = '{rev_no}'")
            if start_date and end_date:
                where_clauses.append(f"date_time BETWEEN '{start_date}' AND '{end_date}'")
            elif start_date:
                where_clauses.append(f"date_time >= '{start_date}'")
            elif end_date:
                where_clauses.append(f"date_time <= '{end_date}'")
            if part_id:
                # Escape single quotes in part_id to prevent SQL injection
                escaped_part_id = part_id.replace("'", "''")
                where_clauses.append(f"part_id = '{escaped_part_id}'")

        where_clause = " AND ".join(where_clauses)
        if where_clause:
            where_clause = f"WHERE {where_clause}"

        # SQL Query
        sql_query = f"""
            SELECT date_time, measurement_plan, order_status, part_id,
                   ltl_11_cartesian_distance, utl_11_cartesian_distance, val_11_cartesian_distance
            FROM {table_name}
            {where_clause}
            ORDER BY date_time DESC
        """

        result = sqlapi.RecordSet2(sql=sql_query)

        if not result:
            return {'error': 'No data found'}
        else:

            dict_list = []
            for values in result:
                dict_list.append({'date_time': values['date_time'],
                                  'part_id': values['part_id'],
                                  'val_11_cartesian_distance': values['val_11_cartesian_distance']})

            # Convert to DataFrame
            df = pd.DataFrame(dict_list)
            df.drop(columns=['date_time', 'part_id'], inplace=True)

            for column in df:
                col_data = df[column].dropna()

                col_min = col_data.min()
                col_max = col_data.max()

                mean = np.mean(col_data)

                # Cp, Cpk calculation
                grouped = col_data.groupby(col_data.index // 5)
                range_data = grouped.apply(np.ptp)
                range_bar = np.mean(range_data)
                std_dev_cpk = range_bar / 2.326

                usl = mean + 3 * std_dev_cpk
                lsl = mean - 3 * std_dev_cpk

                cp = (usl - lsl) / (6 * std_dev_cpk)

                cpu = (usl - mean) / (3 * std_dev_cpk)
                cpl = (mean - lsl) / (3 * std_dev_cpk)

                cpu = np.asscalar(cpu) if isinstance(cpu, np.ndarray) else cpu
                cpl = np.asscalar(cpl) if isinstance(cpl, np.ndarray) else cpl

                cpk = min(cpu, cpl)

                if len(col_data) > 0:
                    within_tolerance = col_data[(col_data >= lsl) & (col_data <= usl)]
                    pist_percentage = (len(within_tolerance) / len(col_data)) * 100
                else:
                    pist_percentage = 0

                utl, ltl = get_utl_ltl(column, result)

                dict_list[0].update({
                    f"{column}_std": np.floor(std_dev_cpk * 1000) / 1000,
                    f"{column}_cp": np.floor(cp * 1000) / 1000,
                    f"{column}_CpK": np.floor(cpk * 1000) / 1000,
                    f"{column}_PIST": np.floor(pist_percentage * 1000) / 1000,
                    f"{column}_max": col_max,
                    f"{column}_min": col_min,
                    f"{column}_utl": utl if utl is not None else "N/A",
                    f"{column}_ltl": ltl if ltl is not None else "N/A"
                })

        return dict_list


@CMMInputPinionOp150.path(model=CMMInputPinionOp150Data, path="")
def _path():
    return CMMInputPinionOp150Data()


@CMMInputPinionOp150.json(model=CMMInputPinionOp150Data)
def _json(model, request):
    filters = {}

    start_date = request.params.get('start_date')
    end_date = request.params.get('end_date')
    rev_no = request.params.get('rev_no')
    part_id = request.params.get('part_id')

    if start_date:
        filters['Start Date'] = start_date
    if end_date:
        filters['End Date'] = end_date
    if rev_no:
        filters['Rev No'] = rev_no
    if part_id:
        filters['Part ID'] = part_id

    return model.cmm_input_pinion_op_150(filters)


class CMMInputPinionOp160(JsonAPI):
    pass


@Internal.mount(app=CMMInputPinionOp160, path="cmm_input_pinion_op_160")
def _mount_app():
    return CMMInputPinionOp160()


class CMMInputPinionOp160Data:
    def cmm_input_pinion_op_160(self, filters=None):
        table_name = "kln_cmm_input_pinion_op_160"

        # Build SQL query based on available filters
        where_clauses = []
        if filters:
            rev_no = filters.get('Rev No')
            start_date = filters.get('Start Date')
            end_date = filters.get('End Date')
            part_id = filters.get('Part ID')

            if rev_no:
                where_clauses.append(f"rev_no = '{rev_no}'")
            if start_date and end_date:
                where_clauses.append(f"date_time BETWEEN '{start_date}' AND '{end_date}'")
            elif start_date:
                where_clauses.append(f"date_time >= '{start_date}'")
            elif end_date:
                where_clauses.append(f"date_time <= '{end_date}'")
            if part_id:
                # Escape single quotes in part_id to prevent SQL injection
                escaped_part_id = part_id.replace("'", "''")
                where_clauses.append(f"part_id = '{escaped_part_id}'")

        where_clause = " AND ".join(where_clauses)
        if where_clause:
            where_clause = f"WHERE {where_clause}"

        # SQL Query
        sql_query = f"""
            SELECT date_time, part_id,
                   ltl_01_runout, utl_01_runout, val_01_runout,
                   ltl_09_bot, utl_09_bot, val_09_top,
                   ltl_09_top, utl_09_top, val_09_bot
            FROM {table_name}
            {where_clause}
            ORDER BY date_time DESC
        """

        result = sqlapi.RecordSet2(sql=sql_query)

        if not result:
            return {'error': 'No data found'}
        else:

            dict_list = []
            for values in result:
                dict_list.append({'date_time': values['date_time'], 'part_id': values['part_id'],
                                  'val_01_runout': values['val_01_runout'],
                                  'val_09_top': values['val_09_top'],
                                  'val_09_bot': values['val_09_bot']})

            # Convert to DataFrame
            df = pd.DataFrame(dict_list)
            df.drop(columns=['date_time', 'part_id'], inplace=True)

            for column in df:
                col_data = df[column].dropna()

                col_min = col_data.min()
                col_max = col_data.max()

                mean = np.mean(col_data)

                # Cp, Cpk calculation
                grouped = col_data.groupby(col_data.index // 5)
                range_data = grouped.apply(np.ptp)
                range_bar = np.mean(range_data)
                std_dev_cpk = range_bar / 2.326

                usl = mean + 3 * std_dev_cpk
                lsl = mean - 3 * std_dev_cpk

                cp = (usl - lsl) / (6 * std_dev_cpk)

                cpu = (usl - mean) / (3 * std_dev_cpk)
                cpl = (mean - lsl) / (3 * std_dev_cpk)

                cpu = np.asscalar(cpu) if isinstance(cpu, np.ndarray) else cpu
                cpl = np.asscalar(cpl) if isinstance(cpl, np.ndarray) else cpl

                cpk = min(cpu, cpl)

                if len(col_data) > 0:
                    within_tolerance = col_data[(col_data >= lsl) & (col_data <= usl)]
                    pist_percentage = (len(within_tolerance) / len(col_data)) * 100
                else:
                    pist_percentage = 0

                utl, ltl = get_utl_ltl(column, result)

                dict_list[0].update({
                    f"{column}_std": np.floor(std_dev_cpk * 1000) / 1000,
                    f"{column}_cp": np.floor(cp * 1000) / 1000,
                    f"{column}_CpK": np.floor(cpk * 1000) / 1000,
                    f"{column}_PIST": np.floor(pist_percentage * 1000) / 1000,
                    f"{column}_max": col_max,
                    f"{column}_min": col_min,
                    f"{column}_utl": utl if utl is not None else "N/A",
                    f"{column}_ltl": ltl if ltl is not None else "N/A"
                })

        return dict_list


@CMMInputPinionOp160.path(model=CMMInputPinionOp160Data, path="")
def _path():
    return CMMInputPinionOp160Data()


@CMMInputPinionOp160.json(model=CMMInputPinionOp160Data)
def _json(model, request):
    filters = {}

    start_date = request.params.get('start_date')
    end_date = request.params.get('end_date')
    rev_no = request.params.get('rev_no')
    part_id = request.params.get('part_id')

    if start_date:
        filters['Start Date'] = start_date
    if end_date:
        filters['End Date'] = end_date
    if rev_no:
        filters['Rev No'] = rev_no
    if part_id:
        filters['Part ID'] = part_id

    return model.cmm_input_pinion_op_160(filters)


class CMMInputPinionOp170(JsonAPI):
    pass


@Internal.mount(app=CMMInputPinionOp170, path="cmm_input_pinion_op_170")
def _mount_app():
    return CMMInputPinionOp170()


class CMMInputPinionOp170Data:
    def cmm_input_pinion_op_170(self, filters=None):
        table_name = "kln_cmm_input_pinion_op_170"

        # Build SQL query based on available filters
        where_clauses = []
        if filters:
            rev_no = filters.get('Rev No')
            start_date = filters.get('Start Date')
            end_date = filters.get('End Date')
            part_id = filters.get('Part ID')

            if rev_no:
                where_clauses.append(f"rev_no = '{rev_no}'")
            if start_date and end_date:
                where_clauses.append(f"date_time BETWEEN '{start_date}' AND '{end_date}'")
            elif start_date:
                where_clauses.append(f"date_time >= '{start_date}'")
            elif end_date:
                where_clauses.append(f"date_time <= '{end_date}'")
            if part_id:
                # Escape single quotes in part_id to prevent SQL injection
                escaped_part_id = part_id.replace("'", "''")
                where_clauses.append(f"part_id = '{escaped_part_id}'")

        where_clause = " AND ".join(where_clauses)
        if where_clause:
            where_clause = f"WHERE {where_clause}"

        # SQL Query
        sql_query = f"""
            SELECT date_time, part_id,
                           ltl_07_bot, utl_07_bot, val_07_bot,
                           ltl_07_top, utl_07_top, val_07_top
            FROM {table_name}
            {where_clause}
            ORDER BY date_time DESC
        """
        print(sql_query)
        result = sqlapi.RecordSet2(sql=sql_query)

        if not result:
            return {'error': 'No data found'}
        else:

            dict_list = []
            for values in result:
                dict_list.append({'date_time': values['date_time'], 'part_id': values['part_id'],
                                  'val_07_top': values['val_07_top'],
                                  'val_07_bot': values['val_07_bot']})

            # Convert to DataFrame
            df = pd.DataFrame(dict_list)
            df.drop(columns=['date_time', 'part_id'], inplace=True)

            for column in df:
                col_data = df[column].dropna()

                col_min = col_data.min()
                col_max = col_data.max()

                mean = np.mean(col_data)

                # Cp, Cpk calculation
                grouped = col_data.groupby(col_data.index // 5)
                range_data = grouped.apply(np.ptp)
                range_bar = np.mean(range_data)
                std_dev_cpk = range_bar / 2.326

                usl = mean + 3 * std_dev_cpk
                lsl = mean - 3 * std_dev_cpk

                cp = (usl - lsl) / (6 * std_dev_cpk)

                cpu = (usl - mean) / (3 * std_dev_cpk)
                cpl = (mean - lsl) / (3 * std_dev_cpk)

                cpu = np.asscalar(cpu) if isinstance(cpu, np.ndarray) else cpu
                cpl = np.asscalar(cpl) if isinstance(cpl, np.ndarray) else cpl

                cpk = min(cpu, cpl)

                if len(col_data) > 0:
                    within_tolerance = col_data[(col_data >= lsl) & (col_data <= usl)]
                    pist_percentage = (len(within_tolerance) / len(col_data)) * 100
                else:
                    pist_percentage = 0

                utl, ltl = get_utl_ltl(column, result)

                dict_list[0].update({
                    f"{column}_std": np.floor(std_dev_cpk * 1000) / 1000,
                    f"{column}_cp": np.floor(cp * 1000) / 1000,
                    f"{column}_CpK": np.floor(cpk * 1000) / 1000,
                    f"{column}_PIST": np.floor(pist_percentage * 1000) / 1000,
                    f"{column}_max": col_max,
                    f"{column}_min": col_min,
                    f"{column}_utl": utl if utl is not None else "N/A",
                    f"{column}_ltl": ltl if ltl is not None else "N/A"
                })

        return dict_list


@CMMInputPinionOp170.path(model=CMMInputPinionOp170Data, path="")
def _path():
    return CMMInputPinionOp170Data()


@CMMInputPinionOp170.json(model=CMMInputPinionOp170Data)
def _json(model, request):
    filters = {}

    start_date = request.params.get('start_date')
    end_date = request.params.get('end_date')
    rev_no = request.params.get('rev_no')
    part_id = request.params.get('part_id')

    if start_date:
        filters['Start Date'] = start_date
    if end_date:
        filters['End Date'] = end_date
    if rev_no:
        filters['Rev No'] = rev_no
    if part_id:
        filters['Part ID'] = part_id

    return model.cmm_input_pinion_op_170(filters)


class CMMInputPinionOp180(JsonAPI):
    pass


@Internal.mount(app=CMMInputPinionOp180, path="cmm_input_pinion_op_180")
def _mount_app():
    return CMMInputPinionOp180()


class CMMInputPinionOp180Data:
    def cmm_input_pinion_op_180(self, filters=None):
        table_name = "kln_cmm_input_pinion_op_180"

        # Build SQL query based on available filters
        where_clauses = []
        if filters:
            rev_no = filters.get('Rev No')
            start_date = filters.get('Start Date')
            end_date = filters.get('End Date')
            part_id = filters.get('Part ID')

            if rev_no:
                where_clauses.append(f"rev_no = '{rev_no}'")
            if start_date and end_date:
                where_clauses.append(f"date_time BETWEEN '{start_date}' AND '{end_date}'")
            elif start_date:
                where_clauses.append(f"date_time >= '{start_date}'")
            elif end_date:
                where_clauses.append(f"date_time <= '{end_date}'")
            if part_id:
                # Escape single quotes in part_id to prevent SQL injection
                escaped_part_id = part_id.replace("'", "''")
                where_clauses.append(f"part_id = '{escaped_part_id}'")

        where_clause = " AND ".join(where_clauses)
        if where_clause:
            where_clause = f"WHERE {where_clause}"

        # SQL Query
        sql_query = f"""
            SELECT date_time, part_id,
                   ltl_01_diameter_bot, utl_01_diameter_bot, val_01_diameter_bot,
                   ltl_01_diameter_top, utl_01_diameter_top, val_01_diameter_top,
                   ltl_04_cylindricity, utl_04_cylindricity, val_04_cylindricity
            FROM {table_name}
            {where_clause}
            ORDER BY date_time DESC
        """

        result = sqlapi.RecordSet2(sql=sql_query)

        if not result:
            return {'error': 'No data found'}
        else:

            dict_list = []
            for values in result:
                dict_list.append({'date_time': values['date_time'], 'part_id': values['part_id'],
                                  'val_01_diameter_bot': values['val_01_diameter_bot'],
                                  'val_01_diameter_top': values['val_01_diameter_top'],
                                  'val_04_cylindricity': values['val_04_cylindricity']})

            # Convert to DataFrame
            df = pd.DataFrame(dict_list)
            df.drop(columns=['date_time', 'part_id'], inplace=True)

            for column in df:
                col_data = df[column].dropna()

                col_min = col_data.min()
                col_max = col_data.max()

                mean = np.mean(col_data)

                # Cp, Cpk calculation
                grouped = col_data.groupby(col_data.index // 5)
                range_data = grouped.apply(np.ptp)
                range_bar = np.mean(range_data)
                std_dev_cpk = range_bar / 2.326

                usl = mean + 3 * std_dev_cpk
                lsl = mean - 3 * std_dev_cpk

                cp = (usl - lsl) / (6 * std_dev_cpk)

                cpu = (usl - mean) / (3 * std_dev_cpk)
                cpl = (mean - lsl) / (3 * std_dev_cpk)

                cpu = np.asscalar(cpu) if isinstance(cpu, np.ndarray) else cpu
                cpl = np.asscalar(cpl) if isinstance(cpl, np.ndarray) else cpl

                cpk = min(cpu, cpl)

                if len(col_data) > 0:
                    within_tolerance = col_data[(col_data >= lsl) & (col_data <= usl)]
                    pist_percentage = (len(within_tolerance) / len(col_data)) * 100
                else:
                    pist_percentage = 0

                utl, ltl = get_utl_ltl(column, result)

                dict_list[0].update({
                    f"{column}_std": np.floor(std_dev_cpk * 1000) / 1000,
                    f"{column}_cp": np.floor(cp * 1000) / 1000,
                    f"{column}_CpK": np.floor(cpk * 1000) / 1000,
                    f"{column}_PIST": np.floor(pist_percentage * 1000) / 1000,
                    f"{column}_max": col_max,
                    f"{column}_min": col_min,
                    f"{column}_utl": utl if utl is not None else "N/A",
                    f"{column}_ltl": ltl if ltl is not None else "N/A"
                })

        return dict_list


@CMMInputPinionOp180.path(model=CMMInputPinionOp180Data, path="")
def _path():
    return CMMInputPinionOp180Data()


@CMMInputPinionOp180.json(model=CMMInputPinionOp180Data)
def _json(model, request):
    filters = {}

    start_date = request.params.get('start_date')
    end_date = request.params.get('end_date')
    rev_no = request.params.get('rev_no')
    part_id = request.params.get('part_id')

    if start_date:
        filters['Start Date'] = start_date
    if end_date:
        filters['End Date'] = end_date
    if rev_no:
        filters['Rev No'] = rev_no
    if part_id:
        filters['Part ID'] = part_id

    return model.cmm_input_pinion_op_180(filters)


class CMMInputPinionOp190(JsonAPI):
    pass


@Internal.mount(app=CMMInputPinionOp190, path="cmm_input_pinion_op_190")
def _mount_app():
    return CMMInputPinionOp190()


class CMMInputPinionOp190Data:
    def cmm_input_pinion_op_190(self, filters=None):
        table_name = "kln_cmm_input_pinion_op_190"

        # Build SQL query based on available filters
        where_clauses = []
        if filters:
            rev_no = filters.get('Rev No')
            start_date = filters.get('Start Date')
            end_date = filters.get('End Date')
            part_id = filters.get('Part ID')

            if rev_no:
                where_clauses.append(f"rev_no = '{rev_no}'")
            if start_date and end_date:
                where_clauses.append(f"date_time BETWEEN '{start_date}' AND '{end_date}'")
            elif start_date:
                where_clauses.append(f"date_time >= '{start_date}'")
            elif end_date:
                where_clauses.append(f"date_time <= '{end_date}'")
            if part_id:
                # Escape single quotes in part_id to prevent SQL injection
                escaped_part_id = part_id.replace("'", "''")
                where_clauses.append(f"part_id = '{escaped_part_id}'")

        where_clause = " AND ".join(where_clauses)
        if where_clause:
            where_clause = f"WHERE {where_clause}"

        # SQL Query
        sql_query = f"""
            SELECT date_time, part_id,
                   ltl_02_cylindricity1, utl_02_cylindricity1, val_02_cylindricity1,
                   ltl_03_roundness1, utl_03_roundness1, val_03_roundness1,
                   ltl_05_diametercircle_a1_gg, utl_05_diametercircle_a1_gg, val_05_diametercircle_a1_gg,
                   ltl_05_diametercircle_a2_gg, utl_05_diametercircle_a2_gg, val_05_diametercircle_a2_gg,
                   ltl_08_runout1, utl_08_runout1, val_08_runout1
            FROM {table_name}
            {where_clause}
            ORDER BY date_time DESC
        """

        result = sqlapi.RecordSet2(sql=sql_query)

        if not result:
            return {'error': 'No data found'}
        else:

            dict_list = []
            for values in result:
                dict_list.append({'date_time': values['date_time'], 'part_id': values['part_id'],
                                  'val_02_cylindricity1': values['val_02_cylindricity1'],
                                  'val_03_roundness1': values['val_03_roundness1'],
                                  'val_05_diametercircle_a1_gg': values['val_05_diametercircle_a1_gg'],
                                  'val_05_diametercircle_a2_gg': values['val_05_diametercircle_a2_gg'],
                                  'val_08_runout1': values['val_08_runout1']})

            # Convert to DataFrame
            df = pd.DataFrame(dict_list)
            df.drop(columns=['date_time', 'part_id'], inplace=True)

            for column in df:
                col_data = df[column].dropna()

                col_min = col_data.min()
                col_max = col_data.max()

                mean = np.mean(col_data)

                # Cp, Cpk calculation
                grouped = col_data.groupby(col_data.index // 5)
                range_data = grouped.apply(np.ptp)
                range_bar = np.mean(range_data)
                std_dev_cpk = range_bar / 2.326

                usl = mean + 3 * std_dev_cpk
                lsl = mean - 3 * std_dev_cpk

                cp = (usl - lsl) / (6 * std_dev_cpk)

                cpu = (usl - mean) / (3 * std_dev_cpk)
                cpl = (mean - lsl) / (3 * std_dev_cpk)

                cpu = np.asscalar(cpu) if isinstance(cpu, np.ndarray) else cpu
                cpl = np.asscalar(cpl) if isinstance(cpl, np.ndarray) else cpl

                cpk = min(cpu, cpl)

                if len(col_data) > 0:
                    within_tolerance = col_data[(col_data >= lsl) & (col_data <= usl)]
                    pist_percentage = (len(within_tolerance) / len(col_data)) * 100
                else:
                    pist_percentage = 0

                utl, ltl = get_utl_ltl(column, result)

                dict_list[0].update({
                    f"{column}_std": np.floor(std_dev_cpk * 1000) / 1000,
                    f"{column}_cp": np.floor(cp * 1000) / 1000,
                    f"{column}_CpK": np.floor(cpk * 1000) / 1000,
                    f"{column}_PIST": np.floor(pist_percentage * 1000) / 1000,
                    f"{column}_max": col_max,
                    f"{column}_min": col_min,
                    f"{column}_utl": utl if utl is not None else "N/A",
                    f"{column}_ltl": ltl if ltl is not None else "N/A"
                })

        return dict_list


@CMMInputPinionOp190.path(model=CMMInputPinionOp190Data, path="")
def _path():
    return CMMInputPinionOp190Data()


@CMMInputPinionOp190.json(model=CMMInputPinionOp190Data)
def _json(model, request):
    filters = {}

    start_date = request.params.get('start_date')
    end_date = request.params.get('end_date')
    rev_no = request.params.get('rev_no')
    part_id = request.params.get('part_id')

    if start_date:
        filters['Start Date'] = start_date
    if end_date:
        filters['End Date'] = end_date
    if rev_no:
        filters['Rev No'] = rev_no
    if part_id:
        filters['Part ID'] = part_id

    return model.cmm_input_pinion_op_190(filters)


class CMMInputPinionFinish(JsonAPI):
    pass


@Internal.mount(app=CMMInputPinionFinish, path="cmm_input_pinion_finish")
def _mount_app():
    return CMMInputPinionFinish()


class CMMInputPinionFinishData:
    def cmm_input_pinion_finish(self, filters=None):
        table_name = "kln_cmm_input_pinion_finish"

        # Build SQL query based on available filters
        where_clauses = []
        if filters:
            rev_no = filters.get('Rev No')
            start_date = filters.get('Start Date')
            end_date = filters.get('End Date')
            part_id = filters.get('Part ID')

            if rev_no:
                where_clauses.append(f"rev_no = '{rev_no}'")
            if start_date and end_date:
                where_clauses.append(f"date_time BETWEEN '{start_date}' AND '{end_date}'")
            elif start_date:
                where_clauses.append(f"date_time >= '{start_date}'")
            elif end_date:
                where_clauses.append(f"date_time <= '{end_date}'")
            if part_id:
                # Escape single quotes in part_id to prevent SQL injection
                escaped_part_id = part_id.replace("'", "''")
                where_clauses.append(f"part_id = '{escaped_part_id}'")

        where_clause = " AND ".join(where_clauses)
        if where_clause:
            where_clause = f"WHERE {where_clause}"

        # SQL Query
        sql_query = f"""
            SELECT date_time, part_id,
                   ltl_20_GG, utl_20_GG,  val_20_GG ,
                   ltl_22_GG_TOP_SC_07, utl_22_GG_TOP_SC_07, val_22_GG_TOP_SC_07,
                   ltl_23_Runout_SC_08,  utl_23_Runout_SC_08, val_23_Runout_SC_08,
                   ltl_35_YValue_SC_13, utl_35_YValue_SC_13,    val_35_YValue_SC_13,
                   ltl_GG_BOT_SC_04,, utl_GG_BOT_SC_04, val_GG_BOT_SC_04,
                   ltl_GG_BOT_SC_07,  utl_GG_BOT_SC_07, val_GG_BOT_SC_07,
                   ltl_GG_TOP_SC_04, utl_GG_TOP_SC_04, val_GG_TOP_SC_04,
                   ltl_GG_HIGH_POINT, utl_GG_HIGH_POINT, val_GG_HIGH_POINT,
                   ltl_Radial_Runout_HIGH_POINT, utl_Radial_Runout_HIGH_POINT, val_Radial_Runout_HIGH_POINT
            FROM {table_name}
            {where_clause}
            ORDER BY date_time DESC
        """

        result = sqlapi.RecordSet2(sql=sql_query)

        if not result:
            return {'error': 'No data found'}
        else:

            dict_list = []
            for values in result:
                dict_list.append({'date_time': values['date_time'], 'part_id': values['part_id'],
                                  ' val_20_GG ': values[' val_20_GG '],
                                  'val_23_Runout_SC_08': values['val_23_Runout_SC_08'],
                                  '   val_35_YValue_SC_13': values['   val_35_YValue_SC_13'],
                                  'val_GG_BOT_SC_04': values['val_GG_BOT_SC_04'],
                                  'val_GG_BOT_SC_07': values['val_GG_BOT_SC_07'],
                                  'val_GG_TOP_SC_04': values['val_GG_TOP_SC_04'],
                                  'val_GG_HIGH_POINT': values['val_GG_HIGH_POINT'],
                                  'val_Radial_Runout_HIGH_POINT': values['val_Radial_Runout_HIGH_POINT']})

            # Convert to DataFrame
            df = pd.DataFrame(dict_list)
            df.drop(columns=['date_time', 'part_id'], inplace=True)

            for column in df:
                col_data = df[column].dropna()

                col_min = col_data.min()
                col_max = col_data.max()

                mean = np.mean(col_data)

                # Cp, Cpk calculation
                grouped = col_data.groupby(col_data.index // 5)
                range_data = grouped.apply(np.ptp)
                range_bar = np.mean(range_data)
                std_dev_cpk = range_bar / 2.326

                usl = mean + 3 * std_dev_cpk
                lsl = mean - 3 * std_dev_cpk

                cp = (usl - lsl) / (6 * std_dev_cpk)

                cpu = (usl - mean) / (3 * std_dev_cpk)
                cpl = (mean - lsl) / (3 * std_dev_cpk)

                cpu = np.asscalar(cpu) if isinstance(cpu, np.ndarray) else cpu
                cpl = np.asscalar(cpl) if isinstance(cpl, np.ndarray) else cpl

                cpk = min(cpu, cpl)

                if len(col_data) > 0:
                    within_tolerance = col_data[(col_data >= lsl) & (col_data <= usl)]
                    pist_percentage = (len(within_tolerance) / len(col_data)) * 100
                else:
                    pist_percentage = 0

                utl, ltl = get_utl_ltl(column, result)

                dict_list[0].update({
                    f"{column}_std": np.floor(std_dev_cpk * 1000) / 1000,
                    f"{column}_cp": np.floor(cp * 1000) / 1000,
                    f"{column}_CpK": np.floor(cpk * 1000) / 1000,
                    f"{column}_PIST": np.floor(pist_percentage * 1000) / 1000,
                    f"{column}_max": col_max,
                    f"{column}_min": col_min,
                    f"{column}_utl": utl if utl is not None else "N/A",
                    f"{column}_ltl": ltl if ltl is not None else "N/A"
                })

        return dict_list


@CMMInputPinionFinish.path(model=CMMInputPinionFinishData, path="")
def _path():
    return CMMInputPinionFinishData()


@CMMInputPinionFinish.json(model=CMMInputPinionFinishData)
def _json(model, request):
    filters = {}

    start_date = request.params.get('start_date')
    end_date = request.params.get('end_date')
    rev_no = request.params.get('rev_no')
    part_id = request.params.get('part_id')

    if start_date:
        filters['Start Date'] = start_date
    if end_date:
        filters['End Date'] = end_date
    if rev_no:
        filters['Rev No'] = rev_no
    if part_id:
        filters['Part ID'] = part_id

    return model.cmm_input_pinion_finish(filters)


class CMMIntermediateAssemOp40(JsonAPI):
    pass


@Internal.mount(app=CMMIntermediateAssemOp40, path="cmm_intermediate_assem_op_40")
def _mount_app():
    return CMMIntermediateAssemOp40()


class CMMIntermediateAssemOp40Data:
    def cmm_intermediate_assem_op_40(self, filters=None):
        table_name = "kln_cmm_intermediate_op_40"

        # Build SQL query based on available filters
        where_clauses = []
        if filters:
            rev_no = filters.get('Rev No')
            start_date = filters.get('Start Date')
            end_date = filters.get('End Date')
            part_id = filters.get('Part ID')

            if rev_no:
                where_clauses.append(f"rev_no = '{rev_no}'")
            if start_date and end_date:
                where_clauses.append(f"date_time BETWEEN '{start_date}' AND '{end_date}'")
            elif start_date:
                where_clauses.append(f"date_time >= '{start_date}'")
            elif end_date:
                where_clauses.append(f"date_time <= '{end_date}'")
            if part_id:
                # Escape single quotes in part_id to prevent SQL injection
                escaped_part_id = part_id.replace("'", "''")
                where_clauses.append(f"part_id = '{escaped_part_id}'")

        where_clause = " AND ".join(where_clauses)
        if where_clause:
            where_clause = f"WHERE {where_clause}"

        # SQL Query
        sql_query = f"""
            SELECT date_time, part_id,
                   ltl_01_diametercircle_a1, utl_01_diametercircle_a1, val_01_diametercircle_a1,
                   ltl_01_diametercircle_a2, utl_01_diametercircle_a2, val_01_diametercircle_a2,
                   ltl_03_cylindricity, utl_03_cylindricity, val_03_cylindricity
            FROM {table_name}
            {where_clause}
            ORDER BY date_time DESC
        """

        result = sqlapi.RecordSet2(sql=sql_query)

        if not result:
            return {'error': 'No data found'}
        else:

            dict_list = []
            for values in result:
                dict_list.append({'date_time': values['date_time'], 'part_id': values['part_id'],
                                  'val_01_diametercircle_a1': values['val_01_diametercircle_a1'],
                                  'val_01_diametercircle_a2': values['val_01_diametercircle_a2'],
                                  'val_03_cylindricity': values['val_03_cylindricity']})

            # Convert to DataFrame
            df = pd.DataFrame(dict_list)
            df.drop(columns=['date_time', 'part_id'], inplace=True)

            for column in df:
                col_data = df[column].dropna()

                col_min = col_data.min()
                col_max = col_data.max()

                mean = np.mean(col_data)

                # Cp, Cpk calculation
                grouped = col_data.groupby(col_data.index // 5)
                range_data = grouped.apply(np.ptp)
                range_bar = np.mean(range_data)
                std_dev_cpk = range_bar / 2.326

                usl = mean + 3 * std_dev_cpk
                lsl = mean - 3 * std_dev_cpk

                cp = (usl - lsl) / (6 * std_dev_cpk)

                cpu = (usl - mean) / (3 * std_dev_cpk)
                cpl = (mean - lsl) / (3 * std_dev_cpk)

                cpu = np.asscalar(cpu) if isinstance(cpu, np.ndarray) else cpu
                cpl = np.asscalar(cpl) if isinstance(cpl, np.ndarray) else cpl

                cpk = min(cpu, cpl)

                if len(col_data) > 0:
                    within_tolerance = col_data[(col_data >= lsl) & (col_data <= usl)]
                    pist_percentage = (len(within_tolerance) / len(col_data)) * 100
                else:
                    pist_percentage = 0

                utl, ltl = get_utl_ltl(column, result)

                dict_list[0].update({
                    f"{column}_std": np.floor(std_dev_cpk * 1000) / 1000,
                    f"{column}_cp": np.floor(cp * 1000) / 1000,
                    f"{column}_CpK": np.floor(cpk * 1000) / 1000,
                    f"{column}_PIST": np.floor(pist_percentage * 1000) / 1000,
                    f"{column}_max": col_max,
                    f"{column}_min": col_min,
                    f"{column}_utl": utl if utl is not None else "N/A",
                    f"{column}_ltl": ltl if ltl is not None else "N/A"
                })

        return dict_list


@CMMIntermediateAssemOp40.path(model=CMMIntermediateAssemOp40Data, path="")
def _path():
    return CMMIntermediateAssemOp40Data()


@CMMIntermediateAssemOp40.json(model=CMMIntermediateAssemOp40Data)
def _json(model, request):
    filters = {}

    start_date = request.params.get('start_date')
    end_date = request.params.get('end_date')
    rev_no = request.params.get('rev_no')
    part_id = request.params.get('part_id')

    if start_date:
        filters['Start Date'] = start_date
    if end_date:
        filters['End Date'] = end_date
    if rev_no:
        filters['Rev No'] = rev_no
    if part_id:
        filters['Part ID'] = part_id

    return model.cmm_intermediate_assem_op_40(filters)


class CMMOutputPinionOp80(JsonAPI):
    pass


@Internal.mount(app=CMMOutputPinionOp80, path="cmm_output_pinion_op_80")
def _mount_app():
    return CMMOutputPinionOp80()


class CMMOutputPinionOp80Data:
    def cmm_output_pinion_op_80(self, filters=None):
        table_name = "kln_cmm_output_pinion_op_80"

        # Build SQL query based on available filters
        where_clauses = []
        if filters:
            rev_no = filters.get('Rev No')
            start_date = filters.get('Start Date')
            end_date = filters.get('End Date')
            part_id = filters.get('Part ID')

            if rev_no:
                where_clauses.append(f"rev_no = '{rev_no}'")
            if start_date and end_date:
                where_clauses.append(f"date_time BETWEEN '{start_date}' AND '{end_date}'")
            elif start_date:
                where_clauses.append(f"date_time >= '{start_date}'")
            elif end_date:
                where_clauses.append(f"date_time <= '{end_date}'")
            if part_id:
                # Escape single quotes in part_id to prevent SQL injection
                escaped_part_id = part_id.replace("'", "''")
                where_clauses.append(f"part_id = '{escaped_part_id}'")

        where_clause = " AND ".join(where_clauses)
        if where_clause:
            where_clause = f"WHERE {where_clause}"

        # SQL Query
        sql_query = f"""
            SELECT date_time, part_id,
                   ltl_01_diameter_bot, utl_01_diameter_bot, val_01_diameter_top,
                   ltl_01_diameter_top, utl_01_diameter_top, val_01_diameter_bot,
                   ltl_04_cylindricity, utl_04_cylindricity, val_04_cylindricity
            FROM {table_name}
            {where_clause}
            ORDER BY date_time DESC
        """

        result = sqlapi.RecordSet2(sql=sql_query)

        if not result:
            return {'error': 'No data found'}
        else:

            dict_list = []
            for values in result:
                dict_list.append({'date_time': values['date_time'], 'part_id': values['part_id'],
                                  'val_01_diameter_top': values['val_01_diameter_top'],
                                  'val_01_diameter_bot': values['val_01_diameter_bot'],
                                  'val_04_cylindricity': values['val_04_cylindricity']})

            # Convert to DataFrame
            df = pd.DataFrame(dict_list)
            df.drop(columns=['date_time', 'part_id'], inplace=True)

            for column in df:
                col_data = df[column].dropna()

                col_min = col_data.min()
                col_max = col_data.max()

                mean = np.mean(col_data)

                # Cp, Cpk calculation
                grouped = col_data.groupby(col_data.index // 5)
                range_data = grouped.apply(np.ptp)
                range_bar = np.mean(range_data)
                std_dev_cpk = range_bar / 2.326

                usl = mean + 3 * std_dev_cpk
                lsl = mean - 3 * std_dev_cpk

                cp = (usl - lsl) / (6 * std_dev_cpk)

                cpu = (usl - mean) / (3 * std_dev_cpk)
                cpl = (mean - lsl) / (3 * std_dev_cpk)

                cpu = np.asscalar(cpu) if isinstance(cpu, np.ndarray) else cpu
                cpl = np.asscalar(cpl) if isinstance(cpl, np.ndarray) else cpl

                cpk = min(cpu, cpl)

                if len(col_data) > 0:
                    within_tolerance = col_data[(col_data >= lsl) & (col_data <= usl)]
                    pist_percentage = (len(within_tolerance) / len(col_data)) * 100
                else:
                    pist_percentage = 0

                utl, ltl = get_utl_ltl(column, result)

                dict_list[0].update({
                    f"{column}_std": np.floor(std_dev_cpk * 1000) / 1000,
                    f"{column}_cp": np.floor(cp * 1000) / 1000,
                    f"{column}_CpK": np.floor(cpk * 1000) / 1000,
                    f"{column}_PIST": np.floor(pist_percentage * 1000) / 1000,
                    f"{column}_max": col_max,
                    f"{column}_min": col_min,
                    f"{column}_utl": utl if utl is not None else "N/A",
                    f"{column}_ltl": ltl if ltl is not None else "N/A"
                })

        return dict_list


@CMMOutputPinionOp80.path(model=CMMOutputPinionOp80Data, path="")
def _path():
    return CMMOutputPinionOp80Data()


@CMMOutputPinionOp80.json(model=CMMOutputPinionOp80Data)
def _json(model, request):
    filters = {}

    start_date = request.params.get('start_date')
    end_date = request.params.get('end_date')
    rev_no = request.params.get('rev_no')
    part_id = request.params.get('part_id')

    if start_date:
        filters['Start Date'] = start_date
    if end_date:
        filters['End Date'] = end_date
    if rev_no:
        filters['Rev No'] = rev_no
    if part_id:
        filters['Part ID'] = part_id

    return model.cmm_output_pinion_op_80(filters)


class CMMOutputPinionOp90(JsonAPI):
    pass


@Internal.mount(app=CMMOutputPinionOp90, path="cmm_output_pinion_op_90")
def _mount_app():
    return CMMOutputPinionOp90()


class CMMOutputPinionOp90Data:
    def cmm_output_pinion_op_90(self, filters=None):
        table_name = "kln_cmm_output_pinion_op_90"

        # Build SQL query based on available filters
        where_clauses = []
        if filters:
            rev_no = filters.get('Rev No')
            start_date = filters.get('Start Date')
            end_date = filters.get('End Date')
            part_id = filters.get('Part ID')

            if rev_no:
                where_clauses.append(f"rev_no = '{rev_no}'")
            if start_date and end_date:
                where_clauses.append(f"date_time BETWEEN '{start_date}' AND '{end_date}'")
            elif start_date:
                where_clauses.append(f"date_time >= '{start_date}'")
            elif end_date:
                where_clauses.append(f"date_time <= '{end_date}'")
            if part_id:
                # Escape single quotes in part_id to prevent SQL injection
                escaped_part_id = part_id.replace("'", "''")
                where_clauses.append(f"part_id = '{escaped_part_id}'")

        where_clause = " AND ".join(where_clauses)
        if where_clause:
            where_clause = f"WHERE {where_clause}"

        # SQL Query
        sql_query = f"""
            SELECT date_time, part_id,
                   ltl_01_diameter_bot, utl_01_diameter_bot, val_01_diameter_bot,
                   ltl_01_diameter_mid, utl_01_diameter_mid, val_01_diameter_mid,
                   ltl_01_diameter_top, utl_01_diameter_top, val_01_diameter_top,
                   ltl_04_cartesian_distance, utl_04_cartesian_distance, val_04_cartesian_distance,
                   ltl_cumulative_radial_runout, utl_cumulative_radial_runout, val_cumulative_radial_runout
            FROM {table_name}
            {where_clause}
            ORDER BY date_time DESC
        """

        result = sqlapi.RecordSet2(sql=sql_query)

        if not result:
            return {'error': 'No data found'}
        else:

            dict_list = []
            for values in result:
                dict_list.append({'date_time': values['date_time'], 'part_id': values['part_id'],
                                  'val_01_diameter_bot': values['val_01_diameter_bot'],
                                  'val_01_diameter_mid': values['val_01_diameter_mid'],
                                  'val_01_diameter_top': values['val_01_diameter_top'],
                                  'val_04_cartesian_distance': values['val_04_cartesian_distance'],
                                  'val_cumulative_radial_runout': values['val_cumulative_radial_runout']})

            # Convert to DataFrame
            df = pd.DataFrame(dict_list)
            df.drop(columns=['date_time', 'part_id'], inplace=True)

            for column in df:
                col_data = df[column].dropna()

                col_min = col_data.min()
                col_max = col_data.max()

                mean = np.mean(col_data)

                # Cp, Cpk calculation
                grouped = col_data.groupby(col_data.index // 5)
                range_data = grouped.apply(np.ptp)
                range_bar = np.mean(range_data)
                std_dev_cpk = range_bar / 2.326

                usl = mean + 3 * std_dev_cpk
                lsl = mean - 3 * std_dev_cpk

                cp = (usl - lsl) / (6 * std_dev_cpk)

                cpu = (usl - mean) / (3 * std_dev_cpk)
                cpl = (mean - lsl) / (3 * std_dev_cpk)

                cpu = np.asscalar(cpu) if isinstance(cpu, np.ndarray) else cpu
                cpl = np.asscalar(cpl) if isinstance(cpl, np.ndarray) else cpl

                cpk = min(cpu, cpl)

                if len(col_data) > 0:
                    within_tolerance = col_data[(col_data >= lsl) & (col_data <= usl)]
                    pist_percentage = (len(within_tolerance) / len(col_data)) * 100
                else:
                    pist_percentage = 0

                utl, ltl = get_utl_ltl(column, result)

                dict_list[0].update({
                    f"{column}_std": np.floor(std_dev_cpk * 1000) / 1000,
                    f"{column}_cp": np.floor(cp * 1000) / 1000,
                    f"{column}_CpK": np.floor(cpk * 1000) / 1000,
                    f"{column}_PIST": np.floor(pist_percentage * 1000) / 1000,
                    f"{column}_max": col_max,
                    f"{column}_min": col_min,
                    f"{column}_utl": utl if utl is not None else "N/A",
                    f"{column}_ltl": ltl if ltl is not None else "N/A"
                })

        return dict_list


@CMMOutputPinionOp90.path(model=CMMOutputPinionOp90Data, path="")
def _path():
    return CMMOutputPinionOp90Data()


@CMMOutputPinionOp90.json(model=CMMOutputPinionOp90Data)
def _json(model, request):
    filters = {}

    start_date = request.params.get('start_date')
    end_date = request.params.get('end_date')
    rev_no = request.params.get('rev_no')
    part_id = request.params.get('part_id')

    if start_date:
        filters['Start Date'] = start_date
    if end_date:
        filters['End Date'] = end_date
    if rev_no:
        filters['Rev No'] = rev_no
    if part_id:
        filters['Part ID'] = part_id

    return model.cmm_output_pinion_op_90(filters)
