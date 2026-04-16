import json
import os
import time
import re
from cdb import sqlapi
from datetime import datetime
import csv

INDEX_TRACKER = "index_tracker.json"
LOOKUP_FILE = "lookup.json"


def convert_date(date_str):
    """Convert date from DD-MM-YYYY to YYYY-MM-DD format"""
    try:
        return datetime.strptime(date_str, "%d-%m-%Y").strftime("%Y-%m-%d")
    except ValueError:
        try:
            # Try original format if conversion fails
            return datetime.strptime(date_str, "%Y-%m-%d").strftime("%Y-%m-%d")
        except ValueError:
            return None


def read_csv_utf8_klb01(klb01_file_path, start_date, end_date, machine, required_columns, order_no=None):
    klb01_data = []

    # Convert input dates to proper format
    start_date = convert_date(start_date) if start_date else None
    end_date = convert_date(end_date) if end_date else None

    with open(klb01_file_path, mode='r') as f:
        reader = csv.DictReader(f)
        for row in reader:
            if 'Date' in row and start_date and end_date:
                row_date = convert_date(row['Date'])
                if not row_date:
                    continue
                if not (datetime.strptime(start_date, "%Y-%m-%d") <=
                        datetime.strptime(row_date, "%Y-%m-%d") <=
                        datetime.strptime(end_date, "%Y-%m-%d")):
                    continue

            if machine and 'Order No.' in row:
                if not row['Order No.'].startswith(machine):
                    continue

            if order_no and 'Order No.' in row:
                if row['Order No.'] != order_no:
                    continue

            filtered_row = {col: row[col] for col in required_columns if col in row}
            filtered_row["machine_type"] = "klb01"
            klb01_data.append(filtered_row)

    return klb01_data


def read_csv_utf8_klb02(klb02_file_path, start_date, end_date, machine, required_columns, order_no=None):
    klb02_data = []

    # Convert input dates to proper format
    start_date = convert_date(start_date) if start_date else None
    end_date = convert_date(end_date) if end_date else None

    with open(klb02_file_path, mode='r') as f:
        reader = csv.DictReader(f)
        for row in reader:
            if 'Date' in row and start_date and end_date:
                row_date = convert_date(row['Date'])
                if not row_date:
                    continue
                if not (datetime.strptime(start_date, "%Y-%m-%d") <=
                        datetime.strptime(row_date, "%Y-%m-%d") <=
                        datetime.strptime(end_date, "%Y-%m-%d")):
                    continue

            if machine and 'Order No.' in row:
                if not row['Order No.'].startswith(machine):
                    continue

            if order_no and 'Order No.' in row:
                if row['Order No.'] != order_no:
                    continue

            filtered_row = {col: row[col] for col in required_columns if col in row}
            filtered_row["machine_type"] = "klb02"
            klb02_data.append(filtered_row)

    return klb02_data


def read_csv_utf16_klb03_2(klb03_file_path, start_date=None, end_date=None, machine=None, order_no=None):
    klb03_data = []

    # Convert input dates to proper format
    start_date = convert_date(start_date) if start_date else None
    end_date = convert_date(end_date) if end_date else None

    try:
        with open(klb03_file_path, encoding='utf-16', errors='replace') as file:
            try:
                csv_reader = csv.reader(file)
                next(csv_reader)
            except UnicodeError:
                file.seek(0)
                csv_reader = csv.reader(open(klb03_file_path, encoding='utf-16-le', errors='replace'))
                next(csv_reader)

            for values in csv_reader:
                if len(values) < 374:
                    continue

                order_no_row = values[2]
                date_str = values[4]
                date = convert_date(date_str)
                if not date:
                    continue

                if start_date:
                    try:
                        start = datetime.strptime(start_date, "%Y-%m-%d")
                        if datetime.strptime(date, "%Y-%m-%d") < start:
                            continue
                    except ValueError:
                        pass

                if end_date:
                    try:
                        end = datetime.strptime(end_date, "%Y-%m-%d")
                        if datetime.strptime(date, "%Y-%m-%d") > end:
                            continue
                    except ValueError:
                        pass

                if machine and not order_no_row.startswith(machine):
                    continue

                if order_no and order_no_row != order_no:
                    continue

                klb03_data.append({
                    'Order No.': order_no_row,
                    'Date': date,
                    "machine_type": "klb03",
                })
    except UnicodeError:
        with open(klb03_file_path, encoding='utf-16-le') as file:
            csv_reader = csv.reader(file)
            next(csv_reader)
            for values in csv_reader:
                if len(values) < 374:
                    continue
                date = convert_date(values[4])
                if date:
                    klb03_data.append({
                        'Order No.': values[2],
                        'Date': date
                    })

    return klb03_data


def load_index_tracker():
    if os.path.exists(INDEX_TRACKER):
        with open(INDEX_TRACKER, 'r') as f:
            return json.load(f)
    return {}


def save_index_tracker(data):
    with open(INDEX_TRACKER, 'w') as f:
        json.dump(data, f)


def extract_part_serial(order_no):
    """Extract everything after the first dash from order number"""
    if '-' in order_no:
        # Find the first dash and return everything after it
        first_dash_index = order_no.find('-')
        return order_no[first_dash_index + 1:]
    return None


