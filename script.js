console.log("Script betöltve");

const MAP_KEY = '272ba98895e6b3174cd9aa287d3fa600'; // Csak egyszer kell beírni!
const testUrl = `https://firms.modaps.eosdis.nasa.gov/api/country/csv/${MAP_KEY}/VIIRS_SNPP_NRT/USA/1`;

// Kényszerítsünk egy hívást, hogy lássuk a Network fülön
fetch(testUrl)
    .then(response => console.log("NASA válasz státusz:", response.status))
    .catch(err => console.error("NASA hívás hiba:", err));

async function renderStaticCharts() {
    const response = await fetch('forest_data.json');
    const data = await response.json();

    const mapSpec = {
  "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
  "width": "container",
  "height": 500,
  "background": "transparent",
  
  "params": [
    {
      "name": "year_selection",
      "value": 2021,
      "bind": {
        "input": "range",
        "min": 2000,
        "max": 2021,
        "step": 1,
        "name": "Aktuális év: "
      }
    }
  ],

  "projection": { "type": "equalEarth" },

  "layer": [
    // 1. RÉTEG: Sötét háttér az országoknak (hogy látszódjon, mi hiányzik)
    {
      "data": {
        "url": "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json",
        "format": { "type": "topojson", "feature": "countries" }
      },
      "mark": { "type": "geoshape", "fill": "#1a1a1a", "stroke": "#333", "strokeWidth": 0.5 }
    },
    // 2. RÉTEG: Az adatokkal feltöltött térkép
    {
      "data": { "url": "forest_map_data.json" },
      "transform": [
        // HIBAJAVÍTÁS: Itt alakítjuk át a 76-ot "076"-tá, hogy Brazília és társai megjelenjenek
        { "calculate": "format(datum.id, '03d')", "as": "padded_id" },
        
        // Csak a kiválasztott év adatait tartjuk meg
        { "filter": "datum.year == year_selection" },
        
        // Összekötjük a javított ID-t a térképfájllal
        {
          "lookup": "padded_id",
          "from": {
            "data": {
              "url": "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json",
              "format": { "type": "topojson", "feature": "countries" }
            },
            "key": "id"
          },
          "as": "geo"
        }
      ],
      "mark": { "type": "geoshape", "stroke": "#111", "strokeWidth": 0.3 },
      "encoding": {
        "shape": { "field": "geo", "type": "geojson" },
        "color": {
          "field": "forest_cover",
          "type": "quantitative",
          "title": "Erdő (%)",
          "scale": {
            "type": "linear",
            // A 'magma' vagy 'inferno' skála sokkal látványosabb a sötét módban
            "scheme": "magma", 
            "reverse": true,
            // LÁTVÁNYOSSÁG JAVÍTÁSA: 
            // Nem 0-100-ig nézzük, hanem ahol a legtöbb ország van (5% - 70%)
            // Így a tizedesnyi változás is nagyobb színugrást jelent.
            "domain": [5, 70] 
          },
          "legend": {
            "orient": "bottom",
            "direction": "horizontal",
            "gradientLength": 400,
            "titleColor": "#888",
            "labelColor": "#888"
          }
        },
        "tooltip": [
          { "field": "country", "type": "nominal", "title": "Ország" },
          { "field": "forest_cover", "type": "quantitative", "title": "Erdőborítottság (%)", "format": ".2f" },
          { "field": "year", "type": "quantitative", "title": "Év" }
        ]
      }
    }
  ],
  "config": {
    "view": { "stroke": null }
  }
};

vegaEmbed('#viz-map', mapSpec, { "actions": false, "theme": "dark" });

    // 1. Donut Chart: Erdőveszteség okai
    const donutSpec = {
        $schema: "https://vega.github.io/schema/vega-lite/v5.json",
        width: "container",
        height: 300,
        background: "transparent",
        data: { values: data.drivers },
        mark: { type: "arc", innerRadius: 80, stroke: "#161512", strokeWidth: 2 },
        encoding: {
            theta: { field: "tc_loss_ha", type: "quantitative" },
            color: {
                field: "driver",
                type: "nominal",
                scale: { scheme: "oranges" }, // Automatikus narancs skála
                legend: { labelColor: "#a4a4a4", title: null }
            },
            tooltip: [{ field: "driver", title: "Ok" }, { field: "tc_loss_ha", title: "Hektár", format: "," }]
        }
    };

    // 2. Area Chart: Tűz okozta veszteség trendje
    const areaSpec = {
        $schema: "https://vega.github.io/schema/vega-lite/v5.json",
        width: "container",
        height: 300,
        background: "transparent",
        data: { values: data.fire_trends },
        mark: {
            type: "area",
            line: { color: "#e85d04", strokeWidth: 3 },
            color: {
                x1: 1, y1: 1, x2: 1, y2: 0,
                gradient: "linear",
                stops: [
                    {offset: 0, color: "transparent"},
                    {offset: 1, color: "#e85d04"}
                ]
            }
        },
        encoding: {
            x: { field: "year", type: "quantitative", axis: { format: "d", grid: false, labelColor: "#a4a4a4" }, title: "Év" },
            y: { field: "tc_loss_ha", type: "quantitative", axis: { labelColor: "#a4a4a4" }, title: "Veszteség (Ha)" },
            tooltip: [{ field: "year", title: "Év" }, { field: "tc_loss_ha", title: "Veszteség", format: "," }]
        }
    };

    const scatterSpec = {
  "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
  "width": "container",
  "height": 400,
  "background": "transparent",
  
  // Adatforrás
  "data": { "url": "scatter_data.json" },

  // Interaktív csúszka ugyanúgy, mint a térképnél
  "params": [
    {
      "name": "year_select",
      "value": 2021,
      "bind": {
        "input": "range", 
        "min": 2000, 
        "max": 2021, 
        "step": 1, 
        "name": "Vizsgált év: "
      }
    }
  ],

  // Szűrés az évre
  "transform": [
    { "filter": "datum.year == year_select" },
    // Csak a releváns GDP tartomány (pl. 500 USD felett) a torzítás elkerülése végett
    { "filter": "datum.gdp > 0" } 
  ],

  "mark": {
    "type": "circle",
    "opacity": 0.7, // Áttetsző, hogy látszódjon az átfedés
    "stroke": "#fff",
    "strokeWidth": 0.5
  },

  "encoding": {
    // X-Tengely: GDP (Logaritmikus skála!)
    "x": {
      "field": "gdp",
      "type": "quantitative",
      "title": "GDP / Fő (USD - Logaritmikus)",
      "scale": { "type": "log", "domain": [200, 150000] },
      "axis": { 
        "gridColor": "#333", 
        "labelColor": "#888", 
        "titleColor": "#aaa" 
      }
    },
    // Y-Tengely: Erdőborítottság
    "y": {
      "field": "forest",
      "type": "quantitative",
      "title": "Erdőborítottság (%)",
      "scale": { "domain": [0, 100] },
      "axis": { 
        "gridColor": "#333", 
        "labelColor": "#888", 
        "titleColor": "#aaa" 
      }
    },
    // Méret: Népesség
    "size": {
      "field": "pop",
      "type": "quantitative",
      "title": "Népesség",
      "scale": { "range": [10, 1000] }, // Buborékok mérettartománya pixelben
      "legend": null // Nem kell legenda a mérethez, mert csak zavarna
    },
    // Szín: Erdő aránya (hogy vizuálisan összekössük a térképpel)
    "color": {
      "field": "forest",
      "type": "quantitative",
      "scale": { "scheme": "magma", "reverse": true, "domain": [5, 70] },
      "legend": null
    },
    // Tooltip
    "tooltip": [
      { "field": "country", "title": "Ország" },
      { "field": "gdp", "title": "GDP/fő ($)", "format": ",.0f" },
      { "field": "forest", "title": "Erdő (%)", "format": ".1f" },
      { "field": "pop", "title": "Népesség", "format": ",.0f" }
    ]
  }
};

// Megjelenítés
vegaEmbed('#viz-scatter', scatterSpec, { "actions": false, "theme": "dark" });

    // 4. LOLLIPOP CHART: Valódi Média Említések (Scrapelt adatok)
        const mediaSpec = {
            $schema: "https://vega.github.io/schema/vega-lite/v5.json",
            width: "container",
            height: 300,
            background: "transparent",
            data: { values: data.media_coverage },
            layer: [
                {
                    mark: { type: "rule", color: "#2b2926", strokeWidth: 2 },
                    encoding: {
                        x: { field: "month", type: "ordinal", title: "Hónap (Utolsó 12 hónap)", axis: { labelColor: "#a4a4a4", labelAngle: 0 } },
                        y: { field: "mentions", type: "quantitative" }
                    }
                },
                {
                    mark: { 
                        type: "circle", 
                        size: 250, 
                        color: "#ffba08", 
                        opacity: 1,
                        stroke: "#e85d04",
                        strokeWidth: 1
                    },
                    encoding: {
                        x: { field: "month", type: "ordinal" },
                        y: { field: "mentions", type: "quantitative", title: "Hírek száma", axis: { labelColor: "#a4a4a4" } },
                        tooltip: [
                            { field: "month", title: "Hónap" },
                            { field: "mentions", title: "Hírek száma" },
                            { field: "top_headline", title: "Vezető szalagcím" }
                        ]
                    }
                }
            ]
        };


    vegaEmbed('#viz-area', areaSpec, { actions: false });
    vegaEmbed('#viz-season', donutSpec, { actions: false });
    //vegaEmbed('#viz-media', mediaSpec, { actions: false });

    const streamSpec = {
  "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
  "width": "container",
  "height": 300,
  "background": "transparent",
  "data": { "url": "media_coverage.json" },
  "mark": "area",
  "encoding": {
    "x": {
      "timeUnit": "yearmonth",
      "field": "date",
      "axis": { "domain": false, "format": "%Y", "tickSize": 0, "labelColor": "#888" },
      "title": null
    },
    "y": {
      "aggregate": "sum",
      "field": "coverage",
      "type": "quantitative",
      "axis": null,
      "stack": "center" // Ez teszi "stream" jellegűvé
    },
    "color": {
      "field": "region",
      "type": "nominal",
      "scale": {
        "domain": ["Amazonas", "Ausztrália", "Kalifornia"],
        "range": ["#e6550d", "#fd8d3c", "#fdd0a2"] // Tűz-színpaletta
      },
      "legend": { "title": "Régió", "labelColor": "#888", "titleColor": "#888" }
    },
    "tooltip": [
      { "field": "date", "type": "temporal", "title": "Dátum", "format": "%Y %B" },
      { "field": "region", "type": "nominal", "title": "Régió" },
      { "field": "coverage", "type": "quantitative", "title": "Média említések" }
    ]
  },
  "config": {
    "view": { "stroke": null }
  }
};

vegaEmbed('#viz-media', streamSpec, { "actions": false });
}



