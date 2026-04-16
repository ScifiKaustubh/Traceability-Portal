from cs.platform.web import JsonAPI
from cs.platform.web.root import Internal
from cdb import sqlapi
import numpy as np
import pandas as pd
import math
from scipy.stats import norm

im_od = {"d1": [39.050, 38.950],
         "d2": [39.050, 38.950],
         "d3": [0.010, 0.000],
         "d4": [0.010, 0.000],
         "d5": [45.090, 45.070],
         "d6": [0.030, 0.000],
         "d7": [45.090, 45.070],
         "d8": [0.030, 0.000],
         "d9": [45.090, 45.070],
         "d10": [0.030, 0.000],
         "d11": [39.011, 39.002],
         "d12": [0.010, 0.000],
         "d13": [39.011, 39.002],
         "d14": [0.030, 0.000],
         "d15": [35.050, 35.033],
         "d16": [0.010, 0.000],
         "d17": [0.030, 0.000],
         "d18": [28.505, 28.485],
         "d19": [28.505, 28.485],
         "d20": [0.020, 0.000],
         "d21": [28.452, 28.400],
         "d22": [28.452, 28.400],
         "d23": [66.200, 65.600],
         "d24": [0.020, 0.000],
         "d25": [170.080, 169.920]}
im_pcd = {"d1": [0.100, 0.000],
          "d2": [-22.807, -22.826]}

pm_od = {"d1": [39.050, 38.950],
         "d2": [0.020, 0.000],
         "d3": [39.050, 38.950],
         "d4": [0.020, 0.00],
         "d5": [0.020, 0.00],
         "d6": [0.010, 0.00],
         "d7": [45.090, 45.070],
         "d8": [0.030, 0.000],
         "d9": [45.090, 45.070],
         "d10": [0.030, 0.000],
         "d11": [45.090, 45.070],
         "d12": [0.030, 0.000],
         "d13": [0.020, 0.000],
         "d14": [39.011, 39.002],
         "d15": [0.020, 0.000],
         "d16": [39.011, 39.002],
         "d17": [0.030, 0.000],
         "d18": [35.050, 35.033],
         "d19": [0.020, 0.000],
         "d20": [0.030, 0.000],
         "d21": [28.500, 28.485],
         "d22": [28.500, 28.485],
         "d23": [0.020, 0.000],
         "d24": [0.020, 0.000],
         "d25": [28.452, 28.400]}
pm_pcd = {"d1": [0.07, 0.000],
          "d2": [-22.75, -22.826]}

inter_od1 = {"d1": [45.030, 45.022],
             "d2": [45.030, 45.022],
             "d3": [0.010, 0.000],
             "d4": [55.033, 55.025],
             "d5": [55.033, 55.025],
             "d6": [0.010, 0.000],
             "d7": [0.010, 0.000],
             "d8": [118.530, 118.470],
             "d9": [0.020, 0.000],
             "d10": [0.0065, 0.000],
             "d11": [0.034, 0.000],
             "d12": [181.351, 181.288],
             "d13": [0.031, 0.000],
             "d14": [0.0095, 0.0000],
             "d15": [0.015, 0.000],
             "d16": [74.160, 74.117]}
inter_od2 = {"d1": [45.030, 45.022],
             "d2": [45.030, 45.022],
             "d3": [0.010, 0.000],
             "d4": [55.033, 55.025],
             "d5": [55.033, 55.025],
             "d6": [0.010, 0.000],
             "d7": [0.010, 0.000],
             "d8": [118.530, 118.470],
             "d9": [0.020, 0.000],
             "d10": [0.0065, 0.000],
             "d11": [0.034, 0.000],
             "d12": [181.351, 181.288],
             "d13": [0.031, 0.000],
             "d14": [0.0095, 0.0000],
             "d15": [0.015, 0.000],
             "d16": [74.160, 74.117]}

