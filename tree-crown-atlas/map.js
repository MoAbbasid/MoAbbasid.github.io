// TreeCrownAtlas map: one or more forest sites. Each site has an aerial basemap (raster PMTiles on Hugging Face),
// crowns (vector PMTiles) and per-hectare values (GeoJSON) in data/<site>/. data/sites_v1.json lists the sites
// (make_sites_v1.py). Country outlines (Natural Earth) show between the sites. To add a site: make its data folder,
// run make_sites_v1.py. No code change.
import * as maplibregl from "./vendor/maplibre-gl.mjs";

const params = new URLSearchParams(location.search);
const SITES_URL = params.get("sites") || "data/sites_v1.json";
const OUTLINE_URL = params.get("outline") || "data/outline_v1.geojson";
const OVERVIEW_ZOOM = 8;            // below this zoom the panel shows all sites, not one
const REDUCED_MOTION = matchMedia("(prefers-reduced-motion: reduce)").matches;
const COUNT = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

const $ = (id) => document.getElementById(id);
const status = $("status");
function showStatus(text) { status.textContent = status.hidden ? text : `${status.textContent} ${text}`; status.hidden = false; }
function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const num = (v) => typeof v === "number" && Number.isFinite(v);
const getJSON = (url) => fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${url}: HTTP ${r.status}`))));
const fileOf = (site, name) => new URL(site.dir + name, location.href).href;   // site.dir is relative to this page

// ---------- styles ----------
const HEIGHT = ["get", "height_m"];
const heightColour = ["case", ["==", ["typeof", HEIGHT], "number"],
  ["interpolate", ["linear"], HEIGHT, 5, css("--h5"), 15, css("--h15"), 22, css("--h22"), 30, css("--h30"), 45, css("--h45")],
  css("--none")];
const HECT_RAMP = [css("--k1"), css("--k2"), css("--k3"), css("--k4")];
const HOVER = ["boolean", ["feature-state", "hover"], false];
const METRICS = {
  trees_per_ha: { label: "Trees per hectare", unit: "", digits: 0 },
  crown_cover_pct: { label: "Crown cover (%)", unit: "%", digits: 0 },
  height_p50: { label: "Median tree height (m)", unit: " m", digits: 1 },
  height_p90: { label: "Height of the tallest 10% (m)", unit: " m", digits: 1 },
};

// ---------- per-site data that does not need the map ----------
const statsOf = new Map(), creditsOf = new Map(), hectOf = new Map();
function siteStats(site) {
  if (!statsOf.has(site.code)) statsOf.set(site.code, getJSON(fileOf(site, "stats_v1.json")).catch(() => null));
  return statsOf.get(site.code);
}
function siteCredits(site) {
  if (!creditsOf.has(site.code)) creditsOf.set(site.code, getJSON(fileOf(site, "credits_v1.json")).catch(() => null));
  return creditsOf.get(site.code);
}

let SITES = [];
let current = null;                 // the site in view, or null for the overview
let shown = 0;                      // guards against a slow fetch that ends after the view changed
let updateLegend = () => {};        // set by the map; the panel calls it when the site in view changes

function setStat(i, label, value, unit) {
  const d = $("stats").children[i];
  d.querySelector("dt").textContent = label;
  const dd = d.querySelector("dd");
  dd.textContent = value;
  if (unit) dd.append(el("small", null, unit));
}
async function showSite(site) {
  const token = ++shown;
  current = site;
  for (const b of $("sites").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.code === (site ? site.code : "")));
  updateLegend();
  showCredits(site);
  if (!site) {
    $("subtitle").textContent = `Every tree in ${COUNT[SITES.length] || SITES.length} US forests`;
    const all = (await Promise.all(SITES.map(siteStats))).filter(Boolean);
    if (token !== shown) return;
    setStat(0, "Trees", all.length ? all.reduce((a, s) => a + (s.trees || 0), 0).toLocaleString("en-US") : "–");
    setStat(1, "Forests", String(SITES.length));
    setStat(2, "Area mapped", all.length ? String(all.reduce((a, s) => a + (s.area_km2 || 0), 0)) : "–", " km²");
    $("stats").hidden = false;
    $("test-note").hidden = !all.some((s) => s.offline_test);
    return;
  }
  $("subtitle").textContent = `Every tree in ${num(site.area_km2) ? site.area_km2 : "–"} km² of ${site.name}, ${site.state}`;
  const s = await siteStats(site);
  if (token !== shown || !s) return;
  setStat(0, "Trees", num(s.trees) ? s.trees.toLocaleString("en-US") : "–");
  setStat(1, "Median height", num(s.height_median_m) ? s.height_median_m.toFixed(1) : "–", " m");
  setStat(2, "Trees per hectare", num(s.trees_per_ha_median) ? String(Math.round(s.trees_per_ha_median)) : "–");
  $("stats").hidden = false;
  $("test-note").hidden = !s.offline_test;
}

// ---------- credits: NEON attribution, licence, changes made, product DOIs, per site ----------
async function showCredits(site) {
  const token = shown;
  const list = site ? [site] : SITES;
  const all = await Promise.all(list.map(siteCredits));
  if (token !== shown) return;
  const box = $("credits");
  box.replaceChildren();
  list.forEach((s, i) => {
    const c = all[i];
    box.append(el("h3", null, `${s.name}, ${s.state}`));
    if (!c) { box.append(el("p", null, "Images and canopy height: National Ecological Observatory Network (NEON).")); return; }
    box.append(el("p", null, c.attribution));
    const ul = el("ul");
    for (const p of c.products) {
      const li = el("li", null, `${p.name}, ${p.product_id}, ${p.release}, flown ${p.month}: `);
      const a = el("a", null, p.doi || "DOI not available");
      if (p.doi) a.href = p.doi.startsWith("http") ? p.doi : `https://doi.org/${p.doi}`;
      li.append(a); ul.append(li);
    }
    box.append(ul);
    const lic = el("p", null, "Licence: ");
    const la = el("a", null, c.licence_name); la.href = c.licence_url;
    lic.append(la, document.createTextNode(". " + c.changes));
    box.append(lic, el("p", null, c.no_endorsement));
  });
  box.append(el("p", null, "Country outlines: Natural Earth (public domain)."));
}