document.addEventListener('DOMContentLoaded', renderStaticCharts);

async function initStackedDashboard() {
    try {
        const response = await fetch('gfw_stacked_data.json');
        const allData = await response.json();
        
        const selector = document.getElementById('country-selector');
        
        // Legördülő feltöltése
        Object.keys(allData).forEach(key => {
            const opt = document.createElement('option');
            opt.value = key;
            opt.innerHTML = key === 'Global' ? '🌍 Global Trend' : key;
            selector.appendChild(opt);
        });

        function updateStackedChart(selectedKey) {
            const spec = {
                $schema: "https://vega.github.io/schema/vega-lite/v5.json",
                width: "container",
                height: "container", // Kitölti a kártyát
                background: "transparent",
                data: { values: allData[selectedKey] },
                mark: { type: "bar", stroke: "#161512", strokeWidth: 0.5 },
                encoding: {
                    x: { 
                        field: "year", 
                        type: "ordinal", 
                        title: "Év", 
                        axis: { labelAngle: -45, labelColor: "#a4a4a4", titleColor: "#a4a4a4", grid: false } 
                    },
                    y: { 
                        field: "tc_loss_ha", 
                        type: "quantitative", 
                        title: "Veszteség (Hektár)",
                        axis: { labelColor: "#a4a4a4", titleColor: "#a4a4a4", gridColor: "#2b2926" }
                    },
                    color: { 
                        field: "driver", 
                        type: "nominal", 
                        title: null,
                        scale: { scheme: "spectral" }, // Illeszkedik a tüzes színekhez
                        legend: { labelColor: "#a4a4a4", orient: "bottom", columns: 2 }
                    },
                    tooltip: [
                        { field: "year", title: "Év" },
                        { field: "driver", title: "Ok" },
                        { field: "tc_loss_ha", title: "Hektár", format: "," }
                    ]
                },
                config: { view: { stroke: "transparent" } }
            };
            vegaEmbed('#viz-stacked', spec, { actions: false });
        }

        updateStackedChart('Global');
        selector.onchange = (e) => updateStackedChart(e.target.value);

    } catch (err) {
        console.error("Hiba az adatok betöltésekor:", err);
    }
}

// Ne felejtsd el hozzáadni az eseménykezelőhöz:
document.addEventListener('DOMContentLoaded', () => {
    renderStaticCharts(); // A meglévő függvényed
    initStackedDashboard(); // Az új függvény
});