input_od = {"d1": [29.2600, 29.2400],
            "d2": [0.3, 0.0],
            "d3": [40.027, 40.019],
            "d4": [40.027, 40.019],
            "d5": [0.01, 0.0],
            "d6": [0.01, 0.0],
            "d7": [47.60, 47.40],
            "d8": [42.00, 41.60],
            "d9": [47.60, 47.40],
            "d10": [40.035, 40.027],
            "d11": [40.035, 40.027],
            "d12": [0.01, 0.00],
            "d13": [28.48, 28.47],
            "d14": [0.01, 0.00],
            "d15": [23.420, 23.220],
            "d17": [0.1, 0.00],
            "d18": [31.20, 30.80],
            "d19": [18.70, 18.30],
            "d20": [59.70, 59.30],
            "d21": [105.53, 105.47],
            "d22": [123.65, 123.35],
            "d23": [0.03, 0.00],
            "d24": [0.03, 0.00],
            "d25": [0.03, 0.00],
            "d26": [0.0304, 0.0000]}
input_pcd = {"d1": [0.0230, 0.0000],
             "d2": [0.006, 0.000],
             "d3": [0.015, 0.000],
             "d4": [52.675, 52.629],
             "d5": [0.05, 0.00],
             "d6": [29.359, 29.295],
             "d7": [42.00, 41.60]}


def get_multigauge_utl_ltl(multigauge_check, parameter):
    if multigauge_check == 'kln_mul_im_od':
        utl = im_od.get(parameter)[1] or 0
        ltl = im_od.get(parameter)[0] or 0
        return utl, ltl
    elif multigauge_check == 'kln_mul_im_pcd':
        utl = im_pcd.get(parameter)[1] or 0
        ltl = im_pcd.get(parameter)[0] or 0
        return utl, ltl
    elif multigauge_check == 'kln_mul_pm_od':
        utl = pm_od.get(parameter)[1] or 0
        ltl = pm_od.get(parameter)[0] or 0
        return utl, ltl
    elif multigauge_check == 'kln_mul_pm_pcd':
        utl = pm_pcd.get(parameter)[1] or 0
        ltl = pm_pcd.get(parameter)[0] or 0
        return utl, ltl
    elif multigauge_check == 'kln_mul_intermediate_od_grt_1':
        utl = inter_od1.get(parameter)[1] or 0
        ltl = inter_od1.get(parameter)[0] or 0
        return utl, ltl
    elif multigauge_check == 'kln_mul_intermediate_od_grt_2':
        utl = inter_od2.get(parameter)[1] or 0
        ltl = inter_od2.get(parameter)[0] or 0
        return utl, ltl
    elif multigauge_check == 'kln_input_mul_od':
        utl = input_od.get(parameter)[1] or 0
        ltl = input_od.get(parameter)[0] or 0
        return utl, ltl
    elif multigauge_check == 'kln_input_mul_pcd':
        utl = input_pcd.get(parameter)[1] or 0
        ltl = input_pcd.get(parameter)[0] or 0
        return utl, ltl


class ChartXbar(JsonAPI):
    pass


@Internal.mount(app=ChartXbar, path="new_chart_x_bar")
def _mount_app():
    return ChartXbar()


