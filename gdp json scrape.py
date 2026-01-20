import requests
import json

# Indikátorok
indicators = ["AG.LND.FRST.ZS", "NY.GDP.PCAP.CD", "SP.POP.TOTL"]
start_year = 2000
end_year = 2021

# 1. Először lekérjük az összes ország metaadatát, hogy tudjuk, mi "régió" és mi "ország"
print("Országlisták letöltése...")
meta_url = "https://api.worldbank.org/v2/country?format=json&per_page=500"
meta_data = requests.get(meta_url).json()[1]
# Csak azokat tartjuk meg, amik NEM 'Aggregates' típusúak
valid_countries = {c['id']: c['name'] for c in meta_data if c['region']['value'] != 'Aggregates'}

merged_data = {}

print("Adatok összefésülése (csak valódi országok)...")

for indicator in indicators:
    print(f"Letöltés: {indicator}...")
    url = f"https://api.worldbank.org/v2/country/all/indicator/{indicator}?format=json&per_page=15000&date={start_year}:{end_year}"
    
    response = requests.get(url)
    data = response.json()[1]
    
    for entry in data:
        code = entry['countryiso3code']
        # CSAK AKKOR adjuk hozzá, ha benne van a valid_countries listánkban!
        if code in valid_countries and entry['value'] is not None:
            year = int(entry['date'])
            key = f"{code}_{year}"
            
            if key not in merged_data:
                merged_data[key] = {
                    "country": valid_countries[code],
                    "code": code,
                    "year": year,
                    "forest": None, "gdp": None, "pop": None
                }
            
            if indicator == "AG.LND.FRST.ZS": merged_data[key]["forest"] = round(entry['value'], 2)
            elif indicator == "NY.GDP.PCAP.CD": merged_data[key]["gdp"] = round(entry['value'], 0)
            elif indicator == "SP.POP.TOTL": merged_data[key]["pop"] = int(entry['value'])

# Szűrés: csak azok, ahol minden adat megvan
final_list = [v for k, v in merged_data.items() if v['forest'] and v['gdp'] and v['pop']]

with open('scatter_data.json', 'w') as f:
    json.dump(final_list, f)

print(f"Kész! {len(final_list)} valódi ország-adatpont elmentve.")