// ---------- panel controls that do not need the map ----------
const panel = $("panel");
$("collapse").addEventListener("click", (e) => {
  const collapsed = panel.classList.toggle("collapsed");
  e.currentTarget.setAttribute("aria-expanded", String(!collapsed));
});
new ResizeObserver(() => {
  document.documentElement.style.setProperty("--sheet-h", innerWidth <= 640 ? `${panel.offsetHeight}px` : "0px");
}).observe(panel);

function siteButtons(onPick) {
  const nav = $("sites");
  nav.replaceChildren();
  const add = (code, name, state, cls, site) => {
    const b = el("button", cls);
    b.type = "button"; b.dataset.code = code; b.setAttribute("aria-pressed", "false");
    b.append(el("span", "name", name), el("span", "state", state));
    b.addEventListener("click", () => onPick(site));
    nav.append(b);
  };
  for (const s of SITES) add(s.code, s.short, s.state, "site", s);
  if (SITES.length > 1) add("", "All forests", "USA map", "site all", null);
  nav.hidden = SITES.length < 2;
}

// ---------- start ----------
const webgl = (() => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } })();
getJSON(SITES_URL).then((j) => {
  SITES = j.sites;
  if (!SITES.length) throw new Error("no sites");
  if (!webgl) {
    // The map needs WebGL. Without it, say so (else the visitor sees only the background colour).
    siteButtons((s) => showSite(s));
    showSite(SITES[0]);
    showStatus("Your browser cannot show this map because WebGL is off. Turn on graphics (hardware) acceleration in the browser settings, or use another browser.");
    return;
  }
  startMap();
}).catch((e) => { console.error(e); showStatus("The list of forests did not load. Make sure that data/sites_v1.json is next to this page."); });

