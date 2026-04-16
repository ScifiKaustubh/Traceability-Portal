# #!/usr/bin/env python
# # -*- mode: python; coding: utf-8 -*-
# #
# # Copyright (C) 1990 - 2024 CONTACT Software GmbH
# # All rights reserved.
# # http://www.contact.de/
#
# """
# DOCUMENTATION
# """
#
# __docformat__ = "restructuredtext en"
# __revision__ = "$Id: rest.py 2024-12-26 jna$"
#
# from cs.platform.web import JsonAPI
# from cs.platform.web.root import Internal
# from datetime import datetime
# import csv
# import numpy as np
# import pandas as pd
#
# tolerance_intermediate_cols = {
#     'fHb L1': (-13, -1),
#     'fHb R1': (-5, 7),
#     'fHb L2': (-13, -1),
#     'fHb R2': (-5, 7),
#     'fHb L3': (-13, -1),
#     'fHb R3': (-5, 7),
#     'fHb L4': (-13, -1),
#     'fHb R4': (-5, 7),
#     'fHbm L': (-13, -1),
#     'fHbm R': (-5, 7),
#     'fHb L max': (-13, -1),
#     'fHb R max': (-5, 7),
#     'fHb L min': (-13, -1),
#     'fHb R min': (-5, 7),
#     'Fb L1': (0, 8),
#     'Fb R1': (0, 8),
#     'Fb L2': (0, 8),
#     'Fb R2': (0, 8),
#     'Fb L3': (0, 8),
#     'Fb R3': (0, 8),
#     'Fb L4': (0, 8),
#     'Fb R4': (0, 8),
#     'Fb m L': (0, 8),
#     'Fb m R': (0, 8),
#     'Fb L max': (0, 8),
#     'Fb R max': (0, 8),
#     'Fb L min': (0, 8),
#     'Fb R min': (0, 8),
#     'ffb L1': (0, 4),
#     'ffb R1': (0, 4),
#     'ffb L2': (0, 4),
#     'ffb R2': (0, 4),
#     'ffb L3': (0, 4),
#     'ffb R3': (0, 4),
#     'ffb L4': (0, 4),
#     'ffb R4': (0, 4),
#     'ffbm L': (0, 4),
#     'ffbm R': (0, 4),
#     'ffb L max': (0, 4),
#     'ffb R max': (0, 4),
#     'ffb L min': (0, 4),
#     'ffb R min': (0, 4),
#     'Cb L1': (11, 15),
#     'Cb R1': (9, 13),
#     'Cb L2': (11, 15),
#     'Cb R2': (9, 13),
#     'Cb L3': (11, 15),
#     'Cb R3': (9, 13),
#     'Cb L4': (11, 15),
#     'Cb R4': (9, 13),
#     'Cbm L': (11, 15),
#     'Cbm R': (9, 13),
#     'Cb L max': (11, 15),
#     'Cb R max': (9, 13),
#     'Cb L min': (11, 15),
#     'Cb R min': (9, 13),
#     'fHa L1': (-4, 4),
#     'fHa R1': (-4, 4),
#     'fHa L2': (-4, 4),
#     'fHa R2': (-4, 4),
#     'fHa L3': (-4, 4),
#     'fHa R3': (-4, 4),
#     'fHa L4': (-4, 4),
#     'fHa R4': (-4, 4),
#     'fHam L': (-4, 4),
#     'fHam R': (-4, 4),
#     'fHa L max': (-4, 4),
#     'fHa R max': (-4, 4),
#     'fHa L min': (-4, 4),
#     'fHa R min': (-4, 4),
#     'Fa L1': (0, 6),
#     'Fa R1': (0, 6),
#     'Fa L2': (0, 6),
#     'Fa R2': (0, 6),
#     'Fa L3': (0, 6),
#     'Fa R3': (0, 6),
#     'Fa L4': (0, 6),
#     'Fa R4': (0, 6),
#     'Fa m L': (0, 6),
#     'Fa m R': (0, 6),
#     'Fa L max': (0, 6),
#     'Fa R max': (0, 6),
#     'Fa L min': (0, 6),
#     'Fa R min': (0, 6),
#     'ffa L1': (0, 3.5),
#     'ffa R1': (0, 3.5),
#     'ffa L2': (0, 3.5),
#     'ffa R2': (0, 3.5),
#     'ffa L3': (0, 3.5),
#     'ffa R3': (0, 3.5),
#     'ffa L4': (0, 3.5),
#     'ffa R4': (0, 3.5),
#     'ffam L': (0, 3.5),
#     'ffam R': (0, 3.5),
#     'ffa L max': (0, 3.5),
#     'ffa R max': (0, 3.5),
#     'ffa L min': (0, 3.5),
#     'ffa R min': (0, 3.5),
#     'Ca L1': (0, 4),
#     'Ca R1': (0, 4),
#     'Ca L2': (0, 4),
#     'Ca R2': (0, 4),
#     'Ca L3': (0, 4),
#     'Ca R3': (0, 4),
#     'Ca L4': (0, 4),
#     'Ca R4': (0, 4),
#     'Cam L': (0, 4),
#     'Cam R': (0, 4),
#     'Ca L max': (0, 4),
#     'Ca R max': (0, 4),
#     'Ca L min': (0, 4),
#     'Ca R min': (0, 4),
#     'fKo L1': (-7, -1),
#     'fKo R1': (-7, -1),
#     'fKo L2': (-7, -1),
#     'fKo R2': (-7, -1),
#     'fKo L3': (-7, -1),
#     'fKo R3': (-7, -1),
#     'fKo L4': (-7, -1),
#     'fKo R4': (-7, -1),
#     'fKo m L': (-7, -1),
#     'fKo m R': (-7, -1),
#     'fKo L max': (-7, -1),
#     'fKo R max': (-7, -1),
#     'fKo L min': (-7, -1),
#     'fKo R min': (-7, -1),
#     'Fuß m': (171.1, 171.3),
#     'Fuß max': (171.1, 171.3),
#     'Fuß min': (171.1, 171.3),
#     'Kopf m': (179.56, 179.76),
#     'Kopf max': (179.56, 179.76),
#     'Kopf min': (179.56, 179.76),
#     'Fp L': (0, 35),
#     'Fp R': (0, 35),
#     'Fr': (0, 15),
#     'MdK': (181.305, 181.335),
#     'MdKmin': (181.305, 181.335),
#     'MdKmax': (181.305, 181.335),
# }
#
# tolerance_input_cols = {
#     'fHb L1': (-8, 2),
#     'fHb R1': (0, 10),
#     'fHb L2': (-8, 2),
#     'fHb R2': (0, 10),
#     'fHb L3': (-8, 2),
#     'fHb R3': (0, 10),
#     'fHb L4': (-8, 2),
#     'fHb R4': (0, 10),
#     'fHbm L': (-8, 2),
#     'fHbm R': (0, 10),
#     'fHb L max': (-8, 2),
#     'fHb R max': (0, 10),
#     'fHb L min': (-8, 2),
#     'fHb R min': (0, 10),
#     'Fb L1': (0, 8),
#     'Fb R1': (0, 8),
#     'Fb L2': (0, 8),
#     'Fb R2': (0, 8),
#     'Fb L3': (0, 8),
#     'Fb R3': (0, 8),
#     'Fb L4': (0, 8),
#     'Fb R4': (0, 8),
#     'Fb m L': (0, 8),
#     'Fb m R': (0, 8),
#     'Fb L max': (0, 8),
#     'Fb R max': (0, 8),
#     'Fb L min': (0, 8),
#     'Fb R min': (0, 8),
#     'ffb L1': (0, 4),
#     'ffb R1': (0, 4),
#     'ffb L2': (0, 4),
#     'ffb R2': (0, 4),
#     'ffb L3': (0, 4),
#     'ffb R3': (0, 4),
#     'ffb L4': (0, 4),
#     'ffb R4': (0, 4),
#     'ffbm L': (0, 4),
#     'ffbm R': (0, 4),
#     'ffb L max': (0, 4),
#     'ffb R max': (0, 4),
#     'ffb L min': (0, 4),
#     'ffb R min': (0, 4),
#     'Cb L1': (2, 6),
#     'Cb R1': (1, 5),
#     'Cb L2': (2, 6),
#     'Cb R2': (1, 5),
#     'Cb L3': (2, 6),
#     'Cb R3': (1, 5),
#     'Cb L4': (2, 6),
#     'Cb R4': (1, 5),
#     'Cbm L': (2, 6),
#     'Cbm R': (1, 5),
#     'Cb L max': (2, 6),
#     'Cb R max': (1, 5),
#     'Cb L min': (2, 6),
#     'Cb R min': (1, 5),
#     'fHa L1': (-4, 4),
#     'fHa R1': (-4, 4),
#     'fHa L2': (-4, 4),
#     'fHa R2': (-4, 4),
#     'fHa L3': (-4, 4),
#     'fHa R3': (-4, 4),
#     'fHa L4': (-4, 4),
#     'fHa R4': (-4, 4),
#     'fHam L': (-4, 4),
#     'fHam R': (-4, 4),
#     'fHa L max': (-4, 4),
#     'fHa R max': (-4, 4),
#     'fHa L min': (-4, 4),
#     'fHa R min': (-4, 4),
#     'Fa L1': (0, 6),
#     'Fa R1': (0, 6),
#     'Fa L2': (0, 6),
#     'Fa R2': (0, 6),
#     'Fa L3': (0, 6),
#     'Fa R3': (0, 6),
#     'Fa L4': (0, 6),
#     'Fa R4': (0, 6),
#     'Fa m L': (0, 6),
#     'Fa m R': (0, 6),
#     'Fa L max': (0, 6),
#     'Fa R max': (0, 6),
#     'Fa L min': (0, 6),
#     'Fa R min': (0, 6),
#     'ffa L1': (0, 3.5),
#     'ffa R1': (0, 3.5),
#     'ffa L2': (0, 3.5),
#     'ffa R2': (0, 3.5),
#     'ffa L3': (0, 3.5),
#     'ffa R3': (0, 3.5),
#     'ffa L4': (0, 3.5),
#     'ffa R4': (0, 3.5),
#     'ffam L': (0, 3.5),
#     'ffam R': (0, 3.5),
#     'ffa L max': (0, 3.5),
#     'ffa R max': (0, 3.5),
#     'ffa L min': (0, 3.5),
#     'ffa R min': (0, 3.5),
#     'Ca L1': (0, 4),
#     'Ca R1': (0, 4),
#     'Ca L2': (0, 4),
#     'Ca R2': (0, 4),
#     'Ca L3': (0, 4),
#     'Ca R3': (0, 4),
#     'Ca L4': (0, 4),
#     'Ca R4': (0, 4),
#     'Cam L': (0, 4),
#     'Cam R': (0, 4),
#     'Ca L max': (0, 4),
#     'Ca R max': (0, 4),
#     'Ca L min': (0, 4),
#     'Ca R min': (0, 4),
#     'fKo L1': (-6, 0),
#     'fKo R1': (-6, 0),
#     'fKo L2': (-6, 0),
#     'fKo R2': (-6, 0),
#     'fKo L3': (-6, 0),
#     'fKo R3': (-6, 0),
#     'fKo L4': (-6, 0),
#     'fKo R4': (-6, 0),
#     'fKo m L': (-6, 0),
#     'fKo m R': (-6, 0),
#     'fKo L max': (-6, 0),
#     'fKo R max': (-6, 0),
#     'fKo L min': (-6, 0),
#     'fKo R min': (-6, 0),
#     'Fuß m': (42.93, 43.13),
#     'Fuß max': (42.93, 43.13),
#     'Fuß min': (42.93, 43.13),
#     'Kopf m': (51.39, 51.59),
#     'Kopf max': (51.39, 51.59),
#     'Kopf min': (51.39, 51.59),
#     'Fp L': (0, 24),
#     'Fp R': (0, 24),
#     'Fr': (0, 10),
#     'MdK': (52.637, 52.667),
#     'MdKmin': (52.637, 52.667),
#     'MdKmax': (52.637, 52.667),
# }
#
# tolerance_output_cols = {
#     'fHb L1': (-0.8, 5.2),
#     'fHb R1': (-3.2, 0.8),
#     'fHb L2': (-0.8, 5.2),
#     'fHb R2': (-3.2, 0.8),
#     'fHb L3': (-0.8, 5.2),
#     'fHb R3': (-3.2, 0.8),
#     'fHb L4': (-0.8, 5.2),
#     'fHb R4': (-3.2, 0.8),
#     'fHbm L': (-0.8, 5.2),
#     'fHbm R': (-3.2, 0.8),
#     'fHb L max': (-0.8, 5.2),
#     'fHb R max': (-3.2, 0.8),
#     'fHb L min': (-0.8, 5.2),
#     'fHb R min': (-3.2, 0.8),
#     'Fb L1': (0, 8),
#     'Fb R1': (0, 8),
#     'Fb L2': (0, 8),
#     'Fb R2': (0, 8),
#     'Fb L3': (0, 8),
#     'Fb R3': (0, 8),
#     'Fb L4': (0, 8),
#     'Fb R4': (0, 8),
#     'Fb m L': (0, 8),
#     'Fb m R': (0, 8),
#     'Fb L max': (0, 8),
#     'Fb R max': (0, 8),
#     'Fb L min': (0, 8),
#     'Fb R min': (0, 8),
#     'ffb L1': (0, 4),
#     'ffb R1': (0, 4),
#     'ffb L2': (0, 4),
#     'ffb R2': (0, 4),
#     'ffb L3': (0, 4),
#     'ffb R3': (0, 4),
#     'ffb L4': (0, 4),
#     'ffb R4': (0, 4),
#     'ffbm L': (0, 4),
#     'ffbm R': (0, 4),
#     'ffb L max': (0, 4),
#     'ffb R max': (0, 4),
#     'ffb L min': (0, 4),
#     'ffb R min': (0, 4),
#     'Cb L1': (0, 3),
#     'Cb R1': (0, 3),
#     'Cb L2': (0, 3),
#     'Cb R2': (0, 3),
#     'Cb L3': (0, 3),
#     'Cb R3': (0, 3),
#     'Cb L4': (0, 3),
#     'Cb R4': (0, 3),
#     'Cbm L': (0, 3),
#     'Cbm R': (0, 3),
#     'Cb L max': (0, 3),
#     'Cb R max': (0, 3),
#     'Cb L min': (0, 3),
#     'Cb R min': (0, 3),
#     'fHa L1': (-4, 4),
#     'fHa R1': (-4, 4),
#     'fHa L2': (-4, 4),
#     'fHa R2': (-4, 4),
#     'fHa L3': (-4, 4),
#     'fHa R3': (-4, 4),
#     'fHa L4': (-4, 4),
#     'fHa R4': (-4, 4),
#     'fHam L': (-4, 4),
#     'fHam R': (-4, 4),
#     'fHa L max': (-4, 4),
#     'fHa R max': (-4, 4),
#     'fHa L min': (-4, 4),
#     'fHa R min': (-4, 4),
#     'Fa L1': (0, 6),
#     'Fa R1': (0, 6),
#     'Fa L2': (0, 6),
#     'Fa R2': (0, 6),
#     'Fa L3': (0, 6),
#     'Fa R3': (0, 6),
#     'Fa L4': (0, 6),
#     'Fa R4': (0, 6),
#     'Fa m L': (0, 6),
#     'Fa m R': (0, 6),
#     'Fa L max': (0, 6),
#     'Fa R max': (0, 6),
#     'Fa L min': (0, 6),
#     'Fa R min': (0, 6),
#     'ffa L1': (0, 3.5),
#     'ffa R1': (0, 3.5),
#     'ffa L2': (0, 3.5),
#     'ffa R2': (0, 3.5),
#     'ffa L3': (0, 3.5),
#     'ffa R3': (0, 3.5),
#     'ffa L4': (0, 3.5),
#     'ffa R4': (0, 3.5),
#     'ffam L': (0, 3.5),
#     'ffam R': (0, 3.5),
#     'ffa L max': (0, 3.5),
#     'ffa R max': (0, 3.5),
#     'ffa L min': (0, 3.5),
#     'ffa R min': (0, 3.5),
#     'Ca L1': (0, 4),
#     'Ca R1': (0, 4),
#     'Ca L2': (0, 4),
#     'Ca R2': (0, 4),
#     'Ca L3': (0, 4),
#     'Ca R3': (0, 4),
#     'Ca L4': (0, 4),
#     'Ca R4': (0, 4),
#     'Cam L': (0, 4),
#     'Cam R': (0, 4),
#     'Ca L max': (0, 4),
#     'Ca R max': (0, 4),
#     'Ca L min': (0, 4),
#     'Ca R min': (0, 4),
#     'fKo L1': (-10, -4),
#     'fKo R1': (-10, -4),
#     'fKo L2': (-10, -4),
#     'fKo R2': (-10, -4),
#     'fKo L3': (-10, -4),
#     'fKo R3': (-10, -4),
#     'fKo L4': (-10, -4),
#     'fKo R4': (-10, -4),
#     'fKo m L': (-10, -4),
#     'fKo m R': (-10, -4),
#     'fKo L max': (-10, -4),
#     'fKo R max': (-10, -4),
#     'fKo L min': (-10, -4),
#     'fKo R min': (-10, -4),
#     'Fuß m': (58.33, 58.53),
#     'Fuß max': (58.33, 58.53),
#     'Fuß min': (58.33, 58.53),
#     'Kopf m': (71.64, 71.84),
#     'Kopf max': (71.64, 71.84),
#     'Kopf min': (71.64, 71.84),
#     'Fp L': (0, 27),
#     'Fp R': (0, 27),
#     'Fr': (0, 15),
#     'MdK': (74.117, 74.16),
#     'MdKmin': (74.117, 74.16),
#     'MdKmax': (74.117, 74.16),
# }
#
# tolerance_w68_output_cols = {
#     'fHb L1': (-0.8, 5.2),
#     'fHb R1': (-3.2, 0.8),
#     'fHb L2': (-0.8, 5.2),
#     'fHb R2': (-3.2, 0.8),
#     'fHb L3': (-0.8, 5.2),
#     'fHb R3': (-3.2, 0.8),
#     'fHb L4': (-0.8, 5.2),
#     'fHb R4': (-3.2, 0.8),
#     'fHbm L': (-0.8, 5.2),
#     'fHbm R': (-3.2, 0.8),
#     'fHb L max': (-0.8, 5.2),
#     'fHb R max': (-3.2, 0.8),
#     'fHb L min': (-0.8, 5.2),
#     'fHb R min': (-3.2, 0.8),
#     'Fb L1': (0, 8),
#     'Fb R1': (0, 8),
#     'Fb L2': (0, 8),
#     'Fb R2': (0, 8),
#     'Fb L3': (0, 8),
#     'Fb R3': (0, 8),
#     'Fb L4': (0, 8),
#     'Fb R4': (0, 8),
#     'Fb m L': (0, 8),
#     'Fb m R': (0, 8),
#     'Fb L max': (0, 8),
#     'Fb R max': (0, 8),
#     'Fb L min': (0, 8),
#     'Fb R min': (0, 8),
#     'ffb L1': (0, 4),
#     'ffb R1': (0, 4),
#     'ffb L2': (0, 4),
#     'ffb R2': (0, 4),
#     'ffb L3': (0, 4),
#     'ffb R3': (0, 4),
#     'ffb L4': (0, 4),
#     'ffb R4': (0, 4),
#     'ffbm L': (0, 4),
#     'ffbm R': (0, 4),
#     'ffb L max': (0, 4),
#     'ffb R max': (0, 4),
#     'ffb L min': (0, 4),
#     'ffb R min': (0, 4),
#     'Cb L1': (0, 3),
#     'Cb R1': (0, 3),
#     'Cb L2': (0, 3),
#     'Cb R2': (0, 3),
#     'Cb L3': (0, 3),
#     'Cb R3': (0, 3),
#     'Cb L4': (0, 3),
#     'Cb R4': (0, 3),
#     'Cbm L': (0, 3),
#     'Cbm R': (0, 3),
#     'Cb L max': (0, 3),
#     'Cb R max': (0, 3),
#     'Cb L min': (0, 3),
#     'Cb R min': (0, 3),
#     'fHa L1': (-4, 4),
#     'fHa R1': (-4, 4),
#     'fHa L2': (-4, 4),
#     'fHa R2': (-4, 4),
#     'fHa L3': (-4, 4),
#     'fHa R3': (-4, 4),
#     'fHa L4': (-4, 4),
#     'fHa R4': (-4, 4),
#     'fHam L': (-4, 4),
#     'fHam R': (-4, 4),
#     'fHa L max': (-4, 4),
#     'fHa R max': (-4, 4),
#     'fHa L min': (-4, 4),
#     'fHa R min': (-4, 4),
#     'Fa L1': (0, 6),
#     'Fa R1': (0, 6),
#     'Fa L2': (0, 6),
#     'Fa R2': (0, 6),
#     'Fa L3': (0, 6),
#     'Fa R3': (0, 6),
#     'Fa L4': (0, 6),
#     'Fa R4': (0, 6),
#     'Fa m L': (0, 6),
#     'Fa m R': (0, 6),
#     'Fa L max': (0, 6),
#     'Fa R max': (0, 6),
#     'Fa L min': (0, 6),
#     'Fa R min': (0, 6),
#     'ffa L1': (0, 3.5),
#     'ffa R1': (0, 3.5),
#     'ffa L2': (0, 3.5),
#     'ffa R2': (0, 3.5),
#     'ffa L3': (0, 3.5),
#     'ffa R3': (0, 3.5),
#     'ffa L4': (0, 3.5),
#     'ffa R4': (0, 3.5),
#     'ffam L': (0, 3.5),
#     'ffam R': (0, 3.5),
#     'ffa L max': (0, 3.5),
#     'ffa R max': (0, 3.5),
#     'ffa L min': (0, 3.5),
#     'ffa R min': (0, 3.5),
#     'Ca L1': (0, 4),
#     'Ca R1': (0, 4),
#     'Ca L2': (0, 4),
#     'Ca R2': (0, 4),
#     'Ca L3': (0, 4),
#     'Ca R3': (0, 4),
#     'Ca L4': (0, 4),
#     'Ca R4': (0, 4),
#     'Cam L': (0, 4),
#     'Cam R': (0, 4),
#     'Ca L max': (0, 4),
#     'Ca R max': (0, 4),
#     'Ca L min': (0, 4),
#     'Ca R min': (0, 4),
#     'fKo L1': (-10, -4),
#     'fKo R1': (-10, -4),
#     'fKo L2': (-10, -4),
#     'fKo R2': (-10, -4),
#     'fKo L3': (-10, -4),
#     'fKo R3': (-10, -4),
#     'fKo L4': (-10, -4),
#     'fKo R4': (-10, -4),
#     'fKo m L': (-10, -4),
#     'fKo m R': (-10, -4),
#     'fKo L max': (-10, -4),
#     'fKo R max': (-10, -4),
#     'fKo L min': (-10, -4),
#     'fKo R min': (-10, -4),
#     'Fp L': (0, 27),
#     'Fp R': (0, 27),
#     'Fr': (0, 15),
#     'MdK': (74.117, 74.16),
#     'MdKmin': (74.117, 74.16),
#     'MdKmax': (74.117, 74.16),
# }
#
# # ── FIX 1: KLB01 folder names lowercase (assembly, input_pinion, output_pinion) ──
#
# # KLB01 - Intermediate Gear
# intermediate_gear_D_KLB01 = r"D:\gmm_files\KLB01\assembly\E_1921821_00_D_INTM_110T_P.csv"
# intermediate_gear_F_KLB01 = r"D:\gmm_files\KLB01\assembly\E_1921821_00_F_INTM_110T_P.csv"
# intermediate_gear_H_KLB01 = r"D:\gmm_files\KLB01\assembly\E_1921821_00_H_INTM_110T_150_P.csv"
# intermediate_gear_I_KLB01 = r"D:\gmm_files\KLB01\assembly\E_1921821_00_I_INTM_110T_400_P.csv"
# intermediate_gear_B_KLB01 = r"D:\gmm_files\KLB01\assembly\E_1941821_00_B_INTM_110T_P.csv"
#
# # KLB02 - Intermediate Gear
# intermediate_gear_D_KLB02 = r"D:\gmm_files\KLB02\assembly\E_1921821_00_D_INTM_110T_P.csv"
# intermediate_gear_F_KLB02 = r"D:\gmm_files\KLB02\assembly\E_1921821_00_F_INTM_110T_P.csv"
# intermediate_gear_I_KLB02 = r"D:\gmm_files\KLB02\assembly\E_1921821_00_I_INTM_110T_400_P.csv"
# intermediate_gear_B_KLB02 = r"D:\gmm_files\KLB02\assembly\E_1941821_00_B_INTM_110T_P.csv"
#
# # KLB03 - Intermediate Gear
# intermediate_gear_D_KLB03 = r"D:\gmm_files\KLB03\assembly\E_1921821_00_D_INTM_110T_P.csv"
# intermediate_gear_F_KLB03 = r"D:\gmm_files\KLB03\assembly\E_1921821_00_F_INTM_110T_P.csv"
# intermediate_gear_H_KLB03 = r"D:\gmm_files\KLB03\assembly\E_1921821_00_H_INTM_110T_150 P.csv"
# intermediate_gear_B_KLB03 = r"D:\gmm_files\KLB03\assembly\E_1941821_00_B_INTM_110T_P.csv"
#
# # KLB01 - Input Pinion
# input_pinion_E_KLB01 = r"D:\gmm_files\KLB01\input_pinion\E_E.1_INPTPINON_C1XM_29T_LH_P.csv"
# input_pinion_F_KLB01 = r"D:\gmm_files\KLB01\input_pinion\E_F.1_INPTPINON_C1XM_29T_LH_F.csv"
# input_pinion_G_KLB01 = r"D:\gmm_files\KLB01\input_pinion\E_G.1_INPTPINON_C1XM_29T_LH_P.csv"
# input_pinion_B_KLB01 = r"D:\gmm_files\KLB01\input_pinion\E_B.1_INPTPINON_C2IM_29T_RH_P.csv"
#
# # KLB02 - Input Pinion
# input_pinion_D_KLB02 = r"D:\gmm_files\KLB02\input_pinion\E_D.1_INPTPINON_C1XM_29T_LH_P.csv"
# input_pinion_E_KLB02 = r"D:\gmm_files\KLB02\input_pinion\E_E.1_INPTPINON_C1XM_29T_LH_P.csv"
# input_pinion_B_KLB02 = r"D:\gmm_files\KLB02\input_pinion\E_B.1_INPTPINON_C2IM_29T_RH_P.csv"
#
# # KLB03 - Input Pinion
# input_pinion_E_KLB03 = r"D:\gmm_files\KLB03\input_pinion\E_E.1_INPTPINON_C1XM_29T_LH_P.csv"
# input_pinion_F_KLB03 = r"D:\gmm_files\KLB03\input_pinion\E_F.1_INPTPINON_C1XM_29T_LH_F.csv"
# input_pinion_B_KLB03 = r"D:\gmm_files\KLB03\input_pinion\E_B.1_INPTPINON_C2IM_29T_RH_P.csv"
#
# # KLB01 - Output Pinion
# output_pinion_D_KLB01 = r"D:\gmm_files\KLB01\output_pinion\E_1921823_00_D_25T_RH_200 N_P.csv"
# output_pinion_C_KLB01 = r"D:\gmm_files\KLB01\output_pinion\EVEREST_OUTPUTPN_CIXM_25T_RH_P.csv"
# output_pinion_A_KLB01 = r"D:\gmm_files\KLB01\output_pinion\EVEREST_OUTPUTPN_C2IM_25T_LH_P.csv"
#
# # KLB02 - Output Pinion
# output_pinion_C_KLB02 = r"D:\gmm_files\KLB02\output_pinion\EVEREST_OUTPUTPN_CIXM_25T_RH_P.csv"
# output_pinion_A_KLB02 = r"D:\gmm_files\KLB02\output_pinion\EVEREST_OUTPUTPN_C2IM_25T_LH_P.csv"
#
# # KLB03 - Output Pinion
# output_pinion_C_KLB03 = r"D:\gmm_files\KLB03\output_pinion\EVEREST_OUTPUTPN_CIXM_25T_RH_P.csv"
# output_pinion_A_KLB03 = r"D:\gmm_files\KLB03\output_pinion\EVEREST_OUTPUTPN_C2IM_25T_LH_P.csv"
# w68_output_pinion_C_KLB03 = r"A:\KLB03\W68_ASY_INTERM_SFTMAC3.0_33T_F.csv"
#
#
# def load_col_txt_file():
#     column_mapping = ['Order No.', 'Date', 'fHb L1', 'fHb R1', 'fHb L2', 'fHb R2',
#                       'fHb L3', 'fHb R3', 'fHb L4', 'fHb R4', 'fHbm L', 'fHbm R',
#                       'fHb L max', 'fHb R max', 'fHb L min', 'fHb R min', 'Fb L1', 'Fb R1',
#                       'Fb L2', 'Fb R2', 'Fb L3', 'Fb R3', 'Fb L4', 'Fb R4', 'Fb m L',
#                       'Fb m R', 'Fb L max', 'Fb R max', 'Fb L min', 'Fb R min', 'ffb L1',
#                       'ffb R1', 'ffb L2', 'ffb R2', 'ffb L3', 'ffb R3', 'ffb L4', 'ffb R4',
#                       'ffbm L', 'ffbm R', 'ffb L max', 'ffb R max', 'ffb L min', 'ffb R min',
#                       'Cb L1', 'Cb R1', 'Cb L2', 'Cb R2', 'Cb L3', 'Cb R3', 'Cb L4', 'Cb R4',
#                       'Cbm L', 'Cbm R', 'Cb L max', 'Cb R max', 'Cb L min', 'Cb R min',
#                       'fHa L1', 'fHa R1', 'fHa L2', 'fHa R2', 'fHa L3', 'fHa R3', 'fHa L4',
#                       'fHa R4', 'fHam L', 'fHam R', 'fHa L max', 'fHa R max', 'fHa L min',
#                       'fHa R min', 'Fa L1', 'Fa R1', 'Fa L2', 'Fa R2', 'Fa L3', 'Fa R3',
#                       'Fa L4', 'Fa R4', 'Fa m L', 'Fa m R', 'Fa L max', 'Fa R max',
#                       'Fa L min', 'Fa R min', 'ffa L1', 'ffa R1', 'ffa L2', 'ffa R2',
#                       'ffa L3', 'ffa R3', 'ffa L4', 'ffa R4', 'ffam L', 'ffam R',
#                       'ffa L max', 'ffa R max', 'ffa L min', 'ffa R min', 'Ca L1', 'Ca R1',
#                       'Ca L2', 'Ca R2', 'Ca L3', 'Ca R3', 'Ca L4', 'Ca R4', 'Cam L', 'Cam R',
#                       'Ca L max', 'Ca R max', 'Ca L min', 'Ca R min', 'fKo L1', 'fKo R1',
#                       'fKo L2', 'fKo R2', 'fKo L3', 'fKo R3', 'fKo L4', 'fKo R4',
#                       'fKo m L', 'fKo m R', 'fKo L max', 'fKo R max', 'fKo L min', 'fKo R min',
#                       'Fuß m', 'Fuß max', 'Fuß min', 'Kopf m', 'Kopf max', 'Kopf min',
#                       'Fp L', 'Fp R', 'Fr', 'MdK', 'MdKmin', 'MdKmax']
#     return column_mapping
#
#
# # ── FIX 2: FileNotFoundError handle + encoding utf-8 (KLB01) ──
# def read_csv_utf8_klb01(klb01_file_path, start_date, end_date, machine, required_columns):
#     klb01_data = []
#     try:
#         with open(klb01_file_path, mode='r', encoding='utf-8') as f:
#             reader = csv.DictReader(f)
#             for row in reader:
#                 if 'Date' in row and start_date and end_date:
#                     row_date = datetime.strptime(row['Date'], "%Y-%m-%d")
#                     if not (datetime.strptime(start_date, "%Y-%m-%d")
#                             <= row_date <= datetime.strptime(end_date, "%Y-%m-%d")):
#                         continue
#                 if machine and 'Order No.' in row:
#                     if not row['Order No.'].startswith(machine):
#                         continue
#                 if 'Date' not in row or 'Order No.' not in row:
#   	            continue
#
#                 filtered_row = {col: row.get(col, '') for col in required_columns}
#                 klb01_data.append(filtered_row)
#     except FileNotFoundError:
#         pass  # File missing — return empty list, don't crash
#     return klb01_data
#
#
# # ── FIX 3: encoding cp1252 (KLB02 Windows encoded) + FileNotFoundError ──
# def read_csv_utf8_klb02(klb02_file_path, start_date, end_date, machine, required_columns):
#     klb02_data = []
#     try:
#         with open(klb02_file_path, mode='r', encoding='cp1252') as f:
#             reader = csv.DictReader(f)
#             for row in reader:
#                 if 'Date' in row and start_date and end_date:
#                     row_date = datetime.strptime(row['Date'], "%Y-%m-%d")
#                     if not (datetime.strptime(start_date, "%Y-%m-%d")
#                             <= row_date <= datetime.strptime(end_date, "%Y-%m-%d")):
#                         continue
#                 if machine and 'Order No.' in row:
#                     if not row['Order No.'].startswith(machine):
#                         continue
#                 if 'Date' not in row or 'Order No.' not in row:
#                     continue
#
#                 filtered_row = {col: row.get(col, '') for col in required_columns}
#                 klb02_data.append(filtered_row)
#     except FileNotFoundError:
#         pass  # File missing — return empty list, don't crash
#     return klb02_data
#
#
# # ── FIX 4: for loop INSIDE with block + try/except per row + FileNotFoundError ──
# def read_csv_utf16_klb03_2(file_paths, start_date, end_date, machine):
#     klb03_data = []
#     if isinstance(file_paths, str):
#         file_paths = [file_paths]
#
#     for file_path in file_paths:
#         try:
#             with open(file_path, encoding='utf-16') as file:
#                 csv_reader = csv.reader(file)
#                 next(csv_reader)  # skip header
#
#                 # ← CRITICAL: loop INSIDE the with block
#                 for values in csv_reader:
#                     try:
#                         order_no = values[2]
#                         date_str = values[4]
#                         col1 = values[6]
#                         col2 = values[7]
#                         col3 = values[8]
#                         col4 = values[9]
#                         col5 = values[10]
#                         col6 = values[11]
#                         col7 = values[12]
#                         col8 = values[13]
#                         col9 = values[18]
#                         col10 = values[19]
#                         col11 = values[22]
#                         col12 = values[23]
#                         col13 = values[24]
#                         col14 = values[25]
#                         col15 = values[30]
#                         col16 = values[31]
#                         col17 = values[32]
#                         col18 = values[33]
#                         col19 = values[34]
#                         col20 = values[35]
#                         col21 = values[36]
#                         col22 = values[37]
#                         col23 = values[42]
#                         col24 = values[43]
#                         col25 = values[46]
#                         col26 = values[47]
#                         col27 = values[48]
#                         col28 = values[49]
#                         col29 = values[54]
#                         col30 = values[55]
#                         col31 = values[56]
#                         col32 = values[57]
#                         col33 = values[58]
#                         col34 = values[59]
#                         col35 = values[60]
#                         col36 = values[61]
#                         col37 = values[66]
#                         col38 = values[67]
#                         col39 = values[70]
#                         col40 = values[71]
#                         col41 = values[72]
#                         col42 = values[73]
#                         col43 = values[78]
#                         col44 = values[79]
#                         col45 = values[80]
#                         col46 = values[81]
#                         col47 = values[82]
#                         col48 = values[83]
#                         col49 = values[84]
#                         col50 = values[85]
#                         col51 = values[90]
#                         col52 = values[91]
#                         col53 = values[94]
#                         col54 = values[95]
#                         col55 = values[96]
#                         col56 = values[97]
#                         col57 = values[172]
#                         col58 = values[173]
#                         col59 = values[174]
#                         col60 = values[175]
#                         col61 = values[176]
#                         col62 = values[177]
#                         col63 = values[178]
#                         col64 = values[179]
#                         col65 = values[184]
#                         col66 = values[185]
#                         col67 = values[188]
#                         col68 = values[189]
#                         col69 = values[190]
#                         col70 = values[191]
#                         col71 = values[196]
#                         col72 = values[197]
#                         col73 = values[198]
#                         col74 = values[199]
#                         col75 = values[200]
#                         col76 = values[201]
#                         col77 = values[202]
#                         col78 = values[203]
#                         col79 = values[208]
#                         col80 = values[209]
#                         col81 = values[212]
#                         col82 = values[213]
#                         col83 = values[214]
#                         col84 = values[215]
#                         col85 = values[220]
#                         col86 = values[221]
#                         col87 = values[222]
#                         col88 = values[223]
#                         col89 = values[224]
#                         col90 = values[225]
#                         col91 = values[226]
#                         col92 = values[227]
#                         col93 = values[232]
#                         col94 = values[233]
#                         col95 = values[236]
#                         col96 = values[237]
#                         col97 = values[238]
#                         col98 = values[239]
#                         col99 = values[244]
#                         col100 = values[245]
#                         col101 = values[246]
#                         col102 = values[247]
#                         col103 = values[248]
#                         col104 = values[249]
#                         col105 = values[250]
#                         col106 = values[251]
#                         col107 = values[256]
#                         col108 = values[257]
#                         col109 = values[260]
#                         col110 = values[261]
#                         col111 = values[262]
#                         col112 = values[263]
#                         col113 = values[292]
#                         col114 = values[293]
#                         col115 = values[294]
#                         col116 = values[295]
#                         col117 = values[296]
#                         col118 = values[297]
#                         col119 = values[298]
#                         col120 = values[299]
#                         col121 = values[304]
#                         col122 = values[305]
#                         col123 = values[308]
#                         col124 = values[309]
#                         col125 = values[310]
#                         col126 = values[311]
#                         col127 = values[364]
#                         col128 = values[365]
#                         col129 = values[368]
#                         col130 = values[370]
#                         col131 = values[371]
#                         col132 = values[372]
#
#                         date = datetime.strptime(date_str, "%Y-%m-%d")
#
#                         if start_date and date < datetime.strptime(start_date, "%Y-%m-%d"):
#                             continue
#                         if end_date and date > datetime.strptime(end_date, "%Y-%m-%d"):
#                             continue
#                         if machine and not order_no.startswith(machine):
#                             continue
#
#                         klb03_data.append({
#                             'Order No.': order_no, 'Date': date_str,
#                             'fHb L1': col1, 'fHb R1': col2, 'fHb L2': col3, 'fHb R2': col4,
#                             'fHb L3': col5, 'fHb R3': col6, 'fHb L4': col7, 'fHb R4': col8,
#                             'fHbm L': col9, 'fHbm R': col10, 'fHb L max': col11,
#                             'fHb R max': col12, 'fHb L min': col13, 'fHb R min': col14,
#                             'Fb L1': col15, 'Fb R1': col16, 'Fb L2': col17, 'Fb R2': col18,
#                             'Fb L3': col19, 'Fb R3': col20, 'Fb L4': col21, 'Fb R4': col22,
#                             'Fb m L': col23, 'Fb m R': col24, 'Fb L max': col25,
#                             'Fb R max': col26, 'Fb L min': col27, 'Fb R min': col28,
#                             'ffb L1': col29, 'ffb R1': col30, 'ffb L2': col31, 'ffb R2': col32,
#                             'ffb L3': col33, 'ffb R3': col34, 'ffb L4': col35, 'ffb R4': col36,
#                             'ffbm L': col37, 'ffbm R': col38, 'ffb L max': col39,
#                             'ffb R max': col40, 'ffb L min': col41, 'ffb R min': col42,
#                             'Cb L1': col43, 'Cb R1': col44, 'Cb L2': col45, 'Cb R2': col46,
#                             'Cb L3': col47, 'Cb R3': col48, 'Cb L4': col49, 'Cb R4': col50,
#                             'Cbm L': col51, 'Cbm R': col52, 'Cb L max': col53,
#                             'Cb R max': col54, 'Cb L min': col55, 'Cb R min': col56,
#                             'fHa L1': col57, 'fHa R1': col58, 'fHa L2': col59, 'fHa R2': col60,
#                             'fHa L3': col61, 'fHa R3': col62, 'fHa L4': col63, 'fHa R4': col64,
#                             'fHam L': col65, 'fHam R': col66, 'fHa L max': col67,
#                             'fHa R max': col68, 'fHa L min': col69, 'fHa R min': col70,
#                             'Fa L1': col71, 'Fa R1': col72, 'Fa L2': col73, 'Fa R2': col74,
#                             'Fa L3': col75, 'Fa R3': col76, 'Fa L4': col77, 'Fa R4': col78,
#                             'Fa m L': col79, 'Fa m R': col80, 'Fa L max': col81,
#                             'Fa R max': col82, 'Fa L min': col83, 'Fa R min': col84,
#                             'ffa L1': col85, 'ffa R1': col86, 'ffa L2': col87, 'ffa R2': col88,
#                             'ffa L3': col89, 'ffa R3': col90, 'ffa L4': col91, 'ffa R4': col92,
#                             'ffam L': col93, 'ffam R': col94, 'ffa L max': col95,
#                             'ffa R max': col96, 'ffa L min': col97, 'ffa R min': col98,
#                             'Ca L1': col99, 'Ca R1': col100, 'Ca L2': col101, 'Ca R2': col102,
#                             'Ca L3': col103, 'Ca R3': col104, 'Ca L4': col105, 'Ca R4': col106,
#                             'Cam L': col107, 'Cam R': col108, 'Ca L max': col109,
#                             'Ca R max': col110, 'Ca L min': col111, 'Ca R min': col112,
#                             'fKo L1': col113, 'fKo R1': col114, 'fKo L2': col115,
#                             'fKo R2': col116, 'fKo L3': col117, 'fKo R3': col118,
#                             'fKo L4': col119, 'fKo R4': col120, 'fKo m L': col121,
#                             'fKo m R': col122, 'fKo L max': col123, 'fKo R max': col124,
#                             'fKo L min': col125, 'fKo R min': col126,
#                             'Fp L': col127, 'Fp R': col128, 'Fr': col129,
#                             'MdK': col130, 'MdKmin': col131, 'MdKmax': col132,
#                         })
#                     except (IndexError, ValueError):
#                         continue  # skip malformed rows
#         except FileNotFoundError:
#             continue  # file missing — skip, don't crash
#
#     return klb03_data
#
#
# # ── CPK calculation helper (original logic, unchanged) ──
# def _calc_cpk_block(float_df, sorted_data, tolerance_cols):
#     for column in float_df.columns:
#         col_data = float_df[column].dropna()
#         if len(col_data) == 0:
#             continue
#         tol = tolerance_cols.get(column)
#         if tol is None:
#             continue
#
#         col_min = col_data.min()
#         col_max = col_data.max()
#         mean = np.mean(col_data)
#
#         grouped = col_data.groupby(col_data.index // 5)
#         range_data = grouped.apply(lambda x: x.max() - x.min())
#         range_bar = np.mean(range_data)
#
#         if range_bar == 0:
#             continue
#
#         std_dev_cpk = range_bar / 2.326
#         usl = mean + 3 * std_dev_cpk
#         lsl = mean - 3 * std_dev_cpk
#         cp = (usl - lsl) / (6 * std_dev_cpk)
#
#         cpu = float((usl - mean) / (3 * std_dev_cpk))
#         cpl = float((mean - lsl) / (3 * std_dev_cpk))
#         cpk = min(cpu, cpl)
#
#         if len(col_data) > 0:
#             within_tolerance = col_data[(col_data >= lsl) & (col_data <= usl)]
#             pist_percentage = (len(within_tolerance) / len(col_data)) * 100
#         else:
#             pist_percentage = 0
#
#         utl = tol[1]
#         ltl = tol[0]
#
#         sorted_data[0].update({
#             f"{column}_std_CpK": np.floor(std_dev_cpk * 1000) / 1000,
#             f"{column}_cp":      np.floor(cp * 1000) / 1000,
#             f"{column}_CpK":     np.floor(cpk * 1000) / 1000,
#             f"{column}_PIST":    np.floor(pist_percentage * 1000) / 1000,
#             f"{column}_max":     col_max,
#             f"{column}_min":     col_min,
#             f"{column}_utl":     utl,
#             f"{column}_ltl":     ltl,
#         })
#     return sorted_data
#
#
# def _process(combined_data, tolerance_cols):
#     if not combined_data:
#         return []
#     cleaned_data = [{k: v for k, v in d.items() if v != ''} for d in combined_data]
#     sorted_data = sorted(
#     [d for d in cleaned_data if 'Date' in d and d['Date']],
#     key=lambda x: x['Date']
#     )
#     data = pd.DataFrame(sorted_data)
#     if 'Order No.' in data.columns:
#         data = data[~data['Order No.'].astype(str).str.contains('SETUP', na=False)]
#     else:
#         return []
#     if data.empty:
#         return []
#     df_data = data.drop(columns=['Date', 'Order No.'])
#     float_df = df_data.apply(pd.to_numeric, errors='coerce')
#     sorted_data = _calc_cpk_block(float_df, sorted_data, tolerance_cols)
#     return sorted_data
#
#
# # ── Intermediate Line APIs ──
#
# class IntermediateD(JsonAPI):
#     pass
#
# @Internal.mount(app=IntermediateD, path="gmm_intermediate_rev_d")
# def _mount_app():
#     return IntermediateD()
#
# class IntermediateDData:
#     def gmm_intermediate_rev_d(self, filters=None):
#         required_columns = load_col_txt_file()
#         start_date = filters.get('Start Date')
#         end_date = filters.get('End Date')
#         machine = filters.get('Machine')
#         klb01_data = read_csv_utf8_klb01(intermediate_gear_D_KLB01, start_date, end_date, machine, required_columns)
#         klb02_data = read_csv_utf8_klb02(intermediate_gear_D_KLB02, start_date, end_date, machine, required_columns)
#         klb03_data = read_csv_utf16_klb03_2(intermediate_gear_D_KLB03, start_date, end_date, machine)
#         return _process(klb01_data + klb02_data + klb03_data, tolerance_intermediate_cols)
#
# @IntermediateD.path(model=IntermediateDData, path="")
# def _path():
#     return IntermediateDData()
#
# @IntermediateD.json(model=IntermediateDData)
# def _json(model, request):
#     filters = {}
#     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
#     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
#     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
#     return model.gmm_intermediate_rev_d(filters)
#
#
# class IntermediateF(JsonAPI):
#     pass
#
# @Internal.mount(app=IntermediateF, path="gmm_intermediate_rev_f")
# def _mount_app():
#     return IntermediateF()
#
# class IntermediateFData:
#     def gmm_intermediate_rev_f(self, filters=None):
#         required_columns = load_col_txt_file()
#         start_date = filters.get('Start Date')
#         end_date = filters.get('End Date')
#         machine = filters.get('Machine')
#         klb01_data = read_csv_utf8_klb01(intermediate_gear_F_KLB01, start_date, end_date, machine, required_columns)
#         klb02_data = read_csv_utf8_klb02(intermediate_gear_F_KLB02, start_date, end_date, machine, required_columns)
#         klb03_data = read_csv_utf16_klb03_2(intermediate_gear_F_KLB03, start_date, end_date, machine)
#         return _process(klb01_data + klb02_data + klb03_data, tolerance_intermediate_cols)
#
# @IntermediateF.path(model=IntermediateFData, path="")
# def _path():
#     return IntermediateFData()
#
# @IntermediateF.json(model=IntermediateFData)
# def _json(model, request):
#     filters = {}
#     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
#     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
#     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
#     return model.gmm_intermediate_rev_f(filters)
#
#
# class IntermediateH(JsonAPI):
#     pass
#
# @Internal.mount(app=IntermediateH, path="gmm_intermediate_rev_h")
# def _mount_app():
#     return IntermediateH()
#
# class IntermediateHData:
#     def gmm_intermediate_rev_h(self, filters=None):
#         required_columns = load_col_txt_file()
#         start_date = filters.get('Start Date')
#         end_date = filters.get('End Date')
#         machine = filters.get('Machine')
#         klb01_data = read_csv_utf8_klb01(intermediate_gear_H_KLB01, start_date, end_date, machine, required_columns)
#         klb03_data = read_csv_utf16_klb03_2(intermediate_gear_H_KLB03, start_date, end_date, machine)
#         return _process(klb01_data + klb03_data, tolerance_intermediate_cols)
#
# @IntermediateH.path(model=IntermediateHData, path="")
# def _path():
#     return IntermediateHData()
#
# @IntermediateH.json(model=IntermediateHData)
# def _json(model, request):
#     filters = {}
#     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
#     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
#     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
#     return model.gmm_intermediate_rev_h(filters)
#
#
# class IntermediateI(JsonAPI):
#     pass
#
# @Internal.mount(app=IntermediateI, path="gmm_intermediate_rev_i")
# def _mount_app():
#     return IntermediateI()
#
# class IntermediateIData:
#     def gmm_intermediate_rev_i(self, filters=None):
#         required_columns = load_col_txt_file()
#         start_date = filters.get('Start Date')
#         end_date = filters.get('End Date')
#         machine = filters.get('Machine')
#         klb01_data = read_csv_utf8_klb01(intermediate_gear_I_KLB01, start_date, end_date, machine, required_columns)
#         klb02_data = read_csv_utf8_klb02(intermediate_gear_I_KLB02, start_date, end_date, machine, required_columns)
#         return _process(klb01_data + klb02_data, tolerance_intermediate_cols)
#
# @IntermediateI.path(model=IntermediateIData, path="")
# def _path():
#     return IntermediateIData()
#
# @IntermediateI.json(model=IntermediateIData)
# def _json(model, request):
#     filters = {}
#     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
#     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
#     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
#     return model.gmm_intermediate_rev_i(filters)
#
#
# class IntermediateB(JsonAPI):
#     pass
#
# @Internal.mount(app=IntermediateB, path="gmm_intermediate_rev_b")
# def _mount_app():
#     return IntermediateB()
#
# class IntermediateBData:
#     def gmm_intermediate_rev_b(self, filters=None):
#         required_columns = load_col_txt_file()
#         start_date = filters.get('Start Date')
#         end_date = filters.get('End Date')
#         machine = filters.get('Machine')
#         klb01_data = read_csv_utf8_klb01(intermediate_gear_B_KLB01, start_date, end_date, machine, required_columns)
#         klb02_data = read_csv_utf8_klb02(intermediate_gear_B_KLB02, start_date, end_date, machine, required_columns)
#         klb03_data = read_csv_utf16_klb03_2(intermediate_gear_B_KLB03, start_date, end_date, machine)
#         return _process(klb01_data + klb02_data + klb03_data, tolerance_intermediate_cols)
#
# @IntermediateB.path(model=IntermediateBData, path="")
# def _path():
#     return IntermediateBData()
#
# @IntermediateB.json(model=IntermediateBData)
# def _json(model, request):
#     filters = {}
#     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
#     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
#     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
#     return model.gmm_intermediate_rev_b(filters)
#
#
# # ── Input Pinion APIs ──
#
# class InputD(JsonAPI):
#     pass
#
# @Internal.mount(app=InputD, path="gmm_input_rev_d")
# def _mount_app():
#     return InputD()
#
# class InputDData:
#     def gmm_input_rev_d(self, filters=None):
#         required_columns = load_col_txt_file()
#         start_date = filters.get('Start Date')
#         end_date = filters.get('End Date')
#         machine = filters.get('Machine')
#         klb02_data = read_csv_utf8_klb02(input_pinion_D_KLB02, start_date, end_date, machine, required_columns)
#         return _process(klb02_data, tolerance_input_cols)
#
# @InputD.path(model=InputDData, path="")
# def _path():
#     return InputDData()
#
# @InputD.json(model=InputDData)
# def _json(model, request):
#     filters = {}
#     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
#     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
#     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
#     return model.gmm_input_rev_d(filters)
#
#
# class InputE(JsonAPI):
#     pass
#
# @Internal.mount(app=InputE, path="gmm_input_rev_e")
# def _mount_app():
#     return InputE()
#
# class InputEData:
#     def gmm_input_rev_e(self, filters=None):
#         required_columns = load_col_txt_file()
#         start_date = filters.get('Start Date')
#         end_date = filters.get('End Date')
#         machine = filters.get('Machine')
#         klb01_data = read_csv_utf8_klb01(input_pinion_E_KLB01, start_date, end_date, machine, required_columns)
#         klb02_data = read_csv_utf8_klb02(input_pinion_E_KLB02, start_date, end_date, machine, required_columns)
#         klb03_data = read_csv_utf16_klb03_2(input_pinion_E_KLB03, start_date, end_date, machine)
#         return _process(klb01_data + klb02_data + klb03_data, tolerance_input_cols)
#
# @InputE.path(model=InputEData, path="")
# def _path():
#     return InputEData()
#
# @InputE.json(model=InputEData)
# def _json(model, request):
#     filters = {}
#     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
#     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
#     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
#     return model.gmm_input_rev_e(filters)
#
#
# class InputF(JsonAPI):
#     pass
#
# @Internal.mount(app=InputF, path="gmm_input_rev_f")
# def _mount_app():
#     return InputF()
#
# class InputFData:
#     def gmm_input_rev_f(self, filters=None):
#         required_columns = load_col_txt_file()
#         start_date = filters.get('Start Date')
#         end_date = filters.get('End Date')
#         machine = filters.get('Machine')
#         klb01_data = read_csv_utf8_klb01(input_pinion_F_KLB01, start_date, end_date, machine, required_columns)
#         klb03_data = read_csv_utf16_klb03_2(input_pinion_F_KLB03, start_date, end_date, machine)
#         return _process(klb01_data + klb03_data, tolerance_input_cols)
#
# @InputF.path(model=InputFData, path="")
# def _path():
#     return InputFData()
#
# @InputF.json(model=InputFData)
# def _json(model, request):
#     filters = {}
#     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
#     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
#     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
#     return model.gmm_input_rev_f(filters)
#
#
# class InputG(JsonAPI):
#     pass
#
# @Internal.mount(app=InputG, path="gmm_input_rev_g")
# def _mount_app():
#     return InputG()
#
# class InputGData:
#     def gmm_input_rev_g(self, filters=None):
#         required_columns = load_col_txt_file()
#         start_date = filters.get('Start Date')
#         end_date = filters.get('End Date')
#         machine = filters.get('Machine')
#         klb01_data = read_csv_utf8_klb01(input_pinion_G_KLB01, start_date, end_date, machine, required_columns)
#         return _process(klb01_data, tolerance_input_cols)
#
# @InputG.path(model=InputGData, path="")
# def _path():
#     return InputGData()
#
# @InputG.json(model=InputGData)
# def _json(model, request):
#     filters = {}
#     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
#     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
#     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
#     return model.gmm_input_rev_g(filters)
#
#
# class InputB(JsonAPI):
#     pass
#
# @Internal.mount(app=InputB, path="gmm_input_rev_b")
# def _mount_app():
#     return InputB()
#
# class InputBData:
#     def gmm_input_rev_b(self, filters=None):
#         required_columns = load_col_txt_file()
#         start_date = filters.get('Start Date')
#         end_date = filters.get('End Date')
#         machine = filters.get('Machine')
#         klb01_data = read_csv_utf8_klb01(input_pinion_B_KLB01, start_date, end_date, machine, required_columns)
#         klb02_data = read_csv_utf8_klb02(input_pinion_B_KLB02, start_date, end_date, machine, required_columns)
#         klb03_data = read_csv_utf16_klb03_2(input_pinion_B_KLB03, start_date, end_date, machine)
#         return _process(klb01_data + klb02_data + klb03_data, tolerance_input_cols)
#
# @InputB.path(model=InputBData, path="")
# def _path():
#     return InputBData()
#
# @InputB.json(model=InputBData)
# def _json(model, request):
#     filters = {}
#     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
#     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
#     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
#     return model.gmm_input_rev_b(filters)
#
#
# # ── Output Pinion APIs ──
#
# class OutputD(JsonAPI):
#     pass
#
# @Internal.mount(app=OutputD, path="gmm_output_rev_d")
# def _mount_app():
#     return OutputD()
#
# class OutputDData:
#     def gmm_output_rev_d(self, filters=None):
#         required_columns = load_col_txt_file()
#         start_date = filters.get('Start Date')
#         end_date = filters.get('End Date')
#         machine = filters.get('Machine')
#         klb01_data = read_csv_utf8_klb01(output_pinion_D_KLB01, start_date, end_date, machine, required_columns)
#         return _process(klb01_data, tolerance_output_cols)
#
# @OutputD.path(model=OutputDData, path="")
# def _path():
#     return OutputDData()
#
# @OutputD.json(model=OutputDData)
# def _json(model, request):
#     filters = {}
#     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
#     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
#     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
#     return model.gmm_output_rev_d(filters)
#
#
# class OutputC(JsonAPI):
#     pass
#
# @Internal.mount(app=OutputC, path="gmm_output_rev_c")
# def _mount_app():
#     return OutputC()
#
# class OutputCData:
#     def gmm_output_rev_c(self, filters=None):
#         required_columns = load_col_txt_file()
#         start_date = filters.get('Start Date')
#         end_date = filters.get('End Date')
#         machine = filters.get('Machine')
#         klb01_data = read_csv_utf8_klb01(output_pinion_C_KLB01, start_date, end_date, machine, required_columns)
#         klb02_data = read_csv_utf8_klb02(output_pinion_C_KLB02, start_date, end_date, machine, required_columns)
#         klb03_data = read_csv_utf16_klb03_2(output_pinion_C_KLB03, start_date, end_date, machine)
#         return _process(klb01_data + klb02_data + klb03_data, tolerance_output_cols)
#
# @OutputC.path(model=OutputCData, path="")
# def _path():
#     return OutputCData()
#
# @OutputC.json(model=OutputCData)
# def _json(model, request):
#     filters = {}
#     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
#     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
#     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
#     return model.gmm_output_rev_c(filters)
#
#
# class OutputA(JsonAPI):
#     pass
#
# @Internal.mount(app=OutputA, path="gmm_output_rev_a")
# def _mount_app():
#     return OutputA()
#
# class OutputAData:
#     def gmm_output_rev_a(self, filters=None):
#         required_columns = load_col_txt_file()
#         start_date = filters.get('Start Date')
#         end_date = filters.get('End Date')
#         machine = filters.get('Machine')
#         klb01_data = read_csv_utf8_klb01(output_pinion_A_KLB01, start_date, end_date, machine, required_columns)
#         klb02_data = read_csv_utf8_klb02(output_pinion_A_KLB02, start_date, end_date, machine, required_columns)
#         klb03_data = read_csv_utf16_klb03_2(output_pinion_A_KLB03, start_date, end_date, machine)
#         return _process(klb01_data + klb02_data + klb03_data, tolerance_output_cols)
#
# @OutputA.path(model=OutputAData, path="")
# def _path():
#     return OutputAData()
#
# @OutputA.json(model=OutputAData)
# def _json(model, request):
#     filters = {}
#     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
#     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
#     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
#     return model.gmm_output_rev_a(filters)
#
#
# # ── W68 Output Pinion API ──
#
# class W68OutputA(JsonAPI):
#     pass
#
# @Internal.mount(app=W68OutputA, path="gmm_w68_output_rev_a")
# def _mount_app():
#     return W68OutputA()
#
# class W68OutputAData:
#     def gmm_w68_output_rev_a(self, filters=None):
#         start_date = filters.get('Start Date')
#         end_date = filters.get('End Date')
#         machine = filters.get('Machine')
#         klb03_data = read_csv_utf16_klb03_2(w68_output_pinion_C_KLB03, start_date, end_date, machine)
#         return _process(klb03_data, tolerance_w68_output_cols)
#
# @W68OutputA.path(model=W68OutputAData, path="")
# def _path():
#     return W68OutputAData()
#
# @W68OutputA.json(model=W68OutputAData)
# def _json(model, request):
#     filters = {}
#     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
#     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
#     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
#     return model.gmm_w68_output_rev_a(filters)
#
#
# # #!/usr/bin/env python
# # # -*- mode: python; coding: utf-8 -*-
# # #
# # # Copyright (C) 1990 - 2024 CONTACT Software GmbH
# # # All rights reserved.
# # # http://www.contact.de/
# #
# # """
# # DOCUMENTATION
# # """
# #
# # __docformat__ = "restructuredtext en"
# # __revision__ = "$Id: rest.py 2024-12-26 jna$"
# #
# # from cs.platform.web import JsonAPI
# # from cs.platform.web.root import Internal
# # from datetime import datetime
# # import csv
# # import numpy as np
# # import pandas as pd
# #
# # tolerance_intermediate_cols = {
# #     'fHb L1': (-13, -1),
# #     'fHb R1': (-5, 7),
# #     'fHb L2': (-13, -1),
# #     'fHb R2': (-5, 7),
# #     'fHb L3': (-13, -1),
# #     'fHb R3': (-5, 7),
# #     'fHb L4': (-13, -1),
# #     'fHb R4': (-5, 7),
# #     'fHbm L': (-13, -1),
# #     'fHbm R': (-5, 7),
# #     'fHb L max': (-13, -1),
# #     'fHb R max': (-5, 7),
# #     'fHb L min': (-13, -1),
# #     'fHb R min': (-5, 7),
# #     'Fb L1': (0, 8),
# #     'Fb R1': (0, 8),
# #     'Fb L2': (0, 8),
# #     'Fb R2': (0, 8),
# #     'Fb L3': (0, 8),
# #     'Fb R3': (0, 8),
# #     'Fb L4': (0, 8),
# #     'Fb R4': (0, 8),
# #     'Fb m L': (0, 8),
# #     'Fb m R': (0, 8),
# #     'Fb L max': (0, 8),
# #     'Fb R max': (0, 8),
# #     'Fb L min': (0, 8),
# #     'Fb R min': (0, 8),
# #     'ffb L1': (0, 4),
# #     'ffb R1': (0, 4),
# #     'ffb L2': (0, 4),
# #     'ffb R2': (0, 4),
# #     'ffb L3': (0, 4),
# #     'ffb R3': (0, 4),
# #     'ffb L4': (0, 4),
# #     'ffb R4': (0, 4),
# #     'ffbm L': (0, 4),
# #     'ffbm R': (0, 4),
# #     'ffb L max': (0, 4),
# #     'ffb R max': (0, 4),
# #     'ffb L min': (0, 4),
# #     'ffb R min': (0, 4),
# #     'Cb L1': (11, 15),
# #     'Cb R1': (9, 13),
# #     'Cb L2': (11, 15),
# #     'Cb R2': (9, 13),
# #     'Cb L3': (11, 15),
# #     'Cb R3': (9, 13),
# #     'Cb L4': (11, 15),
# #     'Cb R4': (9, 13),
# #     'Cbm L': (11, 15),
# #     'Cbm R': (9, 13),
# #     'Cb L max': (11, 15),
# #     'Cb R max': (9, 13),
# #     'Cb L min': (11, 15),
# #     'Cb R min': (9, 13),
# #     'fHa L1': (-4, 4),
# #     'fHa R1': (-4, 4),
# #     'fHa L2': (-4, 4),
# #     'fHa R2': (-4, 4),
# #     'fHa L3': (-4, 4),
# #     'fHa R3': (-4, 4),
# #     'fHa L4': (-4, 4),
# #     'fHa R4': (-4, 4),
# #     'fHam L': (-4, 4),
# #     'fHam R': (-4, 4),
# #     'fHa L max': (-4, 4),
# #     'fHa R max': (-4, 4),
# #     'fHa L min': (-4, 4),
# #     'fHa R min': (-4, 4),
# #     'Fa L1': (0, 6),
# #     'Fa R1': (0, 6),
# #     'Fa L2': (0, 6),
# #     'Fa R2': (0, 6),
# #     'Fa L3': (0, 6),
# #     'Fa R3': (0, 6),
# #     'Fa L4': (0, 6),
# #     'Fa R4': (0, 6),
# #     'Fa m L': (0, 6),
# #     'Fa m R': (0, 6),
# #     'Fa L max': (0, 6),
# #     'Fa R max': (0, 6),
# #     'Fa L min': (0, 6),
# #     'Fa R min': (0, 6),
# #     'ffa L1': (0, 3.5),
# #     'ffa R1': (0, 3.5),
# #     'ffa L2': (0, 3.5),
# #     'ffa R2': (0, 3.5),
# #     'ffa L3': (0, 3.5),
# #     'ffa R3': (0, 3.5),
# #     'ffa L4': (0, 3.5),
# #     'ffa R4': (0, 3.5),
# #     'ffam L': (0, 3.5),
# #     'ffam R': (0, 3.5),
# #     'ffa L max': (0, 3.5),
# #     'ffa R max': (0, 3.5),
# #     'ffa L min': (0, 3.5),
# #     'ffa R min': (0, 3.5),
# #     'Ca L1': (0, 4),
# #     'Ca R1': (0, 4),
# #     'Ca L2': (0, 4),
# #     'Ca R2': (0, 4),
# #     'Ca L3': (0, 4),
# #     'Ca R3': (0, 4),
# #     'Ca L4': (0, 4),
# #     'Ca R4': (0, 4),
# #     'Cam L': (0, 4),
# #     'Cam R': (0, 4),
# #     'Ca L max': (0, 4),
# #     'Ca R max': (0, 4),
# #     'Ca L min': (0, 4),
# #     'Ca R min': (0, 4),
# #     'fKo L1': (-7, -1),
# #     'fKo R1': (-7, -1),
# #     'fKo L2': (-7, -1),
# #     'fKo R2': (-7, -1),
# #     'fKo L3': (-7, -1),
# #     'fKo R3': (-7, -1),
# #     'fKo L4': (-7, -1),
# #     'fKo R4': (-7, -1),
# #     'fKo m L': (-7, -1),
# #     'fKo m R': (-7, -1),
# #     'fKo L max': (-7, -1),
# #     'fKo R max': (-7, -1),
# #     'fKo L min': (-7, -1),
# #     'fKo R min': (-7, -1),
# #     'Fuß m': (171.1, 171.3),
# #     'Fuß max': (171.1, 171.3),
# #     'Fuß min': (171.1, 171.3),
# #     'Kopf m': (179.56, 179.76),
# #     'Kopf max': (179.56, 179.76),
# #     'Kopf min': (179.56, 179.76),
# #     'Fp L': (0, 35),
# #     'Fp R': (0, 35),
# #     'Fr': (0, 15),
# #     'MdK': (181.305, 181.335),
# #     'MdKmin': (181.305, 181.335),
# #     'MdKmax': (181.305, 181.335),
# # }
# #
# # tolerance_input_cols = {
# #     'fHb L1': (-8, 2),
# #     'fHb R1': (0, 10),
# #     'fHb L2': (-8, 2),
# #     'fHb R2': (0, 10),
# #     'fHb L3': (-8, 2),
# #     'fHb R3': (0, 10),
# #     'fHb L4': (-8, 2),
# #     'fHb R4': (0, 10),
# #     'fHbm L': (-8, 2),
# #     'fHbm R': (0, 10),
# #     'fHb L max': (-8, 2),
# #     'fHb R max': (0, 10),
# #     'fHb L min': (-8, 2),
# #     'fHb R min': (0, 10),
# #     'Fb L1': (0, 8),
# #     'Fb R1': (0, 8),
# #     'Fb L2': (0, 8),
# #     'Fb R2': (0, 8),
# #     'Fb L3': (0, 8),
# #     'Fb R3': (0, 8),
# #     'Fb L4': (0, 8),
# #     'Fb R4': (0, 8),
# #     'Fb m L': (0, 8),
# #     'Fb m R': (0, 8),
# #     'Fb L max': (0, 8),
# #     'Fb R max': (0, 8),
# #     'Fb L min': (0, 8),
# #     'Fb R min': (0, 8),
# #     'ffb L1': (0, 4),
# #     'ffb R1': (0, 4),
# #     'ffb L2': (0, 4),
# #     'ffb R2': (0, 4),
# #     'ffb L3': (0, 4),
# #     'ffb R3': (0, 4),
# #     'ffb L4': (0, 4),
# #     'ffb R4': (0, 4),
# #     'ffbm L': (0, 4),
# #     'ffbm R': (0, 4),
# #     'ffb L max': (0, 4),
# #     'ffb R max': (0, 4),
# #     'ffb L min': (0, 4),
# #     'ffb R min': (0, 4),
# #     'Cb L1': (2, 6),
# #     'Cb R1': (1, 5),
# #     'Cb L2': (2, 6),
# #     'Cb R2': (1, 5),
# #     'Cb L3': (2, 6),
# #     'Cb R3': (1, 5),
# #     'Cb L4': (2, 6),
# #     'Cb R4': (1, 5),
# #     'Cbm L': (2, 6),
# #     'Cbm R': (1, 5),
# #     'Cb L max': (2, 6),
# #     'Cb R max': (1, 5),
# #     'Cb L min': (2, 6),
# #     'Cb R min': (1, 5),
# #     'fHa L1': (-4, 4),
# #     'fHa R1': (-4, 4),
# #     'fHa L2': (-4, 4),
# #     'fHa R2': (-4, 4),
# #     'fHa L3': (-4, 4),
# #     'fHa R3': (-4, 4),
# #     'fHa L4': (-4, 4),
# #     'fHa R4': (-4, 4),
# #     'fHam L': (-4, 4),
# #     'fHam R': (-4, 4),
# #     'fHa L max': (-4, 4),
# #     'fHa R max': (-4, 4),
# #     'fHa L min': (-4, 4),
# #     'fHa R min': (-4, 4),
# #     'Fa L1': (0, 6),
# #     'Fa R1': (0, 6),
# #     'Fa L2': (0, 6),
# #     'Fa R2': (0, 6),
# #     'Fa L3': (0, 6),
# #     'Fa R3': (0, 6),
# #     'Fa L4': (0, 6),
# #     'Fa R4': (0, 6),
# #     'Fa m L': (0, 6),
# #     'Fa m R': (0, 6),
# #     'Fa L max': (0, 6),
# #     'Fa R max': (0, 6),
# #     'Fa L min': (0, 6),
# #     'Fa R min': (0, 6),
# #     'ffa L1': (0, 3.5),
# #     'ffa R1': (0, 3.5),
# #     'ffa L2': (0, 3.5),
# #     'ffa R2': (0, 3.5),
# #     'ffa L3': (0, 3.5),
# #     'ffa R3': (0, 3.5),
# #     'ffa L4': (0, 3.5),
# #     'ffa R4': (0, 3.5),
# #     'ffam L': (0, 3.5),
# #     'ffam R': (0, 3.5),
# #     'ffa L max': (0, 3.5),
# #     'ffa R max': (0, 3.5),
# #     'ffa L min': (0, 3.5),
# #     'ffa R min': (0, 3.5),
# #     'Ca L1': (0, 4),
# #     'Ca R1': (0, 4),
# #     'Ca L2': (0, 4),
# #     'Ca R2': (0, 4),
# #     'Ca L3': (0, 4),
# #     'Ca R3': (0, 4),
# #     'Ca L4': (0, 4),
# #     'Ca R4': (0, 4),
# #     'Cam L': (0, 4),
# #     'Cam R': (0, 4),
# #     'Ca L max': (0, 4),
# #     'Ca R max': (0, 4),
# #     'Ca L min': (0, 4),
# #     'Ca R min': (0, 4),
# #     'fKo L1': (-6, 0),
# #     'fKo R1': (-6, 0),
# #     'fKo L2': (-6, 0),
# #     'fKo R2': (-6, 0),
# #     'fKo L3': (-6, 0),
# #     'fKo R3': (-6, 0),
# #     'fKo L4': (-6, 0),
# #     'fKo R4': (-6, 0),
# #     'fKo m L': (-6, 0),
# #     'fKo m R': (-6, 0),
# #     'fKo L max': (-6, 0),
# #     'fKo R max': (-6, 0),
# #     'fKo L min': (-6, 0),
# #     'fKo R min': (-6, 0),
# #     'Fuß m': (42.93, 43.13),
# #     'Fuß max': (42.93, 43.13),
# #     'Fuß min': (42.93, 43.13),
# #     'Kopf m': (51.39, 51.59),
# #     'Kopf max': (51.39, 51.59),
# #     'Kopf min': (51.39, 51.59),
# #     'Fp L': (0, 24),
# #     'Fp R': (0, 24),
# #     'Fr': (0, 10),
# #     'MdK': (52.637, 52.667),
# #     'MdKmin': (52.637, 52.667),
# #     'MdKmax': (52.637, 52.667),
# # }
# #
# # tolerance_output_cols = {
# #     'fHb L1': (-0.8, 5.2),
# #     'fHb R1': (-3.2, 0.8),
# #     'fHb L2': (-0.8, 5.2),
# #     'fHb R2': (-3.2, 0.8),
# #     'fHb L3': (-0.8, 5.2),
# #     'fHb R3': (-3.2, 0.8),
# #     'fHb L4': (-0.8, 5.2),
# #     'fHb R4': (-3.2, 0.8),
# #     'fHbm L': (-0.8, 5.2),
# #     'fHbm R': (-3.2, 0.8),
# #     'fHb L max': (-0.8, 5.2),
# #     'fHb R max': (-3.2, 0.8),
# #     'fHb L min': (-0.8, 5.2),
# #     'fHb R min': (-3.2, 0.8),
# #     'Fb L1': (0, 8),
# #     'Fb R1': (0, 8),
# #     'Fb L2': (0, 8),
# #     'Fb R2': (0, 8),
# #     'Fb L3': (0, 8),
# #     'Fb R3': (0, 8),
# #     'Fb L4': (0, 8),
# #     'Fb R4': (0, 8),
# #     'Fb m L': (0, 8),
# #     'Fb m R': (0, 8),
# #     'Fb L max': (0, 8),
# #     'Fb R max': (0, 8),
# #     'Fb L min': (0, 8),
# #     'Fb R min': (0, 8),
# #     'ffb L1': (0, 4),
# #     'ffb R1': (0, 4),
# #     'ffb L2': (0, 4),
# #     'ffb R2': (0, 4),
# #     'ffb L3': (0, 4),
# #     'ffb R3': (0, 4),
# #     'ffb L4': (0, 4),
# #     'ffb R4': (0, 4),
# #     'ffbm L': (0, 4),
# #     'ffbm R': (0, 4),
# #     'ffb L max': (0, 4),
# #     'ffb R max': (0, 4),
# #     'ffb L min': (0, 4),
# #     'ffb R min': (0, 4),
# #     'Cb L1': (0, 3),
# #     'Cb R1': (0, 3),
# #     'Cb L2': (0, 3),
# #     'Cb R2': (0, 3),
# #     'Cb L3': (0, 3),
# #     'Cb R3': (0, 3),
# #     'Cb L4': (0, 3),
# #     'Cb R4': (0, 3),
# #     'Cbm L': (0, 3),
# #     'Cbm R': (0, 3),
# #     'Cb L max': (0, 3),
# #     'Cb R max': (0, 3),
# #     'Cb L min': (0, 3),
# #     'Cb R min': (0, 3),
# #     'fHa L1': (-4, 4),
# #     'fHa R1': (-4, 4),
# #     'fHa L2': (-4, 4),
# #     'fHa R2': (-4, 4),
# #     'fHa L3': (-4, 4),
# #     'fHa R3': (-4, 4),
# #     'fHa L4': (-4, 4),
# #     'fHa R4': (-4, 4),
# #     'fHam L': (-4, 4),
# #     'fHam R': (-4, 4),
# #     'fHa L max': (-4, 4),
# #     'fHa R max': (-4, 4),
# #     'fHa L min': (-4, 4),
# #     'fHa R min': (-4, 4),
# #     'Fa L1': (0, 6),
# #     'Fa R1': (0, 6),
# #     'Fa L2': (0, 6),
# #     'Fa R2': (0, 6),
# #     'Fa L3': (0, 6),
# #     'Fa R3': (0, 6),
# #     'Fa L4': (0, 6),
# #     'Fa R4': (0, 6),
# #     'Fa m L': (0, 6),
# #     'Fa m R': (0, 6),
# #     'Fa L max': (0, 6),
# #     'Fa R max': (0, 6),
# #     'Fa L min': (0, 6),
# #     'Fa R min': (0, 6),
# #     'ffa L1': (0, 3.5),
# #     'ffa R1': (0, 3.5),
# #     'ffa L2': (0, 3.5),
# #     'ffa R2': (0, 3.5),
# #     'ffa L3': (0, 3.5),
# #     'ffa R3': (0, 3.5),
# #     'ffa L4': (0, 3.5),
# #     'ffa R4': (0, 3.5),
# #     'ffam L': (0, 3.5),
# #     'ffam R': (0, 3.5),
# #     'ffa L max': (0, 3.5),
# #     'ffa R max': (0, 3.5),
# #     'ffa L min': (0, 3.5),
# #     'ffa R min': (0, 3.5),
# #     'Ca L1': (0, 4),
# #     'Ca R1': (0, 4),
# #     'Ca L2': (0, 4),
# #     'Ca R2': (0, 4),
# #     'Ca L3': (0, 4),
# #     'Ca R3': (0, 4),
# #     'Ca L4': (0, 4),
# #     'Ca R4': (0, 4),
# #     'Cam L': (0, 4),
# #     'Cam R': (0, 4),
# #     'Ca L max': (0, 4),
# #     'Ca R max': (0, 4),
# #     'Ca L min': (0, 4),
# #     'Ca R min': (0, 4),
# #     'fKo L1': (-10, -4),
# #     'fKo R1': (-10, -4),
# #     'fKo L2': (-10, -4),
# #     'fKo R2': (-10, -4),
# #     'fKo L3': (-10, -4),
# #     'fKo R3': (-10, -4),
# #     'fKo L4': (-10, -4),
# #     'fKo R4': (-10, -4),
# #     'fKo m L': (-10, -4),
# #     'fKo m R': (-10, -4),
# #     'fKo L max': (-10, -4),
# #     'fKo R max': (-10, -4),
# #     'fKo L min': (-10, -4),
# #     'fKo R min': (-10, -4),
# #     'Fuß m': (58.33, 58.53),
# #     'Fuß max': (58.33, 58.53),
# #     'Fuß min': (58.33, 58.53),
# #     'Kopf m': (71.64, 71.84),
# #     'Kopf max': (71.64, 71.84),
# #     'Kopf min': (71.64, 71.84),
# #     'Fp L': (0, 27),
# #     'Fp R': (0, 27),
# #     'Fr': (0, 15),
# #     'MdK': (74.117, 74.16),
# #     'MdKmin': (74.117, 74.16),
# #     'MdKmax': (74.117, 74.16),
# # }
# #
# # tolerance_w68_output_cols = {
# #     'fHb L1': (-0.8, 5.2),
# #     'fHb R1': (-3.2, 0.8),
# #     'fHb L2': (-0.8, 5.2),
# #     'fHb R2': (-3.2, 0.8),
# #     'fHb L3': (-0.8, 5.2),
# #     'fHb R3': (-3.2, 0.8),
# #     'fHb L4': (-0.8, 5.2),
# #     'fHb R4': (-3.2, 0.8),
# #     'fHbm L': (-0.8, 5.2),
# #     'fHbm R': (-3.2, 0.8),
# #     'fHb L max': (-0.8, 5.2),
# #     'fHb R max': (-3.2, 0.8),
# #     'fHb L min': (-0.8, 5.2),
# #     'fHb R min': (-3.2, 0.8),
# #     'Fb L1': (0, 8),
# #     'Fb R1': (0, 8),
# #     'Fb L2': (0, 8),
# #     'Fb R2': (0, 8),
# #     'Fb L3': (0, 8),
# #     'Fb R3': (0, 8),
# #     'Fb L4': (0, 8),
# #     'Fb R4': (0, 8),
# #     'Fb m L': (0, 8),
# #     'Fb m R': (0, 8),
# #     'Fb L max': (0, 8),
# #     'Fb R max': (0, 8),
# #     'Fb L min': (0, 8),
# #     'Fb R min': (0, 8),
# #     'ffb L1': (0, 4),
# #     'ffb R1': (0, 4),
# #     'ffb L2': (0, 4),
# #     'ffb R2': (0, 4),
# #     'ffb L3': (0, 4),
# #     'ffb R3': (0, 4),
# #     'ffb L4': (0, 4),
# #     'ffb R4': (0, 4),
# #     'ffbm L': (0, 4),
# #     'ffbm R': (0, 4),
# #     'ffb L max': (0, 4),
# #     'ffb R max': (0, 4),
# #     'ffb L min': (0, 4),
# #     'ffb R min': (0, 4),
# #     'Cb L1': (0, 3),
# #     'Cb R1': (0, 3),
# #     'Cb L2': (0, 3),
# #     'Cb R2': (0, 3),
# #     'Cb L3': (0, 3),
# #     'Cb R3': (0, 3),
# #     'Cb L4': (0, 3),
# #     'Cb R4': (0, 3),
# #     'Cbm L': (0, 3),
# #     'Cbm R': (0, 3),
# #     'Cb L max': (0, 3),
# #     'Cb R max': (0, 3),
# #     'Cb L min': (0, 3),
# #     'Cb R min': (0, 3),
# #     'fHa L1': (-4, 4),
# #     'fHa R1': (-4, 4),
# #     'fHa L2': (-4, 4),
# #     'fHa R2': (-4, 4),
# #     'fHa L3': (-4, 4),
# #     'fHa R3': (-4, 4),
# #     'fHa L4': (-4, 4),
# #     'fHa R4': (-4, 4),
# #     'fHam L': (-4, 4),
# #     'fHam R': (-4, 4),
# #     'fHa L max': (-4, 4),
# #     'fHa R max': (-4, 4),
# #     'fHa L min': (-4, 4),
# #     'fHa R min': (-4, 4),
# #     'Fa L1': (0, 6),
# #     'Fa R1': (0, 6),
# #     'Fa L2': (0, 6),
# #     'Fa R2': (0, 6),
# #     'Fa L3': (0, 6),
# #     'Fa R3': (0, 6),
# #     'Fa L4': (0, 6),
# #     'Fa R4': (0, 6),
# #     'Fa m L': (0, 6),
# #     'Fa m R': (0, 6),
# #     'Fa L max': (0, 6),
# #     'Fa R max': (0, 6),
# #     'Fa L min': (0, 6),
# #     'Fa R min': (0, 6),
# #     'ffa L1': (0, 3.5),
# #     'ffa R1': (0, 3.5),
# #     'ffa L2': (0, 3.5),
# #     'ffa R2': (0, 3.5),
# #     'ffa L3': (0, 3.5),
# #     'ffa R3': (0, 3.5),
# #     'ffa L4': (0, 3.5),
# #     'ffa R4': (0, 3.5),
# #     'ffam L': (0, 3.5),
# #     'ffam R': (0, 3.5),
# #     'ffa L max': (0, 3.5),
# #     'ffa R max': (0, 3.5),
# #     'ffa L min': (0, 3.5),
# #     'ffa R min': (0, 3.5),
# #     'Ca L1': (0, 4),
# #     'Ca R1': (0, 4),
# #     'Ca L2': (0, 4),
# #     'Ca R2': (0, 4),
# #     'Ca L3': (0, 4),
# #     'Ca R3': (0, 4),
# #     'Ca L4': (0, 4),
# #     'Ca R4': (0, 4),
# #     'Cam L': (0, 4),
# #     'Cam R': (0, 4),
# #     'Ca L max': (0, 4),
# #     'Ca R max': (0, 4),
# #     'Ca L min': (0, 4),
# #     'Ca R min': (0, 4),
# #     'fKo L1': (-10, -4),
# #     'fKo R1': (-10, -4),
# #     'fKo L2': (-10, -4),
# #     'fKo R2': (-10, -4),
# #     'fKo L3': (-10, -4),
# #     'fKo R3': (-10, -4),
# #     'fKo L4': (-10, -4),
# #     'fKo R4': (-10, -4),
# #     'fKo m L': (-10, -4),
# #     'fKo m R': (-10, -4),
# #     'fKo L max': (-10, -4),
# #     'fKo R max': (-10, -4),
# #     'fKo L min': (-10, -4),
# #     'fKo R min': (-10, -4),
# #     'Fp L': (0, 27),
# #     'Fp R': (0, 27),
# #     'Fr': (0, 15),
# #     'MdK': (74.117, 74.16),
# #     'MdKmin': (74.117, 74.16),
# #     'MdKmax': (74.117, 74.16),
# # }
# #
# # # ── FIX 1: KLB01 folder names lowercase (assembly, input_pinion, output_pinion) ──
# #
# # # KLB01 - Intermediate Gear
# # intermediate_gear_D_KLB01 = r"D:\gmm_files\KLB01\assembly\E_1921821_00_D_INTM_110T_P.csv"
# # intermediate_gear_F_KLB01 = r"D:\gmm_files\KLB01\assembly\E_1921821_00_F_INTM_110T_P.csv"
# # intermediate_gear_H_KLB01 = r"D:\gmm_files\KLB01\assembly\E_1921821_00_H_INTM_110T_150_P.csv"
# # intermediate_gear_I_KLB01 = r"D:\gmm_files\KLB01\assembly\E_1921821_00_I_INTM_110T_400_P.csv"
# # intermediate_gear_B_KLB01 = r"D:\gmm_files\KLB01\assembly\E_1941821_00_B_INTM_110T_P.csv"
# #
# # # KLB02 - Intermediate Gear
# # intermediate_gear_D_KLB02 = r"D:\gmm_files\KLB02\Assembly\E_1921821_00_D_INTM_110T_P.csv"
# # intermediate_gear_F_KLB02 = r"D:\gmm_files\KLB02\Assembly\E_1921821_00_F_INTM_110T_P.csv"
# # intermediate_gear_I_KLB02 = r"D:\gmm_files\KLB02\Assembly\E_1921821_00_I_INTM_110T_400_P.csv"
# # intermediate_gear_B_KLB02 = r"D:\gmm_files\KLB02\Assembly\E_1941821_00_B_INTM_110T_P.csv"
# #
# # # KLB03 - Intermediate Gear
# # intermediate_gear_D_KLB03 = r"D:\gmm_files\KLB03\Assembly\E_1921821_00_D_INTM_110T_P.csv"
# # intermediate_gear_F_KLB03 = r"D:\gmm_files\KLB03\Assembly\E_1921821_00_F_INTM_110T_P.csv"
# # intermediate_gear_H_KLB03 = r"D:\gmm_files\KLB03\Assembly\E_1921821_00_H_INTM_110T_150 P.csv"
# # intermediate_gear_B_KLB03 = r"D:\gmm_files\KLB03\Assembly\E_1941821_00_B_INTM_110T_P.csv"
# #
# # # KLB01 - Input Pinion
# # input_pinion_E_KLB01 = r"D:\gmm_files\KLB01\input_pinion\E_E.1_INPTPINON_C1XM_29T_LH_P.csv"
# # input_pinion_F_KLB01 = r"D:\gmm_files\KLB01\input_pinion\E_F.1_INPTPINON_C1XM_29T_LH_F.csv"
# # input_pinion_G_KLB01 = r"D:\gmm_files\KLB01\input_pinion\E_G.1_INPTPINON_C1XM_29T_LH_P.csv"
# # input_pinion_B_KLB01 = r"D:\gmm_files\KLB01\input_pinion\E_B.1_INPTPINON_C2IM_29T_RH_P.csv"
# #
# # # KLB02 - Input Pinion
# # input_pinion_D_KLB02 = r"D:\gmm_files\KLB02\Input_Pinion\E_D.1_INPTPINON_C1XM_29T_LH_P.csv"
# # input_pinion_E_KLB02 = r"D:\gmm_files\KLB02\Input_Pinion\E_E.1_INPTPINON_C1XM_29T_LH_P.csv"
# # input_pinion_B_KLB02 = r"D:\gmm_files\KLB02\Input_Pinion\E_B.1_INPTPINON_C2IM_29T_RH_P.csv"
# #
# # # KLB03 - Input Pinion
# # input_pinion_E_KLB03 = r"D:\gmm_files\KLB03\Input_Pinion\E_E.1_INPTPINON_C1XM_29T_LH_P.csv"
# # input_pinion_F_KLB03 = r"D:\gmm_files\KLB03\Input_Pinion\E_F.1_INPTPINON_C1XM_29T_LH_F.csv"
# # input_pinion_B_KLB03 = r"D:\gmm_files\KLB03\Input_Pinion\E_B.1_INPTPINON_C2IM_29T_RH_P.csv"
# #
# # # KLB01 - Output Pinion
# # output_pinion_D_KLB01 = r"D:\gmm_files\KLB01\output_pinion\E_1921823_00_D_25T_RH_200 N_P.csv"
# # output_pinion_C_KLB01 = r"D:\gmm_files\KLB01\output_pinion\EVEREST_OUTPUTPN_CIXM_25T_RH_P.csv"
# # output_pinion_A_KLB01 = r"D:\gmm_files\KLB01\output_pinion\EVEREST_OUTPUTPN_C2IM_25T_LH_P.csv"
# #
# # # KLB02 - Output Pinion
# # output_pinion_C_KLB02 = r"D:\gmm_files\KLB02\Output_Pinion\EVEREST_OUTPUTPN_CIXM_25T_RH_P.csv"
# # output_pinion_A_KLB02 = r"D:\gmm_files\KLB02\Output_Pinion\EVEREST_OUTPUTPN_C2IM_25T_LH_P.csv"
# #
# # # KLB03 - Output Pinion
# # output_pinion_C_KLB03 = r"D:\gmm_files\KLB03\Output_Pinion\EVEREST_OUTPUTPN_CIXM_25T_RH_P.csv"
# # output_pinion_A_KLB03 = r"D:\gmm_files\KLB03\Output_Pinion\EVEREST_OUTPUTPN_C2IM_25T_LH_P.csv"
# # w68_output_pinion_C_KLB03 = r"A:\KLB03\W68_ASY_INTERM_SFTMAC3.0_33T_F.csv"
# #
# #
# # def load_col_txt_file():
# #     column_mapping = ['Order No.', 'Date', 'fHb L1', 'fHb R1', 'fHb L2', 'fHb R2',
# #                       'fHb L3', 'fHb R3', 'fHb L4', 'fHb R4', 'fHbm L', 'fHbm R',
# #                       'fHb L max', 'fHb R max', 'fHb L min', 'fHb R min', 'Fb L1', 'Fb R1',
# #                       'Fb L2', 'Fb R2', 'Fb L3', 'Fb R3', 'Fb L4', 'Fb R4', 'Fb m L',
# #                       'Fb m R', 'Fb L max', 'Fb R max', 'Fb L min', 'Fb R min', 'ffb L1',
# #                       'ffb R1', 'ffb L2', 'ffb R2', 'ffb L3', 'ffb R3', 'ffb L4', 'ffb R4',
# #                       'ffbm L', 'ffbm R', 'ffb L max', 'ffb R max', 'ffb L min', 'ffb R min',
# #                       'Cb L1', 'Cb R1', 'Cb L2', 'Cb R2', 'Cb L3', 'Cb R3', 'Cb L4', 'Cb R4',
# #                       'Cbm L', 'Cbm R', 'Cb L max', 'Cb R max', 'Cb L min', 'Cb R min',
# #                       'fHa L1', 'fHa R1', 'fHa L2', 'fHa R2', 'fHa L3', 'fHa R3', 'fHa L4',
# #                       'fHa R4', 'fHam L', 'fHam R', 'fHa L max', 'fHa R max', 'fHa L min',
# #                       'fHa R min', 'Fa L1', 'Fa R1', 'Fa L2', 'Fa R2', 'Fa L3', 'Fa R3',
# #                       'Fa L4', 'Fa R4', 'Fa m L', 'Fa m R', 'Fa L max', 'Fa R max',
# #                       'Fa L min', 'Fa R min', 'ffa L1', 'ffa R1', 'ffa L2', 'ffa R2',
# #                       'ffa L3', 'ffa R3', 'ffa L4', 'ffa R4', 'ffam L', 'ffam R',
# #                       'ffa L max', 'ffa R max', 'ffa L min', 'ffa R min', 'Ca L1', 'Ca R1',
# #                       'Ca L2', 'Ca R2', 'Ca L3', 'Ca R3', 'Ca L4', 'Ca R4', 'Cam L', 'Cam R',
# #                       'Ca L max', 'Ca R max', 'Ca L min', 'Ca R min', 'fKo L1', 'fKo R1',
# #                       'fKo L2', 'fKo R2', 'fKo L3', 'fKo R3', 'fKo L4', 'fKo R4',
# #                       'fKo m L', 'fKo m R', 'fKo L max', 'fKo R max', 'fKo L min', 'fKo R min',
# #                       'Fuß m', 'Fuß max', 'Fuß min', 'Kopf m', 'Kopf max', 'Kopf min',
# #                       'Fp L', 'Fp R', 'Fr', 'MdK', 'MdKmin', 'MdKmax']
# #     return column_mapping
# #
# #
# # # ── FIX 2: FileNotFoundError handle + encoding utf-8 (KLB01) ──
# # def read_csv_utf8_klb01(klb01_file_path, start_date, end_date, machine, required_columns):
# #     klb01_data = []
# #     try:
# #         with open(klb01_file_path, mode='r', encoding='utf-8') as f:
# #             reader = csv.DictReader(f)
# #             for row in reader:
# #                 if 'Date' in row and start_date and end_date:
# #                     row_date = datetime.strptime(row['Date'], "%Y-%m-%d")
# #                     if not (datetime.strptime(start_date, "%Y-%m-%d")
# #                             <= row_date <= datetime.strptime(end_date, "%Y-%m-%d")):
# #                         continue
# #                 if machine and 'Order No.' in row:
# #                     if not row['Order No.'].startswith(machine):
# #                         continue
# #                 filtered_row = {col: row[col] for col in required_columns if col in row}
# #                 klb01_data.append(filtered_row)
# #     except FileNotFoundError:
# #         pass  # File missing — return empty list, don't crash
# #     return klb01_data
# #
# #
# # # ── FIX 3: encoding cp1252 (KLB02 Windows encoded) + FileNotFoundError ──
# # def read_csv_utf8_klb02(klb02_file_path, start_date, end_date, machine, required_columns):
# #     klb02_data = []
# #     try:
# #         with open(klb02_file_path, mode='r', encoding='cp1252') as f:
# #             reader = csv.DictReader(f)
# #             for row in reader:
# #                 if 'Date' in row and start_date and end_date:
# #                     row_date = datetime.strptime(row['Date'], "%Y-%m-%d")
# #                     if not (datetime.strptime(start_date, "%Y-%m-%d")
# #                             <= row_date <= datetime.strptime(end_date, "%Y-%m-%d")):
# #                         continue
# #                 if machine and 'Order No.' in row:
# #                     if not row['Order No.'].startswith(machine):
# #                         continue
# #                 filtered_row = {col: row[col] for col in required_columns if col in row}
# #                 klb02_data.append(filtered_row)
# #     except FileNotFoundError:
# #         pass  # File missing — return empty list, don't crash
# #     return klb02_data
# #
# #
# # # ── FIX 4: for loop INSIDE with block + try/except per row + FileNotFoundError ──
# # def read_csv_utf16_klb03_2(file_paths, start_date, end_date, machine):
# #     klb03_data = []
# #     if isinstance(file_paths, str):
# #         file_paths = [file_paths]
# #
# #     for file_path in file_paths:
# #         try:
# #             with open(file_path, encoding='utf-16') as file:
# #                 csv_reader = csv.reader(file)
# #                 next(csv_reader)  # skip header
# #
# #                 # ← CRITICAL: loop INSIDE the with block
# #                 for values in csv_reader:
# #                     try:
# #                         order_no = values[2]
# #                         date_str = values[4]
# #                         col1 = values[6]
# #                         col2 = values[7]
# #                         col3 = values[8]
# #                         col4 = values[9]
# #                         col5 = values[10]
# #                         col6 = values[11]
# #                         col7 = values[12]
# #                         col8 = values[13]
# #                         col9 = values[18]
# #                         col10 = values[19]
# #                         col11 = values[22]
# #                         col12 = values[23]
# #                         col13 = values[24]
# #                         col14 = values[25]
# #                         col15 = values[30]
# #                         col16 = values[31]
# #                         col17 = values[32]
# #                         col18 = values[33]
# #                         col19 = values[34]
# #                         col20 = values[35]
# #                         col21 = values[36]
# #                         col22 = values[37]
# #                         col23 = values[42]
# #                         col24 = values[43]
# #                         col25 = values[46]
# #                         col26 = values[47]
# #                         col27 = values[48]
# #                         col28 = values[49]
# #                         col29 = values[54]
# #                         col30 = values[55]
# #                         col31 = values[56]
# #                         col32 = values[57]
# #                         col33 = values[58]
# #                         col34 = values[59]
# #                         col35 = values[60]
# #                         col36 = values[61]
# #                         col37 = values[66]
# #                         col38 = values[67]
# #                         col39 = values[70]
# #                         col40 = values[71]
# #                         col41 = values[72]
# #                         col42 = values[73]
# #                         col43 = values[78]
# #                         col44 = values[79]
# #                         col45 = values[80]
# #                         col46 = values[81]
# #                         col47 = values[82]
# #                         col48 = values[83]
# #                         col49 = values[84]
# #                         col50 = values[85]
# #                         col51 = values[90]
# #                         col52 = values[91]
# #                         col53 = values[94]
# #                         col54 = values[95]
# #                         col55 = values[96]
# #                         col56 = values[97]
# #                         col57 = values[172]
# #                         col58 = values[173]
# #                         col59 = values[174]
# #                         col60 = values[175]
# #                         col61 = values[176]
# #                         col62 = values[177]
# #                         col63 = values[178]
# #                         col64 = values[179]
# #                         col65 = values[184]
# #                         col66 = values[185]
# #                         col67 = values[188]
# #                         col68 = values[189]
# #                         col69 = values[190]
# #                         col70 = values[191]
# #                         col71 = values[196]
# #                         col72 = values[197]
# #                         col73 = values[198]
# #                         col74 = values[199]
# #                         col75 = values[200]
# #                         col76 = values[201]
# #                         col77 = values[202]
# #                         col78 = values[203]
# #                         col79 = values[208]
# #                         col80 = values[209]
# #                         col81 = values[212]
# #                         col82 = values[213]
# #                         col83 = values[214]
# #                         col84 = values[215]
# #                         col85 = values[220]
# #                         col86 = values[221]
# #                         col87 = values[222]
# #                         col88 = values[223]
# #                         col89 = values[224]
# #                         col90 = values[225]
# #                         col91 = values[226]
# #                         col92 = values[227]
# #                         col93 = values[232]
# #                         col94 = values[233]
# #                         col95 = values[236]
# #                         col96 = values[237]
# #                         col97 = values[238]
# #                         col98 = values[239]
# #                         col99 = values[244]
# #                         col100 = values[245]
# #                         col101 = values[246]
# #                         col102 = values[247]
# #                         col103 = values[248]
# #                         col104 = values[249]
# #                         col105 = values[250]
# #                         col106 = values[251]
# #                         col107 = values[256]
# #                         col108 = values[257]
# #                         col109 = values[260]
# #                         col110 = values[261]
# #                         col111 = values[262]
# #                         col112 = values[263]
# #                         col113 = values[292]
# #                         col114 = values[293]
# #                         col115 = values[294]
# #                         col116 = values[295]
# #                         col117 = values[296]
# #                         col118 = values[297]
# #                         col119 = values[298]
# #                         col120 = values[299]
# #                         col121 = values[304]
# #                         col122 = values[305]
# #                         col123 = values[308]
# #                         col124 = values[309]
# #                         col125 = values[310]
# #                         col126 = values[311]
# #                         col127 = values[364]
# #                         col128 = values[365]
# #                         col129 = values[368]
# #                         col130 = values[370]
# #                         col131 = values[371]
# #                         col132 = values[372]
# #
# #                         date = datetime.strptime(date_str, "%Y-%m-%d")
# #
# #                         if start_date and date < datetime.strptime(start_date, "%Y-%m-%d"):
# #                             continue
# #                         if end_date and date > datetime.strptime(end_date, "%Y-%m-%d"):
# #                             continue
# #                         if machine and not order_no.startswith(machine):
# #                             continue
# #
# #                         klb03_data.append({
# #                             'Order No.': order_no, 'Date': date_str,
# #                             'fHb L1': col1, 'fHb R1': col2, 'fHb L2': col3, 'fHb R2': col4,
# #                             'fHb L3': col5, 'fHb R3': col6, 'fHb L4': col7, 'fHb R4': col8,
# #                             'fHbm L': col9, 'fHbm R': col10, 'fHb L max': col11,
# #                             'fHb R max': col12, 'fHb L min': col13, 'fHb R min': col14,
# #                             'Fb L1': col15, 'Fb R1': col16, 'Fb L2': col17, 'Fb R2': col18,
# #                             'Fb L3': col19, 'Fb R3': col20, 'Fb L4': col21, 'Fb R4': col22,
# #                             'Fb m L': col23, 'Fb m R': col24, 'Fb L max': col25,
# #                             'Fb R max': col26, 'Fb L min': col27, 'Fb R min': col28,
# #                             'ffb L1': col29, 'ffb R1': col30, 'ffb L2': col31, 'ffb R2': col32,
# #                             'ffb L3': col33, 'ffb R3': col34, 'ffb L4': col35, 'ffb R4': col36,
# #                             'ffbm L': col37, 'ffbm R': col38, 'ffb L max': col39,
# #                             'ffb R max': col40, 'ffb L min': col41, 'ffb R min': col42,
# #                             'Cb L1': col43, 'Cb R1': col44, 'Cb L2': col45, 'Cb R2': col46,
# #                             'Cb L3': col47, 'Cb R3': col48, 'Cb L4': col49, 'Cb R4': col50,
# #                             'Cbm L': col51, 'Cbm R': col52, 'Cb L max': col53,
# #                             'Cb R max': col54, 'Cb L min': col55, 'Cb R min': col56,
# #                             'fHa L1': col57, 'fHa R1': col58, 'fHa L2': col59, 'fHa R2': col60,
# #                             'fHa L3': col61, 'fHa R3': col62, 'fHa L4': col63, 'fHa R4': col64,
# #                             'fHam L': col65, 'fHam R': col66, 'fHa L max': col67,
# #                             'fHa R max': col68, 'fHa L min': col69, 'fHa R min': col70,
# #                             'Fa L1': col71, 'Fa R1': col72, 'Fa L2': col73, 'Fa R2': col74,
# #                             'Fa L3': col75, 'Fa R3': col76, 'Fa L4': col77, 'Fa R4': col78,
# #                             'Fa m L': col79, 'Fa m R': col80, 'Fa L max': col81,
# #                             'Fa R max': col82, 'Fa L min': col83, 'Fa R min': col84,
# #                             'ffa L1': col85, 'ffa R1': col86, 'ffa L2': col87, 'ffa R2': col88,
# #                             'ffa L3': col89, 'ffa R3': col90, 'ffa L4': col91, 'ffa R4': col92,
# #                             'ffam L': col93, 'ffam R': col94, 'ffa L max': col95,
# #                             'ffa R max': col96, 'ffa L min': col97, 'ffa R min': col98,
# #                             'Ca L1': col99, 'Ca R1': col100, 'Ca L2': col101, 'Ca R2': col102,
# #                             'Ca L3': col103, 'Ca R3': col104, 'Ca L4': col105, 'Ca R4': col106,
# #                             'Cam L': col107, 'Cam R': col108, 'Ca L max': col109,
# #                             'Ca R max': col110, 'Ca L min': col111, 'Ca R min': col112,
# #                             'fKo L1': col113, 'fKo R1': col114, 'fKo L2': col115,
# #                             'fKo R2': col116, 'fKo L3': col117, 'fKo R3': col118,
# #                             'fKo L4': col119, 'fKo R4': col120, 'fKo m L': col121,
# #                             'fKo m R': col122, 'fKo L max': col123, 'fKo R max': col124,
# #                             'fKo L min': col125, 'fKo R min': col126,
# #                             'Fp L': col127, 'Fp R': col128, 'Fr': col129,
# #                             'MdK': col130, 'MdKmin': col131, 'MdKmax': col132,
# #                         })
# #                     except (IndexError, ValueError):
# #                         continue  # skip malformed rows
# #         except FileNotFoundError:
# #             continue  # file missing — skip, don't crash
# #
# #     return klb03_data
# #
# #
# # # ── CPK calculation helper (original logic, unchanged) ──
# # def _calc_cpk_block(float_df, sorted_data, tolerance_cols):
# #     for column in float_df.columns:
# #         col_data = float_df[column].dropna()
# #         if len(col_data) == 0:
# #             continue
# #         tol = tolerance_cols.get(column)
# #         if tol is None:
# #             continue
# #
# #         col_min = col_data.min()
# #         col_max = col_data.max()
# #         mean = np.mean(col_data)
# #
# #         grouped = col_data.groupby(col_data.index // 5)
# #         range_data = grouped.apply(lambda x: x.max() - x.min())
# #         range_bar = np.mean(range_data)
# #
# #         if range_bar == 0:
# #             continue
# #
# #         std_dev_cpk = range_bar / 2.326
# #         usl = mean + 3 * std_dev_cpk
# #         lsl = mean - 3 * std_dev_cpk
# #         cp = (usl - lsl) / (6 * std_dev_cpk)
# #
# #         cpu = float((usl - mean) / (3 * std_dev_cpk))
# #         cpl = float((mean - lsl) / (3 * std_dev_cpk))
# #         cpk = min(cpu, cpl)
# #
# #         if len(col_data) > 0:
# #             within_tolerance = col_data[(col_data >= lsl) & (col_data <= usl)]
# #             pist_percentage = (len(within_tolerance) / len(col_data)) * 100
# #         else:
# #             pist_percentage = 0
# #
# #         utl = tol[1]
# #         ltl = tol[0]
# #
# #         sorted_data[0].update({
# #             f"{column}_std_CpK": np.floor(std_dev_cpk * 1000) / 1000,
# #             f"{column}_cp":      np.floor(cp * 1000) / 1000,
# #             f"{column}_CpK":     np.floor(cpk * 1000) / 1000,
# #             f"{column}_PIST":    np.floor(pist_percentage * 1000) / 1000,
# #             f"{column}_max":     col_max,
# #             f"{column}_min":     col_min,
# #             f"{column}_utl":     utl,
# #             f"{column}_ltl":     ltl,
# #         })
# #     return sorted_data
# #
# #
# # def _process(combined_data, tolerance_cols):
# #     if not combined_data:
# #         return []
# #     cleaned_data = [{k: v for k, v in d.items() if v != ''} for d in combined_data]
# #     sorted_data = sorted(cleaned_data, key=lambda x: x['Date'])
# #     data = pd.DataFrame(sorted_data)
# #     data = data[~data['Order No.'].str.contains('SETUP', na=False)]
# #     if data.empty:
# #         return []
# #     df_data = data.drop(columns=['Date', 'Order No.'])
# #     float_df = df_data.apply(pd.to_numeric, errors='coerce')
# #     sorted_data = _calc_cpk_block(float_df, sorted_data, tolerance_cols)
# #     return sorted_data
# #
# #
# # # ── Intermediate Line APIs ──
# #
# # class IntermediateD(JsonAPI):
# #     pass
# #
# # @Internal.mount(app=IntermediateD, path="gmm_intermediate_rev_d")
# # def _mount_app():
# #     return IntermediateD()
# #
# # class IntermediateDData:
# #     def gmm_intermediate_rev_d(self, filters=None):
# #         required_columns = load_col_txt_file()
# #         start_date = filters.get('Start Date')
# #         end_date = filters.get('End Date')
# #         machine = filters.get('Machine')
# #         klb01_data = read_csv_utf8_klb01(intermediate_gear_D_KLB01, start_date, end_date, machine, required_columns)
# #         klb02_data = read_csv_utf8_klb02(intermediate_gear_D_KLB02, start_date, end_date, machine, required_columns)
# #         klb03_data = read_csv_utf16_klb03_2(intermediate_gear_D_KLB03, start_date, end_date, machine)
# #         return _process(klb01_data + klb02_data + klb03_data, tolerance_intermediate_cols)
# #
# # @IntermediateD.path(model=IntermediateDData, path="")
# # def _path():
# #     return IntermediateDData()
# #
# # @IntermediateD.json(model=IntermediateDData)
# # def _json(model, request):
# #     filters = {}
# #     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
# #     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
# #     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
# #     return model.gmm_intermediate_rev_d(filters)
# #
# #
# # class IntermediateF(JsonAPI):
# #     pass
# #
# # @Internal.mount(app=IntermediateF, path="gmm_intermediate_rev_f")
# # def _mount_app():
# #     return IntermediateF()
# #
# # class IntermediateFData:
# #     def gmm_intermediate_rev_f(self, filters=None):
# #         required_columns = load_col_txt_file()
# #         start_date = filters.get('Start Date')
# #         end_date = filters.get('End Date')
# #         machine = filters.get('Machine')
# #         klb01_data = read_csv_utf8_klb01(intermediate_gear_F_KLB01, start_date, end_date, machine, required_columns)
# #         klb02_data = read_csv_utf8_klb02(intermediate_gear_F_KLB02, start_date, end_date, machine, required_columns)
# #         klb03_data = read_csv_utf16_klb03_2(intermediate_gear_F_KLB03, start_date, end_date, machine)
# #         return _process(klb01_data + klb02_data + klb03_data, tolerance_intermediate_cols)
# #
# # @IntermediateF.path(model=IntermediateFData, path="")
# # def _path():
# #     return IntermediateFData()
# #
# # @IntermediateF.json(model=IntermediateFData)
# # def _json(model, request):
# #     filters = {}
# #     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
# #     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
# #     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
# #     return model.gmm_intermediate_rev_f(filters)
# #
# #
# # class IntermediateH(JsonAPI):
# #     pass
# #
# # @Internal.mount(app=IntermediateH, path="gmm_intermediate_rev_h")
# # def _mount_app():
# #     return IntermediateH()
# #
# # class IntermediateHData:
# #     def gmm_intermediate_rev_h(self, filters=None):
# #         required_columns = load_col_txt_file()
# #         start_date = filters.get('Start Date')
# #         end_date = filters.get('End Date')
# #         machine = filters.get('Machine')
# #         klb01_data = read_csv_utf8_klb01(intermediate_gear_H_KLB01, start_date, end_date, machine, required_columns)
# #         klb03_data = read_csv_utf16_klb03_2(intermediate_gear_H_KLB03, start_date, end_date, machine)
# #         return _process(klb01_data + klb03_data, tolerance_intermediate_cols)
# #
# # @IntermediateH.path(model=IntermediateHData, path="")
# # def _path():
# #     return IntermediateHData()
# #
# # @IntermediateH.json(model=IntermediateHData)
# # def _json(model, request):
# #     filters = {}
# #     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
# #     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
# #     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
# #     return model.gmm_intermediate_rev_h(filters)
# #
# #
# # class IntermediateI(JsonAPI):
# #     pass
# #
# # @Internal.mount(app=IntermediateI, path="gmm_intermediate_rev_i")
# # def _mount_app():
# #     return IntermediateI()
# #
# # class IntermediateIData:
# #     def gmm_intermediate_rev_i(self, filters=None):
# #         required_columns = load_col_txt_file()
# #         start_date = filters.get('Start Date')
# #         end_date = filters.get('End Date')
# #         machine = filters.get('Machine')
# #         klb01_data = read_csv_utf8_klb01(intermediate_gear_I_KLB01, start_date, end_date, machine, required_columns)
# #         klb02_data = read_csv_utf8_klb02(intermediate_gear_I_KLB02, start_date, end_date, machine, required_columns)
# #         return _process(klb01_data + klb02_data, tolerance_intermediate_cols)
# #
# # @IntermediateI.path(model=IntermediateIData, path="")
# # def _path():
# #     return IntermediateIData()
# #
# # @IntermediateI.json(model=IntermediateIData)
# # def _json(model, request):
# #     filters = {}
# #     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
# #     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
# #     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
# #     return model.gmm_intermediate_rev_i(filters)
# #
# #
# # class IntermediateB(JsonAPI):
# #     pass
# #
# # @Internal.mount(app=IntermediateB, path="gmm_intermediate_rev_b")
# # def _mount_app():
# #     return IntermediateB()
# #
# # class IntermediateBData:
# #     def gmm_intermediate_rev_b(self, filters=None):
# #         required_columns = load_col_txt_file()
# #         start_date = filters.get('Start Date')
# #         end_date = filters.get('End Date')
# #         machine = filters.get('Machine')
# #         klb01_data = read_csv_utf8_klb01(intermediate_gear_B_KLB01, start_date, end_date, machine, required_columns)
# #         klb02_data = read_csv_utf8_klb02(intermediate_gear_B_KLB02, start_date, end_date, machine, required_columns)
# #         klb03_data = read_csv_utf16_klb03_2(intermediate_gear_B_KLB03, start_date, end_date, machine)
# #         return _process(klb01_data + klb02_data + klb03_data, tolerance_intermediate_cols)
# #
# # @IntermediateB.path(model=IntermediateBData, path="")
# # def _path():
# #     return IntermediateBData()
# #
# # @IntermediateB.json(model=IntermediateBData)
# # def _json(model, request):
# #     filters = {}
# #     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
# #     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
# #     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
# #     return model.gmm_intermediate_rev_b(filters)
# #
# #
# # # ── Input Pinion APIs ──
# #
# # class InputD(JsonAPI):
# #     pass
# #
# # @Internal.mount(app=InputD, path="gmm_input_rev_d")
# # def _mount_app():
# #     return InputD()
# #
# # class InputDData:
# #     def gmm_input_rev_d(self, filters=None):
# #         required_columns = load_col_txt_file()
# #         start_date = filters.get('Start Date')
# #         end_date = filters.get('End Date')
# #         machine = filters.get('Machine')
# #         klb02_data = read_csv_utf8_klb02(input_pinion_D_KLB02, start_date, end_date, machine, required_columns)
# #         return _process(klb02_data, tolerance_input_cols)
# #
# # @InputD.path(model=InputDData, path="")
# # def _path():
# #     return InputDData()
# #
# # @InputD.json(model=InputDData)
# # def _json(model, request):
# #     filters = {}
# #     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
# #     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
# #     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
# #     return model.gmm_input_rev_d(filters)
# #
# #
# # class InputE(JsonAPI):
# #     pass
# #
# # @Internal.mount(app=InputE, path="gmm_input_rev_e")
# # def _mount_app():
# #     return InputE()
# #
# # class InputEData:
# #     def gmm_input_rev_e(self, filters=None):
# #         required_columns = load_col_txt_file()
# #         start_date = filters.get('Start Date')
# #         end_date = filters.get('End Date')
# #         machine = filters.get('Machine')
# #         klb01_data = read_csv_utf8_klb01(input_pinion_E_KLB01, start_date, end_date, machine, required_columns)
# #         klb02_data = read_csv_utf8_klb02(input_pinion_E_KLB02, start_date, end_date, machine, required_columns)
# #         klb03_data = read_csv_utf16_klb03_2(input_pinion_E_KLB03, start_date, end_date, machine)
# #         return _process(klb01_data + klb02_data + klb03_data, tolerance_input_cols)
# #
# # @InputE.path(model=InputEData, path="")
# # def _path():
# #     return InputEData()
# #
# # @InputE.json(model=InputEData)
# # def _json(model, request):
# #     filters = {}
# #     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
# #     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
# #     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
# #     return model.gmm_input_rev_e(filters)
# #
# #
# # class InputF(JsonAPI):
# #     pass
# #
# # @Internal.mount(app=InputF, path="gmm_input_rev_f")
# # def _mount_app():
# #     return InputF()
# #
# # class InputFData:
# #     def gmm_input_rev_f(self, filters=None):
# #         required_columns = load_col_txt_file()
# #         start_date = filters.get('Start Date')
# #         end_date = filters.get('End Date')
# #         machine = filters.get('Machine')
# #         klb01_data = read_csv_utf8_klb01(input_pinion_F_KLB01, start_date, end_date, machine, required_columns)
# #         klb03_data = read_csv_utf16_klb03_2(input_pinion_F_KLB03, start_date, end_date, machine)
# #         return _process(klb01_data + klb03_data, tolerance_input_cols)
# #
# # @InputF.path(model=InputFData, path="")
# # def _path():
# #     return InputFData()
# #
# # @InputF.json(model=InputFData)
# # def _json(model, request):
# #     filters = {}
# #     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
# #     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
# #     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
# #     return model.gmm_input_rev_f(filters)
# #
# #
# # class InputG(JsonAPI):
# #     pass
# #
# # @Internal.mount(app=InputG, path="gmm_input_rev_g")
# # def _mount_app():
# #     return InputG()
# #
# # class InputGData:
# #     def gmm_input_rev_g(self, filters=None):
# #         required_columns = load_col_txt_file()
# #         start_date = filters.get('Start Date')
# #         end_date = filters.get('End Date')
# #         machine = filters.get('Machine')
# #         klb01_data = read_csv_utf8_klb01(input_pinion_G_KLB01, start_date, end_date, machine, required_columns)
# #         return _process(klb01_data, tolerance_input_cols)
# #
# # @InputG.path(model=InputGData, path="")
# # def _path():
# #     return InputGData()
# #
# # @InputG.json(model=InputGData)
# # def _json(model, request):
# #     filters = {}
# #     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
# #     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
# #     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
# #     return model.gmm_input_rev_g(filters)
# #
# #
# # class InputB(JsonAPI):
# #     pass
# #
# # @Internal.mount(app=InputB, path="gmm_input_rev_b")
# # def _mount_app():
# #     return InputB()
# #
# # class InputBData:
# #     def gmm_input_rev_b(self, filters=None):
# #         required_columns = load_col_txt_file()
# #         start_date = filters.get('Start Date')
# #         end_date = filters.get('End Date')
# #         machine = filters.get('Machine')
# #         klb01_data = read_csv_utf8_klb01(input_pinion_B_KLB01, start_date, end_date, machine, required_columns)
# #         klb02_data = read_csv_utf8_klb02(input_pinion_B_KLB02, start_date, end_date, machine, required_columns)
# #         klb03_data = read_csv_utf16_klb03_2(input_pinion_B_KLB03, start_date, end_date, machine)
# #         return _process(klb01_data + klb02_data + klb03_data, tolerance_input_cols)
# #
# # @InputB.path(model=InputBData, path="")
# # def _path():
# #     return InputBData()
# #
# # @InputB.json(model=InputBData)
# # def _json(model, request):
# #     filters = {}
# #     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
# #     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
# #     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
# #     return model.gmm_input_rev_b(filters)
# #
# #
# # # ── Output Pinion APIs ──
# #
# # class OutputD(JsonAPI):
# #     pass
# #
# # @Internal.mount(app=OutputD, path="gmm_output_rev_d")
# # def _mount_app():
# #     return OutputD()
# #
# # class OutputDData:
# #     def gmm_output_rev_d(self, filters=None):
# #         required_columns = load_col_txt_file()
# #         start_date = filters.get('Start Date')
# #         end_date = filters.get('End Date')
# #         machine = filters.get('Machine')
# #         klb01_data = read_csv_utf8_klb01(output_pinion_D_KLB01, start_date, end_date, machine, required_columns)
# #         return _process(klb01_data, tolerance_output_cols)
# #
# # @OutputD.path(model=OutputDData, path="")
# # def _path():
# #     return OutputDData()
# #
# # @OutputD.json(model=OutputDData)
# # def _json(model, request):
# #     filters = {}
# #     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
# #     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
# #     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
# #     return model.gmm_output_rev_d(filters)
# #
# #
# # class OutputC(JsonAPI):
# #     pass
# #
# # @Internal.mount(app=OutputC, path="gmm_output_rev_c")
# # def _mount_app():
# #     return OutputC()
# #
# # class OutputCData:
# #     def gmm_output_rev_c(self, filters=None):
# #         required_columns = load_col_txt_file()
# #         start_date = filters.get('Start Date')
# #         end_date = filters.get('End Date')
# #         machine = filters.get('Machine')
# #         klb01_data = read_csv_utf8_klb01(output_pinion_C_KLB01, start_date, end_date, machine, required_columns)
# #         klb02_data = read_csv_utf8_klb02(output_pinion_C_KLB02, start_date, end_date, machine, required_columns)
# #         klb03_data = read_csv_utf16_klb03_2(output_pinion_C_KLB03, start_date, end_date, machine)
# #         return _process(klb01_data + klb02_data + klb03_data, tolerance_output_cols)
# #
# # @OutputC.path(model=OutputCData, path="")
# # def _path():
# #     return OutputCData()
# #
# # @OutputC.json(model=OutputCData)
# # def _json(model, request):
# #     filters = {}
# #     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
# #     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
# #     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
# #     return model.gmm_output_rev_c(filters)
# #
# #
# # class OutputA(JsonAPI):
# #     pass
# #
# # @Internal.mount(app=OutputA, path="gmm_output_rev_a")
# # def _mount_app():
# #     return OutputA()
# #
# # class OutputAData:
# #     def gmm_output_rev_a(self, filters=None):
# #         required_columns = load_col_txt_file()
# #         start_date = filters.get('Start Date')
# #         end_date = filters.get('End Date')
# #         machine = filters.get('Machine')
# #         klb01_data = read_csv_utf8_klb01(output_pinion_A_KLB01, start_date, end_date, machine, required_columns)
# #         klb02_data = read_csv_utf8_klb02(output_pinion_A_KLB02, start_date, end_date, machine, required_columns)
# #         klb03_data = read_csv_utf16_klb03_2(output_pinion_A_KLB03, start_date, end_date, machine)
# #         return _process(klb01_data + klb02_data + klb03_data, tolerance_output_cols)
# #
# # @OutputA.path(model=OutputAData, path="")
# # def _path():
# #     return OutputAData()
# #
# # @OutputA.json(model=OutputAData)
# # def _json(model, request):
# #     filters = {}
# #     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
# #     if request.params.get('end_date'):   filters['End Date']   = request.params.get('end_date')
# #     if request.params.get('machine'):    filters['Machine']    = request.params.get('machine')
# #     return model.gmm_output_rev_a(filters)
# #
# #
# # # ── W68 Output Pinion API ──
# #
# # class W68OutputA(JsonAPI):
# #     pass
# #
# # @Internal.mount(app=W68OutputA, path="gmm_w68_output_rev_a")
# # def _mount_app():
# #     return W68OutputA()
# #
# # class W68OutputAData:
# #     def gmm_w68_output_rev_a(self, filters=None):
# #         start_date = filters.get('Start Date')
# #         end_date = filters.get('End Date')
# #         machine = filters.get('Machine')
# #         klb03_data = read_csv_utf16_klb03_2(w68_output_pinion_C_KLB03, start_date, end_date, machine)
# #         return _process(klb03_data, tolerance_w68_output_cols)
# #
# #
# # @W68OutputA.path(model=W68OutputAData, path="")
# # def _path():
# #     return W68OutputAData()
# #
# #
# # @W68OutputA.json(model=W68OutputAData)
# # def _json(model, request):
# #     filters = {}
# #     if request.params.get('start_date'): filters['Start Date'] = request.params.get('start_date')
# #     if request.params.get('end_date'):   filters['End Date'] = request.params.get('end_date')
# #     if request.params.get('machine'):    filters['Machine'] = request.params.get('machine')
# #     return model.gmm_w68_output_rev_a(filters)