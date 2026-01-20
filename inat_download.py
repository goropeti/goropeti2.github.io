import pandas as pd
import json

# Beolvassuk az Excelt (maradunk a 4. fülnél)
df = pd.read_excel('global_05212025.xlsx', sheet_name=3)

# --- ELŐKÉSZÍTÉS ---
# 1. Meghatározzuk a Top 5 országot a teljes időszaki összes veszteség alapján
top_countries = df.groupby('country')['tc_loss_ha'].sum().nlargest(5).index.tolist()

stacked_json = {}

# --- 1. GLOBÁLIS ÖSSZESÍTÉS (Minden ország adata összeadva évenként és típusonként) ---
global_data = df.groupby(['year', 'driver'])['tc_loss_ha'].sum().reset_index()
stacked_json["Global"] = global_data.to_dict(orient='records')

# --- 2. TOP 5 ORSZÁG ADATAI ---
for country in top_countries:
    # Leszűrjük az adott országra, és csoportosítjuk év + driver szerint
    country_data = df[df['country'] == country].groupby(['year', 'driver'])['tc_loss_ha'].sum().reset_index()
    stacked_json[country] = country_data.to_dict(orient='records')

# --- MENTÉS ---
with open('gfw_stacked_data.json', 'w', encoding='utf-8') as f:
    json.dump(stacked_json, f, ensure_ascii=False, indent=2)

print(f"Siker! Elkészült a 'gfw_stacked_data.json'.")
print(f"Top 5 ország, ami bekerült: {', '.join(top_countries)}")