function startMap() {
  const protocol = new pmtiles.Protocol();
  maplibregl.addProtocol("pmtiles", protocol.tile);
  const sources = {
    outline: { type: "geojson", data: new URL(OUTLINE_URL, location.href).href, attribution: "Outlines: Natural Earth" },
    dots: { type: "geojson", data: { type: "FeatureCollection", features: SITES.map((s) => ({
      type: "Feature", properties: { code: s.code }, geometry: { type: "Point", coordinates: s.start.center } })) } },
  };
  const layers = [
    { id: "bg", type: "background", paint: { "background-color": "#28332c" } },
    { id: "land", type: "fill", source: "outline", paint: { "fill-color": ["case", ["get", "us"], "#3c4a3f", "#323e36"] } },
    { id: "borders", type: "line", source: "outline",
      paint: { "line-color": "#93a998", "line-opacity": ["interpolate", ["linear"], ["zoom"], 3, 0.6, 9, 0.15], "line-width": 0.8 } },
  ];
  const crownFills = [], hectFills = [], crownLayers = [], hectLayers = [];
  const lc = (s) => s.code.toLowerCase();
  for (const s of SITES) {
    s.crownsFile = new pmtiles.PMTiles(fileOf(s, "crowns_v1.pmtiles"));
    protocol.add(s.crownsFile);
    sources[`basemap-${lc(s)}`] = { type: "raster", url: "pmtiles://" + s.basemap, tileSize: 512,
      attribution: 'Images <a href="https://www.neonscience.org/">NEON</a> (CC BY 4.0)' };
    sources[`crowns-${lc(s)}`] = { type: "vector", url: "pmtiles://" + s.crownsFile.source.getKey(), promoteId: "tree_id",
      attribution: "Crowns: this project, from NEON data" };
    sources[`hect-${lc(s)}`] = { type: "geojson", data: { type: "FeatureCollection", features: [] }, generateId: true };
    layers.push({ id: `basemap-${lc(s)}`, type: "raster", source: `basemap-${lc(s)}` });
  }
  for (const s of SITES) {
    layers.push(
      { id: `hect-fill-${lc(s)}`, type: "fill", source: `hect-${lc(s)}`, layout: { visibility: "none" },
        paint: { "fill-color": css("--none"), "fill-opacity": ["case", HOVER, 0.85, 0.68] } },
      { id: `hect-line-${lc(s)}`, type: "line", source: `hect-${lc(s)}`, layout: { visibility: "none" },
        paint: { "line-color": "#ffffff", "line-opacity": ["case", HOVER, 0.95, 0.35], "line-width": ["case", HOVER, 2, 0.6] } });
    hectFills.push(`hect-fill-${lc(s)}`); hectLayers.push(`hect-fill-${lc(s)}`, `hect-line-${lc(s)}`);
  }
  for (const s of SITES) {
    layers.push(
      { id: `crown-fill-${lc(s)}`, type: "fill", source: `crowns-${lc(s)}`, "source-layer": "crowns",
        paint: { "fill-color": heightColour, "fill-opacity": ["case", HOVER, 0.6, 0.3] } },
      { id: `crown-line-${lc(s)}`, type: "line", source: `crowns-${lc(s)}`, "source-layer": "crowns",
        paint: { "line-color": ["case", HOVER, "#ffffff", heightColour],
                 "line-width": ["interpolate", ["linear"], ["zoom"], 14, 0.6, 19, 2.2] } });
    crownFills.push(`crown-fill-${lc(s)}`); crownLayers.push(`crown-fill-${lc(s)}`, `crown-line-${lc(s)}`);
  }
  layers.push({ id: "dots", type: "circle", source: "dots", maxzoom: 12,
    paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 3, 6, 11, 9], "circle-color": css("--h22"),
             "circle-stroke-color": "#ffffff", "circle-stroke-width": 2 } });

  const first = SITES[0];
  const startHash = location.hash.length > 1;
  const map = new maplibregl.Map({
    container: "map", bounds: first.bounds, fitBoundsOptions: { padding: 40 }, maxZoom: 21, hash: true,
    attributionControl: false, style: { version: 8, sources, layers },
  });
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: false }), "top-right");
  map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-right");
  const attribution = new maplibregl.AttributionControl({ compact: true });
  map.addControl(attribution, "bottom-right");
  map.once("load", () => { if (innerWidth <= 640) attribution._container?.classList.remove("maplibregl-compact-show"); });

  function fitPadding() {
    if (innerWidth <= 640) return { top: 30, left: 20, right: 20, bottom: Math.min(panel.offsetHeight + 20, innerHeight * 0.55) };
    return { top: 30, bottom: 30, right: 60, left: Math.min(panel.offsetWidth + 40, innerWidth * 0.45) };
  }

  // ---------- site labels (HTML markers, so no font server is needed) ----------
  for (const s of SITES) {
    const b = el("button", "site-label");
    b.type = "button";
    b.append(el("span", "name", s.short), el("span", "state", s.state));
    b.addEventListener("click", (e) => { e.stopPropagation(); flyToSite(s); });
    new maplibregl.Marker({ element: b, anchor: "left", offset: [12, 0] }).setLngLat(s.start.center).addTo(map);
  }
  const labelsOn = () => map.getContainer().classList.toggle("near", map.getZoom() >= 11);
  map.on("zoom", labelsOn); labelsOn();

  // ---------- moving between sites ----------
  let openPopup = null;
  function flyToSite(s) {
    if (openPopup) openPopup.remove();
    for (const b of $("sites").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.code === (s ? s.code : "")));
    if (!s) return showOverview();
    const o = { center: s.start.center, zoom: s.start.zoom };
    if (REDUCED_MOTION) return map.jumpTo(o);
    switchView(() => map.jumpTo(o));
  }
  // Switch forests at once: a short fade hides the jump (no flight over the empty overview map).
  function switchView(go) {
    const el = map.getContainer(); el.classList.add("switching");
    setTimeout(() => {
      go(); let done = false; const end = () => { if (!done) { done = true; el.classList.remove("switching"); } };
      map.once("idle", end); setTimeout(end, 1500);
    }, 180);
  }
  function overviewBounds() {
    const xs = SITES.flatMap((s) => [s.bounds[0][0], s.bounds[1][0]]), ys = SITES.flatMap((s) => [s.bounds[0][1], s.bounds[1][1]]);
    return [[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]];
  }
  function showOverview() {
    const p = fitPadding();
    const o = { padding: { top: p.top + 60, bottom: p.bottom + 60, left: p.left + 40, right: p.right + 140 }, maxZoom: 6 };
    if (REDUCED_MOTION) return map.fitBounds(overviewBounds(), { ...o, animate: false });
    switchView(() => map.fitBounds(overviewBounds(), { ...o, animate: false }));
  }
  siteButtons(flyToSite);
  map.on("click", "dots", (e) => { const s = SITES.find((x) => x.code === e.features[0].properties.code); if (s) flyToSite(s); });

  // The site in view: the nearest site to the view centre; none when zoomed far out.
  function siteInView() {
    if (map.getZoom() < OVERVIEW_ZOOM) return null;
    const c = map.getCenter();
    let best = null, bestD = Infinity;
    for (const s of SITES) {
      const dx = (s.start.center[0] - c.lng) * Math.cos((c.lat * Math.PI) / 180), dy = s.start.center[1] - c.lat;
      if (dx * dx + dy * dy < bestD) { best = s; bestD = dx * dx + dy * dy; }
    }
    return best;
  }
  map.on("moveend", () => { const s = siteInView(); if (s !== current) showSite(s); });

  if (params.has("debug")) { window.harvMap = map; window.atlas = { sites: SITES, flyToSite, showOverview }; }

  // One short fly-in on first load (not when the URL already gives a view).
  first.crownsFile.getHeader().then((h) => {
    if (startHash) return;
    map.fitBounds([[h.minLon, h.minLat], [h.maxLon, h.maxLat]], { padding: fitPadding(), animate: false });
    const zoomIn = () => map.flyTo({ center: first.start.center, zoom: first.start.zoom, duration: REDUCED_MOTION ? 0 : 3000, essential: false });
    map.loaded() ? setTimeout(zoomIn, 700) : map.once("idle", () => setTimeout(zoomIn, 700));
  }).catch(() => showStatus(`The crown outlines of ${first.name} did not load.`));

  const basemapErrors = new Set();
  map.on("error", (e) => {
    const s = SITES.find((x) => e.sourceId === `basemap-${lc(x)}`);
    if (s && !basemapErrors.has(s.code)) {
      basemapErrors.add(s.code);
      showStatus(`The aerial images of ${s.name} did not load from Hugging Face. The crowns show on a plain background.`);
    }
  });

  // ---------- hover ----------
  const hovered = { crown: null, hect: null };
  const fsKey = (h) => (h.sourceLayer ? { source: h.source, sourceLayer: h.sourceLayer, id: h.id } : { source: h.source, id: h.id });
  function setHover(kind, f) {
    if (hovered[kind]) map.setFeatureState(fsKey(hovered[kind]), { hover: false });
    hovered[kind] = f && f.id !== undefined ? { source: f.source, sourceLayer: f.sourceLayer, id: f.id } : null;
    if (hovered[kind]) map.setFeatureState(fsKey(hovered[kind]), { hover: true });
  }
  const isCrown = (f) => f.layer.id.startsWith("crown-fill-");
  function pick(point) {
    const ids = [...crownFills, ...hectFills].filter((l) => map.getLayoutProperty(l, "visibility") !== "none");
    return ids.length ? map.queryRenderedFeatures(point, { layers: ids })[0] : undefined;
  }
  map.on("mousemove", (e) => {
    const f = pick(e.point);
    const dot = map.getZoom() < 12 && map.queryRenderedFeatures(e.point, { layers: ["dots"] }).length > 0;
    map.getCanvas().style.cursor = f || dot ? "pointer" : "";
    setHover("crown", f && isCrown(f) ? f : null);
    setHover("hect", f && !isCrown(f) ? f : null);
  });
  map.on("mouseout", () => { setHover("crown", null); setHover("hect", null); });

  // ---------- popups ----------
  const fmt = (v, unit, digits = 1) => (num(v) ? `${v.toFixed(digits)}${unit}` : "–");
  const SOURCE_NAMES = { hand_polygon: "Field team (test outline)", model: "Model" };
  function popup(title, bigValue, bigUnit, rows) {
    const root = el("div", "pop");
    root.append(el("h2", null, title));
    const big = el("p", "big", bigValue);
    big.append(el("small", null, bigUnit));
    root.append(big);
    const dl = el("dl");
    for (const [k, v] of rows) dl.append(el("dt", null, k), el("dd", null, v));
    root.append(dl);
    return root;
  }
  function treePopup(p) {
    const rows = [["Crown area", fmt(p.area_m2, " m²")], ["Crown width", fmt(p.diameter_m, " m")]];
    if (num(p.score)) rows.push(["Model confidence", `${Math.round(p.score * 100)}%`]);
    if (p.source !== "model") rows.push(["Outline", SOURCE_NAMES[p.source] || String(p.source)]);
    rows.push(["Image year", String(p.year)]);
    return num(p.height_m) ? popup(`Tree ${p.tree_id}`, p.height_m.toFixed(1), " m tall", rows)
                           : popup(`Tree ${p.tree_id}`, "–", " no height", rows);
  }
  const HECT_ROWS = {   // key: [row label, unit, digits, caption after the large value]
    trees_per_ha: ["Trees per hectare", "", 0, " trees per hectare"],
    crown_cover_pct: ["Crown cover", "%", 0, "% crown cover"],
    height_p50: ["Median height", " m", 1, " m median height"],
    height_p90: ["10% of trees are taller than", " m", 1, " m. 10% of trees are taller."],
  };
  function hectarePopup(p) {
    const key = $("metric").value;
    const rows = Object.entries(HECT_ROWS).filter(([k]) => k !== key)
      .map(([k, [label, unit, digits]]) => [label, fmt(p[k], unit, digits)]);
    rows.push(["Trees in the square", num(p.trees) ? String(p.trees) : "–"], ["Mean crown area", fmt(p.mean_crown_m2, " m²")]);
    if (num(p.area_ha) && p.area_ha < 0.99) rows.push(["Part of the square in the map", `${Math.round(p.area_ha * 100)}%`]);
    const [, , digits, caption] = HECT_ROWS[key];
    return popup("This hectare", fmt(p[key], "", digits), num(p[key]) ? caption : " no value", rows);
  }
  map.on("click", (e) => {
    const f = pick(e.point);
    if (openPopup) openPopup.remove();
    if (!f) return;
    openPopup = new maplibregl.Popup({ maxWidth: "260px", focusAfterOpen: false })
      .setLngLat(e.lngLat).setDOMContent(isCrown(f) ? treePopup(f.properties) : hectarePopup(f.properties)).addTo(map);
  });

  // ---------- per-hectare layer: colour stops per site, legend for the site in view ----------
  function breaks(values) {
    // Four colour stops at the 5th, 35th, 65th and 95th percentile, so outliers do not wash out the map.
    const v = values.filter(num).sort((a, b) => a - b);
    if (!v.length) return null;
    const q = (p) => v[Math.min(v.length - 1, Math.max(0, Math.round(p * (v.length - 1))))];
    const s = [q(0.05), q(0.35), q(0.65), q(0.95)];
    for (let i = 1; i < s.length; i++) if (s[i] <= s[i - 1]) s[i] = s[i - 1] + 1e-6;
    return s;
  }
  const stopsOf = new Map();
  function setMetric(key) {
    for (const s of SITES) {
      const g = hectOf.get(s.code);
      if (!g) continue;
      const b = breaks(g.features.map((f) => f.properties[key]));
      stopsOf.set(s.code, b);
      const value = ["get", key];
      map.setPaintProperty(`hect-fill-${lc(s)}`, "fill-color", b ? ["case", ["==", ["typeof", value], "number"],
        ["interpolate", ["linear"], value, b[0], HECT_RAMP[0], b[1], HECT_RAMP[1], b[2], HECT_RAMP[2], b[3], HECT_RAMP[3]],
        css("--none")] : css("--none"));
    }
    updateLegend();
  }
  updateLegend = () => {
    const m = METRICS[$("metric").value];
    $("legend-hectares-title").textContent = current ? `${m.label}, ${current.short}` : m.label;
    $("hectare-note").textContent = current ? "Each square is 100 m × 100 m (1 hectare)."
      : "Each forest has its own colour scale. Go to a forest to see its values.";
    const ticks = $("hectare-ticks");
    ticks.replaceChildren();
    const s = current && stopsOf.get(current.code);
    if (!s) return;
    // Show each tick value one time only (stops can be very near on a uniform block).
    const labels = s.map((x) => x.toFixed(m.digits)).filter((t, i, a) => i === 0 || t !== a[i - 1]);
    labels.forEach((t, i) => ticks.append(el("span", null, t + (i === labels.length - 1 ? m.unit : ""))));
  };
  for (const s of SITES) {
    getJSON(fileOf(s, "hectares_v1.geojson")).then((g) => {
      hectOf.set(s.code, g);
      const apply = () => { map.getSource(`hect-${lc(s)}`).setData(g); setMetric($("metric").value); };
      map.loaded() ? apply() : map.once("load", apply);
    }).catch(() => {});
  }

  function showHectares(on) {
    for (const id of hectLayers) map.setLayoutProperty(id, "visibility", on ? "visible" : "none");
    $("metric").disabled = !on;
    $("legend-hectares").hidden = !on;
    if (!on) setHover("hect", null);
  }
  function showCrowns(on) {
    for (const id of crownLayers) map.setLayoutProperty(id, "visibility", on ? "visible" : "none");
    $("legend-crowns").hidden = !on;
    if (!on) setHover("crown", null);
  }
  $("toggle-crowns").addEventListener("change", (e) => showCrowns(e.target.checked));
  $("toggle-hectares").addEventListener("change", (e) => showHectares(e.target.checked));
  $("metric").addEventListener("change", (e) => { setMetric(e.target.value); if (openPopup) openPopup.remove(); });
  // Keep the controls and the map in step if the browser restores form state.
  map.once("load", () => { showCrowns($("toggle-crowns").checked); showHectares($("toggle-hectares").checked); });

  showSite(siteInView());
}
