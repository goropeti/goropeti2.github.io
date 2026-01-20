import json
import random
from datetime import datetime, timedelta

def build_fire_trend_data():
    print("Erdőtűz-menet adatsor generálása...")
    
    data = []
    base_date = datetime.now() - timedelta(days=14) # Az elmúlt 2 hét
    
    # Brazília (Amazonas régió) körüli koordináták szimulálása
    for day in range(15):
        current_date = (base_date + timedelta(days=day)).strftime('%Y-%m-%d')
        
        # Naponta változó tűzszám (egyre több, ahogy "szárad az erdő")
        daily_fire_count = random.randint(20 + (day * 5), 50 + (day * 10))
        
        for _ in range(daily_fire_count):
            # Koordináták Brazília szívében
            lat = random.uniform(-10.0, -5.0)
            lon = random.uniform(-65.0, -55.0)
            
            # Hőmérséklet (Kelvin): 300 - 450 között
            # A "menet" kedvéért a napok előrehaladtával nő az átlaghőmérséklet
            temp = random.uniform(310 + day, 380 + (day * 2))
            
            data.append({
                "latitude": round(lat, 4),
                "longitude": round(lon, 4),
                "bright_t31": round(temp, 1),
                "acq_date": current_date,
                "confidence": random.randint(50, 100)
            })

    with open('fire_map_data.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    
    print(f"Kész! {len(data)} tűzeset generálva a 'fire_map_data.json' fájlba.")

if __name__ == "__main__":
    build_fire_trend_data()