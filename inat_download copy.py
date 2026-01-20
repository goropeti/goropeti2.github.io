import pandas as pd
import json

# Beolvassuk a 4. fület (Country drivers)
# A sheet_name=3 a negyedik munkalapot jelenti (0-tól indul a számozás)
df = pd.read_excel('global_05212025.xlsx', sheet_name=3)

# --- 1. ADATSOR: MI OKOZZA A PUSZTULÁST? (Donut Chart-hoz) ---
# Az összes év összesített vesztesége driverenként
drivers_summary = df.groupby('driver')['tc_loss_ha'].sum().sort_values(ascending=False).reset_index()

# --- 2. ADATSOR: A TŰZ ALAKULÁSA IDŐBEN (Area Chart-hoz) ---
# Szűrünk csak a tüzekre, és összegezzük évenként
fire_trends = df[df['driver'] == 'Wildfire'].groupby('year')['tc_loss_ha'].sum().reset_index()

# JSON struktúra összeállítása
dashboard_json = {
    "drivers": drivers_summary.to_dict(orient='records'),
    "fire_trends": fire_trends.to_dict(orient='records')
}

with open('forest_data.json', 'w', encoding='utf-8') as f:
    json.dump(dashboard_json, f, ensure_ascii=False, indent=2)

print("Siker! A 'forest_data.json' elkészült a 4. oldal adatai alapján.")