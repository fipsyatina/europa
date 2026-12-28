# EUROPA

I saw [Andrej Karpathy’s USA Civ](https://karpathy.ai/usaciv/) and thought, “Wait, wouldn’t it be cool to have something like this for Europe?”

So I made it. 😅

The entire map, down to **14,967 cities and towns**, fits in a single HTML file.

**[Download the offline atlas](https://github.com/fipsyatina/europa/raw/refs/heads/main/index.html)** · [Screenshots](#a-trip-across-the-map) · [Data and credits](docs/SOURCES.md) · [How it works](#how-it-works)

![Terrain view of Europe with city banners, rivers, ports and a minimap](docs/screenshots/europe.jpg)

<sub>© EuroGeographics for the administrative boundaries · Noncommercial atlas · [Full credits](docs/SOURCES.md)</sub>

Save `index.html` and open it in your browser. The entire atlas works offline, including search, comparisons, charts and exports.

## A trip across the map

### How far can you zoom in?

Press `/`, search for `Spain` and choose **Explore regions**. Select **Cataluña**, then **Explore districts**. The map now shows the four provinces of Catalonia. Pick **Girona** and click **Explore cities** to see the towns inside it.

| Spain by region | Catalonia by province |
| --- | --- |
| [![Spain with its regions ranked by population](docs/screenshots/spain.jpg)](docs/screenshots/spain.jpg) | [![Population across Barcelona, Girona, Lleida and Tarragona](docs/screenshots/catalonia.jpg)](docs/screenshots/catalonia.jpg) |

### Bologna or Florence?

Search for `Bologna`, click **Compare** and pick **Florence**. In 2022, Bologna reported a **171 km** cycling network, compared with **90 km** in Florence. The dates beside the numbers open the source tables.

| Bologna, Italy | Bologna and Florence side by side |
| --- | --- |
| [![Bologna’s population, cycle network and car registrations](docs/screenshots/bologna.jpg)](docs/screenshots/bologna.jpg) | [![Five city indicators for Bologna and Florence with the year of each observation](docs/screenshots/bologna-florence.jpg)](docs/screenshots/bologna-florence.jpg) |

Close the comparison, follow **Emilia-Romagna** in the city card and choose **Explore districts**. Switch the indicator to **GDP per capita**. In 2023, the Bologna district recorded €50,100 per resident and neighboring Ferrara recorded €30,200. This measures economic output where people work. Commuting can affect the figures. [Eurostat regional accounts](https://ec.europa.eu/eurostat/databrowser/view/nama_10r_3gdp/default/table?lang=en)

![GDP per capita across the nine districts of Emilia-Romagna in northern Italy](docs/screenshots/emilia-romagna.jpg)

### Zoom back out

![National populations across Europe](docs/screenshots/population.jpg)

Switch between **Countries**, **Regions**, **Districts** and **Cities**. Each level has its own observations. In the Cities view, dot size shows population and color follows the selected indicator. The numbers on city banners always show population.

| Consumer prices, EU average = 100 | Life expectancy at birth |
| --- | --- |
| [![Consumer price levels by country](docs/screenshots/consumer-prices.jpg)](docs/screenshots/consumer-prices.jpg) | [![Life expectancy in years by country](docs/screenshots/life-expectancy.jpg)](docs/screenshots/life-expectancy.jpg) |
| **Regional GDP per capita** | **Cities and towns** |
| [![Regional differences in GDP per capita](docs/screenshots/regional-gdp.jpg)](docs/screenshots/regional-gdp.jpg) | [![City populations across western and central Europe](docs/screenshots/cities.jpg)](docs/screenshots/cities.jpg) |

### Follow a number back to its source

Select **Sweden** and hover over the blue flask in the top bar. The **3.64%** tells you how much of Sweden’s GDP went to research and development in 2023. Click the flask to see how other countries compare.

| What does that icon mean? | What else can I map? |
| --- | --- |
| [![Sweden’s R&D tooltip with the definition, year and value](docs/screenshots/sweden-research.jpg)](docs/screenshots/sweden-research.jpg) | [![The lenses menu with indicators grouped by subject](docs/screenshots/lenses.jpg)](docs/screenshots/lenses.jpg) |

### Where does it flip?

Would you pay more for groceries in Malta or in the Netherlands?

In 2024, Malta had lower prices overall. For food and non-alcoholic drinks, the order reversed. With the EU average set to 100, Malta scored **112.2** and the Netherlands **98.1**. Open the report using the building icon and click **Where does it flip?** to try more pairs. [Eurostat price levels](https://ec.europa.eu/eurostat/databrowser/view/prc_ppp_ind_1/default/table?lang=en)

![Malta and the Netherlands with overall and food price indices side by side](docs/screenshots/food-prices.jpg)

Click **Where does it flip?** again to leave the examples. Then try a different pair, move the year slider or export the numbers as CSV.

| What would a €100 basket cost in Portugal and Denmark? | How did election turnout differ in Belgium and Finland? |
| --- | --- |
| [![Consumer prices with a basket calculator for Portugal and Denmark](docs/screenshots/portugal-denmark.jpg)](docs/screenshots/portugal-denmark.jpg) | [![European Parliament election turnout in Belgium and Finland](docs/screenshots/belgium-finland.jpg)](docs/screenshots/belgium-finland.jpg) |

### On a phone

Pinch to zoom or use the plus and minus buttons. Tap a city to bring up its details while keeping the map in view.

<p align="center">
  <img src="docs/screenshots/phone-terrain.jpg" width="31%" alt="Europe in portrait view">
  <img src="docs/screenshots/phone-density.jpg" width="31%" alt="District population density on a phone">
  <img src="docs/screenshots/phone-tallinn.jpg" width="31%" alt="Tallinn, Estonia, with its city card open on a phone">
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

[Andrej Karpathy’s USA Civ](https://karpathy.ai/usaciv/) inspired the idea and visual style of EUROPA. For another take on Europe, see [Mathieu Astruc’s Europe-Civilization](https://github.com/lmveprog/Europe-Civilization).

Built with Codex. Data from Eurostat, the World Bank, the European Parliament, national statistical offices, GeoNames, Natural Earth and HDX. © EuroGeographics for the administrative boundaries. [Full credits, sources and reuse terms](docs/SOURCES.md)
