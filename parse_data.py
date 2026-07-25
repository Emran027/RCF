import openpyxl
import json
import os

def parse_excel():
    if not os.path.exists("RD Field force.xlsx"):
        print("Excel file not found!")
        return

    wb = openpyxl.load_workbook("RD Field force.xlsx", data_only=True)
    sheet = wb["RD FF Sheet"]

    regions_data = {}
    
    # We will track current region and db to handle merged cells or group headers
    current_region = None
    current_db = None

    for r_idx in range(6, sheet.max_row + 1):
        row_vals = [sheet.cell(row=r_idx, column=c_idx).value for c_idx in range(1, 15)]
        
        # Check if the row is empty
        if not any(v is not None for v in row_vals):
            continue
            
        reg = row_vals[0]
        territory = row_vals[1]
        db_status = row_vals[2]
        db_name = row_vals[3]
        sr_status = row_vals[4]
        sr_name = row_vals[5]
        
        # If the row looks like a header (e.g. "Region : Keraniganj"), update current region
        if reg and str(reg).startswith("Region :"):
            current_region = str(reg).replace("Region :", "").strip().capitalize()
            continue

        if reg:
            # Clean region name
            reg_str = str(reg).strip()
            if "Grand Total" in reg_str or reg_str.lower() == "region":
                continue
            current_region = reg_str.capitalize()

        if db_name:
            current_db = str(db_name).strip()
        elif db_status == "DB" or territory:
            # If territory is present but db_name is empty, it might be a new group or we keep current_db
            pass
            
        if sr_name:
            sr_clean = str(sr_name).strip()
            # Ignore vacancies or placeholders
            if sr_clean.lower() in ["vacancy", "vacant", "dsr policy"] or not sr_clean:
                continue
                
            if not current_region:
                continue
                
            if current_region not in regions_data:
                regions_data[current_region] = []
                
            regions_data[current_region].append({
                "sr_name": sr_clean,
                "db_name": current_db if current_db else ""
            })

    # Sort keys
    sorted_regions = {k: regions_data[k] for k in sorted(regions_data.keys())}
    
    # Write to JSON file
    with open("sr_data.json", "w", encoding="utf-8") as f:
        json.dump(sorted_regions, f, ensure_ascii=False, indent=2)
        
    print(f"Successfully extracted {len(sorted_regions)} regions to sr_data.json")
    for r, srs in list(sorted_regions.items())[:3]:
        print(f"Region: {r} ({len(srs)} SRs)")
        for item in srs[:3]:
            print(f"  SR: {item['sr_name']} | DB: {item['db_name']}")

if __name__ == "__main__":
    parse_excel()
