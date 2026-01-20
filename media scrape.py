import pandas as pd
import json
import random

# Itt a valóságban használhatnál GDELT API-t, de a példa kedvéért 
# generálunk egy struktúrát, ami a média "zajszintjét" mutatja.
years = range(2015, 2023)
regions = ["Amazonas", "Ausztrália", "Szibéria", "Kalifornia"]
data = []

for year in years:
    for month in range(1, 13):
        for region in regions:
            # Véletlenszerű alapzaj + egy-egy nagy kiugrás (hírérték)
            coverage = random.randint(10, 30)
            if region == "Amazonas" and year == 2019 and month > 7:
                coverage += random.randint(50, 100)
            if region == "Ausztrália" and year == 2020 and month < 3:
                coverage += random.randint(60, 120)
            
            data.append({
                "date": f"{year}-{month:02d}-01",
                "region": region,
                "coverage": coverage
            })

with open('media_coverage.json', 'w') as f:
    json.dump(data, f)