def process_csv_files():
    print("Running job...")

    # Check if JSON files exist at start
    print(f"Index tracker file exists: {os.path.exists(INDEX_TRACKER)}")
    print(f"Lookup file exists: {os.path.exists(LOOKUP_FILE)}")

    query = "SELECT line_name, csv_file_path, kln_machine_type FROM kln_gmm_admin_1"
    result = sqlapi.RecordSet2(sql=query)

    index_data = load_index_tracker()
    print(f"Current index data: {index_data}")
    output = []

    print(f"Found {len(result)} records in database")

    for row in result:
        line_name = row.line_name
        csv_path = row.csv_file_path
        machine_type = row.kln_machine_type

        print(f"Processing: {line_name}, {csv_path}, {machine_type}")

        if not os.path.exists(csv_path):
            print(f"CSV file not found: {csv_path}")
            continue

        try:
            # Use appropriate function based on machine type
            if machine_type == "klb01":
                csv_data = read_csv_utf8_klb01(csv_path, None, None, None, ['Order No.', 'Date'])
            elif machine_type == "klb02":
                csv_data = read_csv_utf8_klb02(csv_path, None, None, None, ['Order No.', 'Date'])
            elif machine_type == "klb03":
                csv_data = read_csv_utf16_klb03_2(csv_path)
            else:
                print(f"Unknown machine type: {machine_type}")
                continue

            print(f"Read {len(csv_data)} total rows from {csv_path}")

        except Exception as e:
            print(f"Error reading {csv_path}: {e}")
            continue

        last_index = index_data.get(csv_path, 0)
        new_rows = csv_data[last_index:]
        print(f"Processing {len(new_rows)} new rows (starting from index {last_index})")

        for csv_row in new_rows:
            order_no = str(csv_row.get("Order No."))
            print(f"Processing order: {order_no}")

            if not order_no or order_no == "nan" or order_no == "None":
                print(f"Skipping invalid order_no: {order_no}")
                continue

            part_serial_no = extract_part_serial(order_no)
            if not part_serial_no:
                print(f"No part serial found for order: {order_no}")
                continue

            print(f"Found part serial: {part_serial_no}")
            output.append({
                "line_name": line_name,
                "machine_type": machine_type,
                "csv_file_path": csv_path,
                "order_no": order_no,
                "part_serial_no": part_serial_no
            })

        index_data[csv_path] = len(csv_data)
        print(f"Updated index for {csv_path} to {len(csv_data)}")

    if output:
        if os.path.exists(LOOKUP_FILE):
            with open(LOOKUP_FILE, 'r') as f:
                existing = json.load(f)
            print(f"Found existing lookup file with {len(existing)} records")
        else:
            existing = []
            print("Creating new lookup file")

        existing.extend(output)
        with open(LOOKUP_FILE, 'w') as f:
            json.dump(existing, f, indent=2)

        print(f"Processed {len(output)} new records.")
        print(f"Total records in lookup file: {len(existing)}")
    else:
        print("No new records to process.")
        # Check if lookup file exists even when no new records
        if os.path.exists(LOOKUP_FILE):
            with open(LOOKUP_FILE, 'r') as f:
                existing = json.load(f)
            print(f"Lookup file exists with {len(existing)} existing records")
        else:
            print("No lookup file exists - this might be the first run with already indexed data")
            print("Creating lookup file from existing indexed data...")

            # Reprocess all data to create lookup file
            existing = []
            for row in result:
                line_name = row.line_name
                csv_path = row.csv_file_path
                machine_type = row.kln_machine_type

                if not os.path.exists(csv_path):
                    continue

                try:
                    if machine_type == "klb01":
                        csv_data = read_csv_utf8_klb01(csv_path, None, None, None, ['Order No.', 'Date'])
                    elif machine_type == "klb02":
                        csv_data = read_csv_utf8_klb02(csv_path, None, None, None, ['Order No.', 'Date'])
                    elif machine_type == "klb03":
                        csv_data = read_csv_utf16_klb03_2(csv_path)
                    else:
                        continue

                    for csv_row in csv_data:
                        order_no = str(csv_row.get("Order No."))
                        if not order_no or order_no == "nan" or order_no == "None":
                            continue

                        part_serial_no = extract_part_serial(order_no)
                        if not part_serial_no:
                            continue

                        existing.append({
                            "line_name": line_name,
                            "machine_type": machine_type,
                            "csv_file_path": csv_path,
                            "order_no": order_no,
                            "part_serial_no": part_serial_no
                        })

                except Exception as e:
                    print(f"Error processing {csv_path}: {e}")
                    continue

            if existing:
                with open(LOOKUP_FILE, 'w') as f:
                    json.dump(existing, f, indent=2)
                print(f"Created lookup file with {len(existing)} records from existing data")
            else:
                print("No valid records found to create lookup file")

    save_index_tracker(index_data)
    print(f"Saved index tracker: {index_data}")


# Run indefinitely every 30 minutes


print("Job started. Running every 30 minutes without external libraries.")


def start_job_scheduler():
    import threading

    def run_job_every_30_minutes():
        print("Starting background CSV job every 30 minutes...")
        while True:
            try:
                process_csv_files()
            except Exception as e:
                print(f"Error in scheduled job: {e}")
            time.sleep(10)  # 30 minutes

    t = threading.Thread(target=run_job_every_30_minutes, daemon=True)
    t.start()  # Sleep for 1800 seconds = 30 minutes