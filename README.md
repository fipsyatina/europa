# EUROPA

I saw [Andrej Karpathy’s USA Civ](https://karpathy.ai/usaciv/) and thought, “Wait, wouldn’t it be cool to have something like this for Europe?”

So I made it. Then I zoomed in on Wrocław and the whole of Poland was still the same color.

Anyway, that’s how my little map ended up with **14,967 cities and towns**. 😅

**[Download the offline atlas](https://github.com/fipsyatina/europa/raw/refs/heads/main/index.html)** · [Screenshots](#a-trip-across-the-map) · [Data and credits](docs/SOURCES.md) · [How it works](#how-it-works)

![Terrain view of Europe with city banners, rivers, ports and a minimap](docs/screenshots/europe.jpg)

<sub>© EuroGeographics for the administrative boundaries · Noncommercial atlas · [Full credits](docs/SOURCES.md)</sub>

Save `index.html` and open it in your browser. The entire atlas works offline, including search, comparisons, charts and exports.

## A trip across the map

### Start in Wrocław

Press `/`, type `Wroclaw` and hit Enter. Click **Dolnośląskie** in the city card, choose **Explore districts**, then switch the indicator to **GDP per capita**.

In 2023, Wrocław city recorded **€30,200** per resident. The surrounding Wrocławski district recorded **€21,400**. That’s a difference of €8,800 across a boundary you can cross on your commute. The figures measure where output is produced, so commuters matter. [Eurostat regional accounts](https://ec.europa.eu/eurostat/databrowser/view/nama_10r_3gdp/default/table?lang=en)

![GDP per capita across Lower Silesia, with the five districts ranked on the left](docs/screenshots/lower-silesia.jpg)

| What’s in the city card? | How does Wrocław compare with Wałbrzych? |
| --- | --- |
| [![Wrocław population, cycle paths, car registrations and nearby towns](docs/screenshots/wroclaw.jpg)](docs/screenshots/wroclaw.jpg) | [![A side-by-side comparison of two Polish cities with dates for each observation](docs/screenshots/compare-cities.jpg)](docs/screenshots/compare-cities.jpg) |

### Head east to Lviv

Search for `Lviv` or `Львів`. The city, Lvivskyi Raion and Lviv Oblast are three different places in the data. Use the links above the city population to move between them.

| Ukraine’s regions | The seven districts of Lviv Oblast |
| --- | --- |
| [![Ukraine with 24 oblasts, Crimea and the cities of Kyiv and Sevastopol](docs/screenshots/ukraine.jpg)](docs/screenshots/ukraine.jpg) | [![The seven raions of Lviv Oblast, shaded by population](docs/screenshots/lviv-districts.jpg)](docs/screenshots/lviv-districts.jpg) |

**A note on Ukraine.** The district counts are historical estimates from [1 January 2022](https://stat.gov.ua/sites/default/files/2026-09/zb_chnas_22.pdf#page=13), before the full-scale invasion. They cannot tell us how many people live there today. The map covers all 136 raions. The ten in Crimea have no comparable 2022 count and remain gray on this layer.

### Zoom back out

![National populations across Europe](docs/screenshots/population.jpg)

Switch between **Countries**, **Regions**, **Districts** and **Cities**. Each level has its own observations. In the Cities view, dot size shows population and color follows the selected indicator. The numbers on city banners always show population.

| Consumer prices, EU average = 100 | Life expectancy at birth |
| --- | --- |
| [![Consumer price levels by country](docs/screenshots/consumer-prices.jpg)](docs/screenshots/consumer-prices.jpg) | [![Life expectancy in years by country](docs/screenshots/life-expectancy.jpg)](docs/screenshots/life-expectancy.jpg) |
| **Regional GDP per capita** | **Cities and towns** |
| [![Regional differences in GDP per capita](docs/screenshots/regional-gdp.jpg)](docs/screenshots/regional-gdp.jpg) | [![City populations across western and central Europe](docs/screenshots/cities.jpg)](docs/screenshots/cities.jpg) |

### Follow a number back to its source

Hover over the blue flask in Poland’s top bar. The **1.56%** is the share of GDP spent on research and development in 2023. Click the icon to map the indicator. Click a year in a local card to open the corresponding source.

| What does that icon mean? | What else can I map? |
| --- | --- |
| [![The R&D tooltip showing the definition, year and value for Poland](docs/screenshots/poland-research.jpg)](docs/screenshots/poland-research.jpg) | [![The lenses menu with indicators grouped by subject](docs/screenshots/lenses.jpg)](docs/screenshots/lenses.jpg) |

### Compare two places

Open the report using the building icon. Try **Where does it flip?** to find pairs of countries where the cheaper country overall is more expensive for a particular category. You can inspect the series, change the year and export the underlying values as CSV.

| A basket in Ukraine and Poland | European Parliament turnout in Poland and Germany |
| --- | --- |
| [![A price comparison with a basket calculator and timeline](docs/screenshots/report.jpg)](docs/screenshots/report.jpg) | [![The European Parliament turnout report with two national time series](docs/screenshots/turnout.jpg)](docs/screenshots/turnout.jpg) |

### On a phone

Pinch to zoom or use the plus and minus buttons. Tap a city to bring up its details while keeping the map in view.

<p align="center">
  <img src="docs/screenshots/phone-terrain.jpg" width="31%" alt="Europe in portrait view">
  <img src="docs/screenshots/phone-density.jpg" width="31%" alt="District population density on a phone">
  <img src="docs/screenshots/phone-lviv.jpg" width="31%" alt="Lviv city card and map on a phone">
</p>

## How it works

The browser draws the map with Canvas 2D. Geographic features share a Lambert azimuthal equal-area projection. The city labels stay the same size as you zoom, and a collision check decides which ones fit. The terrain hexagons provide texture. The colored areas follow actual statistical or administrative boundaries.

| Level | Coverage |
| --- | ---: |
| Countries and territories | 50 |
| Regions and equivalent areas | 505 |
| Districts and equivalent areas | 1,660 |
| Cities and towns | 14,967 |

Some sources cover fewer places than others. City points can represent municipalities or larger urban areas. The observation year is shown where available. [Data notes and limitations](docs/SOURCES.md)

### Running and editing

The only file needed to use EUROPA is [index.html](index.html). You can also serve the repository locally with `python3 -m http.server 8000` and open [localhost](http://localhost:8000).

- [src/map.js](src/map.js) draws the terrain, polygons, labels and markers.
- [src/levels.js](src/levels.js) and [src/explore.js](src/explore.js) connect places, indicators and comparisons.
- [src/app.js](src/app.js) powers the embedded report.
- [tools/build.py](tools/build.py) rebuilds the interface from source, reusing the two JSON snapshots embedded in the tracked HTML. Keep that file when editing. The build is offline and retains the compiled data rather than fetching updated statistics.

Use Python 3.9+ for the build. The optional browser tests and screenshot script use Node.js, Playwright and a local installation of Google Chrome.

```sh
python3 tools/build.py
python3 tools/build.py --check
npm install
npm test
node tools/screenshots.cjs
```

## Credits

Built by [Taras Shevchenko](https://github.com/fipsyatina) with Codex. The idea and visual direction came from [Andrej Karpathy’s USA Civ](https://karpathy.ai/usaciv/). I also came across [Mathieu Astruc’s Europe-Civilization](https://github.com/lmveprog/Europe-Civilization) while getting this ready to share. It’s another take on the same idea.

Data contributors include Eurostat, the World Bank, the European Parliament, Statistics Poland, Ukrstat, GeoNames, Natural Earth and HDX. © EuroGeographics for the administrative boundaries. [Sources, attribution and reuse terms](docs/SOURCES.md)