class ChartxbarData:
    def chart_x_bar_data(self, filters=None):
        parameter = filters.get('Parameter')
        multigauge = filters.get('Multigauge')
        start_date = filters.get('Start Date')
        end_date = filters.get('End Date')

        if parameter is None or multigauge is None or start_date is None or end_date is None:
            return {'error': 'Please provide all the inputs for the API to work'}
        else:

            sql_query = f"""SELECT {parameter}
                            FROM {multigauge}
                            WHERE time_stamp >= '{start_date}'
                            AND time_stamp <= '{end_date}' """

            result = sqlapi.RecordSet2(sql=sql_query)

            numeric_values = []
            for item in result:
                value = item.get(parameter)
                if value is not None:
                    try:
                        numeric_values.append(float(value))
                    except ValueError:
                        continue
                else:
                    continue

            data = pd.DataFrame(numeric_values, columns=[parameter])

            # Step 1: Group the data into subgroups of size 5
            grouped = data.groupby(data.index // 5)

            # Step 2: Calculate X-bar (mean of each subgroup)
            x_bar = grouped.mean()

            # Step 3: Calculate mean of X-bar
            x_bar_mean = round(x_bar.mean().iloc[0], 5)

            # Step 4: Calculate range (R) of each subgroup
            r = grouped.apply(np.ptp)

            # Step 5: Calculate mean of the range (R-bar)
            r_mean = r.mean()

            # Step 6: Set A2 constant for subgroup size of 5
            A2 = 0.577

            # Step 7: Calculate control limits
            ucl_x_bar = round((x_bar_mean + (A2 * r_mean)), 5)
            lcl_x_bar = round((x_bar_mean - (A2 * r_mean)), 5)

            utl, ltl = get_multigauge_utl_ltl(multigauge, parameter)

            result_list = []
            for idx, row in x_bar.iterrows():
                x_bar_value = row[0]

                result_entry = {
                    "x_bar": round(x_bar_value, 3),
                    "x_bar_mean": round(x_bar_mean, 3),
                    "ucl_x_bar": round(ucl_x_bar, 3),
                    "lcl_x_bar": round(lcl_x_bar, 3),
                    "usl_x_bar": round(utl, 3),
                    "lsl_x_bar": round(ltl, 3),
                } if idx == 0 else {"x_bar": round(x_bar_value, 3)}

                result_list.append(result_entry)

            return result_list


@ChartXbar.path(model=ChartxbarData, path="")
def _path():
    return ChartxbarData()


@ChartXbar.json(model=ChartxbarData)
def _json(model, request):
    filters = {}

    start_date = request.params.get('start_date')
    end_date = request.params.get('end_date')
    multigauge = request.params.get('multigauge')
    parameter = request.params.get('parameter')

    if start_date:
        filters['Start Date'] = start_date
    if end_date:
        filters['End Date'] = end_date
    if multigauge:
        filters['Multigauge'] = multigauge
    if parameter:
        filters['Parameter'] = parameter

    return model.chart_x_bar_data(filters)


class ChartRbar(JsonAPI):
    pass


@Internal.mount(app=ChartRbar, path="new_chart_r")
def _mount_app():
    return ChartRbar()


class ChartRbarData:
    def chart_r_bar_data(self, filters=None):
        parameter = filters.get('Parameter')
        multigauge = filters.get('Multigauge')
        start_date = filters.get('Start Date')
        end_date = filters.get('End Date')

        if parameter is None or multigauge is None or start_date is None or end_date is None:
            return {'error': 'Please provide all the inputs for the API to work'}
        else:
            sql_query = f"""SELECT {parameter}
                            FROM {multigauge}
                            WHERE time_stamp >= '{start_date}'
                            AND time_stamp <= '{end_date}' """

            result = sqlapi.RecordSet2(sql=sql_query)

            numeric_values = []
            for item in result:
                value = item.get(parameter)
                if value is not None:
                    try:
                        numeric_values.append(float(value))
                    except ValueError:
                        continue
                else:
                    continue

            data = pd.DataFrame(numeric_values, columns=[parameter])

            # Step 1: Group the data into subgroups of size 5
            grouped = data.groupby(data.index // 5)

            # Step 2: Calculate the range (R) for each subgroup
            r = grouped.apply(np.ptp)

            # Step 3: Set constants D3 and D4 for subgroup size of 5
            D3 = 0
            D4 = 2.114

            r_mean = round(r.mean(), 3)

            ucl_r = round(D4 * r_mean, 3)
            lcl_r = round(D3 * r_mean, 3)

            result_list = []
            for idx, r_val in r.items():
                result_entry = {
                    "r_bar": float(r_val),
                    "r_mean": float(r_mean),
                    "ucl_r": float(ucl_r),
                    "lcl_r": float(lcl_r),
                } if idx == 0 else {"r_bar": float(r_val)}

                result_list.append(result_entry)

            return result_list


@ChartRbar.path(model=ChartRbarData, path="")
def _path():
    return ChartRbarData()


@ChartRbar.json(model=ChartRbarData)
def _json(model, request):
    filters = {}

    start_date = request.params.get('start_date')
    end_date = request.params.get('end_date')
    multigauge = request.params.get('multigauge')
    parameter = request.params.get('parameter')

    if start_date:
        filters['Start Date'] = start_date
    if end_date:
        filters['End Date'] = end_date
    if multigauge:
        filters['Multigauge'] = multigauge
    if parameter:
        filters['Parameter'] = parameter

    return model.chart_r_bar_data(filters)


class ChartScatterplot(JsonAPI):
    pass


@Internal.mount(app=ChartScatterplot, path="new_chart_scatter_plot")
def _mount_app():
    return ChartScatterplot()


class ChartScatterplotData:
    def chart_scatter_plot_data(self, filters=None):
        parameter = filters.get('Parameter')
        multigauge = filters.get('Multigauge')
        start_date = filters.get('Start Date')
        end_date = filters.get('End Date')

        if parameter is None or multigauge is None or start_date is None or end_date is None:
            return {'error': 'Please provide all the inputs for the API to work'}
        else:
            sql_query = f"""SELECT {parameter}, part_nbr
                            FROM {multigauge}
                            WHERE time_stamp >= '{start_date}'
                            AND time_stamp <= '{end_date}' """

            result = sqlapi.RecordSet2(sql=sql_query)
            numeric_values = []
            # for item in result:
            #     value = item.get(parameter)
            #     part_id = item.get('part_nbr')
            #     if value is not None:
            #         try:
            #             numeric_values.append({f'{parameter}': float(value), f'part_id': part_id })
            #         except ValueError:
            #             continue
            #     else:
            #         continue
            for item in result:
                value = item.get(parameter)
                part_id = item.get('part_nbr')
                # Check if part_id starts with 'P'
                if value is not None and part_id is not None and str(part_id).startswith('P'):
                    try:
                        numeric_values.append({f'{parameter}': float(value), f'part_id': part_id})
                    except ValueError:
                        continue
                else:
                    continue
            print("data:", numeric_values)
            return numeric_values


@ChartScatterplot.path(model=ChartScatterplotData, path="")
def _path():
    return ChartScatterplotData()


@ChartScatterplot.json(model=ChartScatterplotData)
def _json(model, request):
    filters = {}

    start_date = request.params.get('start_date')
    end_date = request.params.get('end_date')
    multigauge = request.params.get('multigauge')
    parameter = request.params.get('parameter')

    if start_date:
        filters['Start Date'] = start_date
    if end_date:
        filters['End Date'] = end_date
    if multigauge:
        filters['Multigauge'] = multigauge
    if parameter:
        filters['Parameter'] = parameter

    return model.chart_scatter_plot_data(filters)


class ChartHistogram(JsonAPI):
    pass


@Internal.mount(app=ChartHistogram, path="chart_histogram_plot")
def _mount_app():
    return ChartHistogram()


class ChartHistogramData:
    def chart_histogram_plot_data(self, filters=None):
        parameter = filters.get('Parameter')
        multigauge = filters.get('Multigauge')
        start_date = filters.get('Start Date')
        end_date = filters.get('End Date')

        if None in (parameter, multigauge, start_date, end_date):
            return {'error': 'Please provide all the inputs for the API to work'}

        # SQL query to fetch data
        sql_query = f"""SELECT {parameter}
                        FROM {multigauge}
                        WHERE time_stamp >= '{start_date}'
                        AND time_stamp <= '{end_date}' """

        result = sqlapi.RecordSet2(sql=sql_query)
        print(f"The result from query {len(result)}")

        # Convert result into a list of numeric values
        numeric_values = []
        for item in result:
            value = item.get(parameter)
            if value is not None:
                try:
                    numeric_values.append(float(value))
                except ValueError:
                    continue

            # Create a Pandas DataFrame
            data = pd.DataFrame(numeric_values, columns=[parameter])
            cl = data.mean()
            n = len(data)
            num_bins = math.ceil(math.sqrt(n))

            utl, ltl = get_multigauge_utl_ltl(multigauge, parameter)

            result_list = []
            for idx, row in data.iterrows():
                value = row[0]
                result_entry = {
                    "raw_data": float(value),
                    "bin_count": float(num_bins),
                    "usl": float(utl),
                    "lsl": float(ltl),
                    "cl": float(cl)
                } if idx == 0 else {"raw_data": float(value)}

                result_list.append(result_entry)

            return result_list


@ChartHistogram.path(model=ChartHistogramData, path="")
def _path():
    return ChartHistogramData()


@ChartHistogram.json(model=ChartHistogramData)
def _json(model, request):
    filters = {}

    # Retrieve parameters from the request
    start_date = request.params.get('start_date')
    end_date = request.params.get('end_date')
    multigauge = request.params.get('multigauge')
    parameter = request.params.get('parameter')

    if start_date:
        filters['Start Date'] = start_date
    if end_date:
        filters['End Date'] = end_date
    if multigauge:
        filters['Multigauge'] = multigauge
    if parameter:
        filters['Parameter'] = parameter

    return model.chart_histogram_plot_data(filters)


class ProcessControl(JsonAPI):
    pass


@Internal.mount(app=ProcessControl, path="process_control_data")
def _mount_app():
    return ProcessControl()


# class ProcessControlData:
#     def process_control_data_calc(self, filters=None):
#         parameter = filters.get('Parameter')
#         multigauge = filters.get('Multigauge')
#         start_date = filters.get('Start Date')
#         end_date = filters.get('End Date')
#
#         if parameter is None or multigauge is None or start_date is None or end_date is None:
#             return {'error': 'Please provide all the inputs for the API to work'}
#
#         # SQL query to fetch data
#         sql_query = f"""SELECT {parameter}
#                         FROM {multigauge}
#                         WHERE time_stamp between '{start_date}'
#                         AND '{end_date}' """
#
#         result = sqlapi.RecordSet2(sql=sql_query)
#
#         # Convert result into a list of numeric values
#         numeric_values = []
#         for item in result:
#             value = item.get(parameter)
#             if value is not None:
#                 try:
#                     numeric_values.append(float(value))
#                 except ValueError:
#                     continue
#
#         if not numeric_values:
#             return {'error': 'No valid numeric data found in the given range'}
#
#         # Convert to DataFrame
#         data = pd.DataFrame(numeric_values, columns=[parameter])
#         col_data = data[parameter]
#
#         mean = np.mean(col_data)
#
#         array_data = np.array(col_data)
#         n_per_group = 5
#         n_groups = len(array_data) // n_per_group
#
#         if n_groups > 0:
#             # Reshape data into groups
#             groups = array_data[:n_groups * n_per_group].reshape(n_groups, n_per_group)
#             residuals = []
#
#             # Calculate residuals by subtracting group means from each value
#             for i in range(n_groups):
#                 group_mean = np.mean(groups[i])
#                 for value in groups[i]:
#                     residuals.append(value - group_mean)
#
#             # Pooled standard deviation is the standard deviation of all residuals
#             std_within = np.std(residuals, ddof=len(groups))
#             print(f"Standard deviation within groups (pooled residual): {std_within}")
#         else:
#             # Fallback for insufficient data
#             std_within = np.std(array_data, ddof=1)
#
#         # print(f"Standard deviation within groups: {std_within}")
#         # Compare with the target value
#
#         print("\nTarget std_within value:", 0.006147)
#
#         std_overall = np.std(col_data, ddof=0)
#
#         lsl, usl = get_multigauge_utl_ltl(multigauge, parameter)
#         print("USL:", usl, "LSL:", lsl)
#
#         # Cp / Cpk
#         cp = (usl - lsl) / (6 * std_within)
#         cpu = (usl - mean) / (3 * std_within)
#         cpl = (mean - lsl) / (3 * std_within)
#         cpk = min(cpu, cpl)
#
#         # Pp / Ppk
#         pp = (usl - lsl) / (6 * std_overall)
#         ppu = (usl - mean) / (3 * std_overall)
#         ppl = (mean - lsl) / (3 * std_overall)
#         ppk = min(ppu, ppl)
#
#         # Round values
#         cp = round(cp, 2)
#         cpk = round(cpk, 2)
#         pp = round(pp, 2)
#         ppk = round(ppk, 2)
#
#         print("std within:", std_within, "std overall", std_overall)
#
#         if len(col_data) > 0:
#             within_tolerance = col_data[(col_data >= lsl) & (col_data <= usl)]
#             pist_percentage = (len(within_tolerance) / len(col_data)) * 100
#         else:
#             pist_percentage = 0
#
#         pist_percentage = round(pist_percentage, 5)
#         std_overall = round(std_overall, 5)
#
#         statistics_dict = {
#             'cp': cp,
#             'cpk': cpk,
#             'pp': pp,
#             'ppk': ppk,
#             'pist_percentage': pist_percentage,
#             'std_dev': std_overall,
#         }
#
#         return statistics_dict

class ProcessControlData:
    def process_control_data_calc(self, filters=None):
        parameter = filters.get('Parameter')
        multigauge = filters.get('Multigauge')
        start_date = filters.get('Start Date')
        end_date = filters.get('End Date')

        if parameter is None or multigauge is None or start_date is None or end_date is None:
            return {'error': 'Please provide all the inputs for the API to work'}

        sql_query = f"""SELECT {parameter}
                        FROM {multigauge}
                        WHERE time_stamp between '{start_date}'
                        AND '{end_date}' """

        result = sqlapi.RecordSet2(sql=sql_query)

        numeric_values = []
        for item in result:
            value = item.get(parameter)
            if value is not None:
                try:
                    numeric_values.append(float(value))
                except ValueError:
                    continue

        if not numeric_values:
            return {'error': 'No valid numeric data found in the given range'}

        data = pd.DataFrame(numeric_values, columns=[parameter])
        col_data = data[parameter]

        mean = np.mean(col_data)

        array_data = np.array(col_data)
        n_per_group = 5
        n_groups = len(array_data) // n_per_group

        if n_groups > 0:
            groups = array_data[:n_groups * n_per_group].reshape(n_groups, n_per_group)
            residuals = []
            for i in range(n_groups):
                group_mean = np.mean(groups[i])
                for value in groups[i]:
                    residuals.append(value - group_mean)
            std_within = np.std(residuals, ddof=len(groups))
            print(f"Standard deviation within groups (pooled residual): {std_within}")
        else:
            std_within = np.std(array_data, ddof=1)

        print("\nTarget std_within value:", 0.006147)
        print("mean: " , mean)
        std_overall = np.std(col_data, ddof=0)

        lsl, usl = get_multigauge_utl_ltl(multigauge, parameter)
        print("USL:", usl, "LSL:", lsl)

        cp = (usl - lsl) / (6 * std_within)
        cpu = (usl - mean) / (3 * std_within)
        cpl = (mean - lsl) / (3 * std_within)
        cpk = min(cpu, cpl)

        pp = (usl - lsl) / (6 * std_overall)
        ppu = (usl - mean) / (3 * std_overall)
        ppl = (mean - lsl) / (3 * std_overall)
        ppk = min(ppu, ppl)

        cp = round(cp, 2)
        cpk = round(cpk, 2)
        pp = round(pp, 2)
        ppk = round(ppk, 2)

        print("std within:", std_within, "std overall", std_overall)

        if len(col_data) > 0:
            within_tolerance = col_data[(col_data >= lsl) & (col_data <= usl)]
            pist_percentage = (len(within_tolerance) / len(col_data)) * 100
        else:
            pist_percentage = 0

        pist_percentage = round(pist_percentage, 5)
        std_overall = round(std_overall, 5)

        statistics_dict = {
            'cp': cp,
            'cpk': cpk,
            'pp': pp,
            'ppk': ppk,
            'pist_percentage': pist_percentage,
            'std_dev': std_overall,
        }

        return statistics_dict
@ProcessControl.path(model=ProcessControlData, path="")
def _path():
    return ProcessControlData()


@ProcessControl.json(model=ProcessControlData)
def _json(model, request):
    filters = {}

    # Retrieve parameters from the request
    start_date = request.params.get('start_date')
    end_date = request.params.get('end_date')
    multigauge = request.params.get('multigauge')
    parameter = request.params.get('parameter')

    if start_date:
        filters['Start Date'] = start_date
    if end_date:
        filters['End Date'] = end_date
    if multigauge:
        filters['Multigauge'] = multigauge
    if parameter:
        filters['Parameter'] = parameter

    return model.process_control_data_calc(filters)


class ChartIMR(JsonAPI):
    pass


@Internal.mount(app=ChartIMR, path="new_chart_imr")
def _mount_app():
    return ChartIMR()


class ChartIMRData:
    def chart_imr_data(self, filters=None):
        parameter = filters.get('Parameter')
        multigauge = filters.get('Multigauge')
        start_date = filters.get('Start Date')
        end_date = filters.get('End Date')

        if parameter is None or multigauge is None or start_date is None or end_date is None:
            return {'error': 'Please provide all the inputs for the API to work'}
        else:
            sql_query = f"""SELECT {parameter}, part_nbr
                            FROM {multigauge}
                            WHERE time_stamp >= '{start_date}'
                            AND time_stamp <= '{end_date}' """

            result = sqlapi.RecordSet2(sql=sql_query)

            numeric_values = []
            part_ids = []  # Create a separate list to track part IDs

            for item in result:
                value = item.get(parameter)
                part_id = item.get('part_nbr')

                # Fallback if 'part_nbr' not directly present
                if part_id is None:
                    if isinstance(item, dict):
                        part_id = item.get('PART_NBR') or item.get('Part_Nbr')
                    elif hasattr(item, 'part_nbr'):
                        part_id = getattr(item, 'part_nbr')

                # Skip if value is missing or part_id is invalid
                if value is None or part_id is None or not str(part_id).startswith('P'):
                    continue

                try:
                    numeric_value = float(value)
                    numeric_values.append(numeric_value)
                    part_ids.append(part_id)  # Store only valid part_id
                except ValueError:
                    continue

            # Create DataFrame with both parameter values and part IDs
            data = pd.DataFrame({
                parameter: numeric_values,
                'part_id': part_ids
            })

            imr = data[parameter].mean()
            imr_mean = imr

            r = data[parameter].diff().abs()
            r_mean = float(r.iloc[1:].mean())

            A2 = 2.66

            ucl_i = imr_mean + (A2 * r_mean)
            lcl_imr = imr_mean - (A2 * r_mean)

            ucl_mr = 3.27 * r_mean
            lcl_mr = 0

            utl, ltl = get_multigauge_utl_ltl(multigauge, parameter)

            result_list = []
            for idx, row in data.iterrows():
                d1_value = row[parameter]
                mr_value = float(r.iloc[idx]) if idx > 0 else None
                current_part_id = row['part_id']  # Get part_id from DataFrame

                if idx == 0:
                    result_entry = {
                        "imr": d1_value,
                        "imr_mean": np.floor(imr_mean * 1000) / 1000,
                        "mr": mr_value,
                        "mr_mean": np.floor(r_mean * 1000) / 1000,
                        "ucl_imr": np.floor(ucl_i * 1000) / 1000,
                        "lcl_imr": np.floor(lcl_imr * 1000) / 1000,
                        "ucl_mr": np.floor(ucl_mr * 1000) / 1000,
                        "lcl_mr": np.floor(lcl_mr * 1000) / 1000,
                        "usl_imr": np.floor(utl * 1000) / 1000,
                        "lsl_imr": np.floor(ltl * 1000) / 1000,
                        "part_id": current_part_id
                    }
                else:
                    result_entry = {
                        "imr": d1_value,
                        "mr": mr_value,
                        "part_id": current_part_id
                    }

                result_list.append(result_entry)

            return result_list


@ChartIMR.path(model=ChartIMRData, path="")
def _path():
    return ChartIMRData()


@ChartIMR.json(model=ChartIMRData)
def _json(model, request):
    filters = {}

    start_date = request.params.get('start_date')
    end_date = request.params.get('end_date')
    multigauge = request.params.get('multigauge')
    parameter = request.params.get('parameter')

    if start_date:
        filters['Start Date'] = start_date
    if end_date:
        filters['End Date'] = end_date
    if multigauge:
        filters['Multigauge'] = multigauge
    if parameter:
        filters['Parameter'] = parameter

    return model.chart_imr_data(filters)


class NewHistogramPlot(JsonAPI):
    pass


@Internal.mount(app=NewHistogramPlot, path="new_chart_histogram_plot")
def _mount_app():
    return NewHistogramPlot()


class NewHistogramPlotData:
    def new_chart_histogram_plot_data(self, filters=None):
        parameter = filters.get('Parameter')
        multigauge = filters.get('Multigauge')
        start_date = filters.get('Start Date')
        end_date = filters.get('End Date')

        if None in (parameter, multigauge, start_date, end_date):
            return {'error': 'Please provide all the inputs for the API to work'}

        sql_query = f"""SELECT {parameter}
                        FROM {multigauge}
                        WHERE time_stamp >= '{start_date}'
                        AND time_stamp <= '{end_date}' """

        result = sqlapi.RecordSet2(sql=sql_query)
        # print(f"The result from query {len(result)}")

        # for record in result:
        #     print(record['d1'])

        numeric_values = []
        for item in result:
            value = item.get(parameter)
            if value is not None:
                try:
                    numeric_values.append(float(value))
                except ValueError:
                    continue

        if not numeric_values:
            return {'error': 'No valid numerical data found'}

        data = np.array(numeric_values)
        mean = np.mean(data)
        std_dev = np.std(data)

        num_bins = math.ceil(math.sqrt(len(data)))

        hist_values, bin_edges = np.histogram(data, bins=num_bins, density=True)

        x = np.linspace(min(data), max(data), 100)
        y = norm.pdf(x, mean, std_dev)

        utl, ltl = get_multigauge_utl_ltl(multigauge, parameter)

        result_list = []

        for idx, value in enumerate(data):
            entry = {
                "hist_bin_edges": float(bin_edges[idx]) if idx < len(bin_edges) else None,
                "hist_values": float(hist_values[idx]) if idx < len(hist_values) else None,
                "bell_curve_x": float(x[idx]) if idx < len(x) else None,
                "bell_curve_y": float(y[idx]) if idx < len(y) else None
            }

            if idx == 0:
                entry.update({
                    "usl": round(utl, 3),
                    "lsl": round(ltl, 3),
                    "cl": round(mean, 3),
                })

            result_list.append(entry)

        print(f"Returning {len(result_list)} values in result list.")
        return result_list


@NewHistogramPlot.path(model=NewHistogramPlotData, path="")
def _path():
    return NewHistogramPlotData()


@NewHistogramPlot.json(model=NewHistogramPlotData)
def _json(model, request):
    filters = {}

    start_date = request.params.get('start_date')
    end_date = request.params.get('end_date')
    multigauge = request.params.get('multigauge')
    parameter = request.params.get('parameter')

    if start_date:
        filters['Start Date'] = start_date
    if end_date:
        filters['End Date'] = end_date
    if multigauge:
        filters['Multigauge'] = multigauge
    if parameter:
        filters['Parameter'] = parameter

    return model.new_chart_histogram_plot_data(filters)
