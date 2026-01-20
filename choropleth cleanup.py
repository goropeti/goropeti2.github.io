import requests
import json

# Évek tartománya
start_year = 2000
end_year = 2021

# Országkód mapping letöltése
mapping_url = "https://raw.githubusercontent.com/lukes/ISO-3166-Countries-with-Regional-Codes/master/slim-3/slim-3.json"
mapping_dict = {item['alpha-3']: int(item['country-code']) for item in requests.get(mapping_url).json()}

all_years_data = []

print("Adatok letöltése...")
# A Világbank API-nál le tudjuk kérni az időintervallumot egyszerre
url = f"https://api.worldbank.org/v2/country/all/indicator/AG.LND.FRST.ZS?format=json&per_page=10000&date={start_year}:{end_year}"
response = requests.get(url)
data = response.json()[1]

for entry in data:
    iso3 = entry['countryiso3code']
    if iso3 in mapping_dict and entry['value'] is not None:
        all_years_data.append({
            "id": mapping_dict[iso3],
            "year": int(entry['date']),
            "country": entry['country']['value'],
            "forest_cover": round(entry['value'], 2)
        })

with open('forest_map_data.json', 'w') as f:
    json.dump(all_years_data, f)

print(f"Kész! {len(all_years_data)} adatpont elmentve a forest_map_data.json fájlba.")