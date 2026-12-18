/* QOC — research groups: a plain world map (Natural Earth country outlines drawn by Leaflet, no tiles)
   with clustered group markers, and filters shared with the server-rendered list. */
(function () {
  "use strict";

  const root = document.querySelector("[data-groups]");
  const dataEl = document.getElementById("groups-data");
  if (!root || !dataEl) return;

  const groups = JSON.parse(dataEl.textContent);
  const form = root.querySelector("[data-groups-form]");
  const clearBtn = root.querySelector("[data-groups-clear]");
  const status = root.querySelector("[data-groups-status]");
  const mapEl = document.querySelector("[data-groups-map]");
  const cards = new Map([...document.querySelectorAll("[data-group]")].map((el) => [el.dataset.group, el]));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fold = (s) => String(s || "")
    .replace(/[øØ]/g, "o").replace(/[łŁ]/g, "l").replace(/[đĐ]/g, "d")
    .replace(/ß/g, "ss").replace(/[æÆ]/g, "ae").replace(/[œŒ]/g, "oe").replace(/ı/g, "i")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  /* ------------------------------------------------------------ map */
  let map = null, cluster = null, land = null;
  const markers = new Map();
  const WORLD = [[-56, -168], [76, 190]];

  function landStyle() {
    const fill = css("--map-land") || css("--line-strong");
    return { color: css("--bg"), weight: 0.8, fillColor: fill, fillOpacity: 1 };
  }

  function initMap() {
    if (!window.L || !mapEl) return;
    map = L.map(mapEl, {
      zoomSnap: 0.25, minZoom: 1, maxZoom: 9, scrollWheelZoom: false, attributionControl: true,
      maxBounds: [[-75, -220], [85, 240]], maxBoundsViscosity: 0.8, worldCopyJump: false,
    });
    map.fitBounds(WORLD);
    map.attributionControl.setPrefix(false).addAttribution('Countries: <a href="https://www.naturalearthdata.com/">Natural Earth</a>');
    map.on("click", () => map.scrollWheelZoom.enable());
    mapEl.addEventListener("mouseleave", () => map.scrollWheelZoom.disable());
    window.addEventListener("resize", () => map.invalidateSize());

    // country outlines (TopoJSON from world-atlas, verified with its SRI hash)
    if (window.topojson && mapEl.dataset.world) {
      fetch(mapEl.dataset.world, { integrity: mapEl.dataset.worldIntegrity, mode: "cors" })
        .then((r) => r.json())
        .then((topo) => {
          const geo = topojson.feature(topo, topo.objects.countries);
          // drop Antarctica; rings that cross the antimeridian (Russia, Fiji) are shifted east so they draw as one shape
          geo.features = geo.features.filter((f) => f.id !== "010");
          const fixRing = (ring) => {
            const lons = ring.map((c) => c[0]);
            return Math.max(...lons) - Math.min(...lons) > 180 ? ring.map(([x, y]) => [x < 0 ? x + 360 : x, y]) : ring;
          };
          geo.features.forEach((f) => {
            const g = f.geometry;
            if (g.type === "Polygon") g.coordinates = g.coordinates.map(fixRing);
            else if (g.type === "MultiPolygon") g.coordinates = g.coordinates.map((p) => p.map(fixRing));
          });
          land = L.geoJSON(geo, { style: landStyle, interactive: false }).addTo(map);
          land.bringToBack();
        })
        .catch(() => mapEl.classList.add("no-outlines"));
    }

    const dot = L.divIcon({
      className: "group-dot",
      html: '<span class="group-dot-core" aria-hidden="true"></span>',
      iconSize: [24, 24], iconAnchor: [12, 12], popupAnchor: [0, -8],
    });
    cluster = L.markerClusterGroup
      ? L.markerClusterGroup({
          showCoverageOnHover: false, maxClusterRadius: 36, spiderfyDistanceMultiplier: 1.4,
          iconCreateFunction: (c) => {
            const n = c.getChildCount();
            const size = n < 5 ? 28 : n < 15 ? 34 : 40;
            return L.divIcon({ html: `<span>${n}</span>`, className: "group-cluster", iconSize: [size, size] });
          },
        })
      : L.layerGroup();
    groups.forEach((g) => {
      const m = L.marker([g.lat, g.lon], { icon: dot, title: g.name, alt: g.name, keyboard: true });
      m.bindTooltip(`${esc(g.name)} — ${esc(g.place)}`, { direction: "top", offset: [0, -8] });
      m.bindPopup(`<p class="map-pop-title"><a href="${esc(g.url)}">${esc(g.name)}</a></p>
        <p class="map-pop-meta">${esc(g.pis.join(", "))}<br>${esc(g.institution)}, ${esc(g.place)}</p>
        ${g.labels.length ? `<p class="map-pop-topics">${g.labels.map(esc).join(" · ")}</p>` : ""}`);
      markers.set(g.id, m);
    });
    map.addLayer(cluster);

    // follow the site's light/dark theme
    const restyle = () => land && land.setStyle(landStyle);
    document.addEventListener("qoc:theme", () => setTimeout(restyle, 0));
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", restyle);
  }

  /* ------------------------------------------------------------ filters */
  const params = new URLSearchParams(location.search);
  if (params.get("q")) form.elements.q.value = params.get("q");
  if ([...form.elements.topic.options].some((o) => o.value === params.get("topic"))) {
    form.elements.topic.value = params.get("topic");
  }
  if ([...form.elements.platform.options].some((o) => o.value === params.get("platform"))) {
    form.elements.platform.value = params.get("platform");
  }

  function apply(preserveHash) {
    const rawQ = form.elements.q.value.trim();
    const tokens = rawQ ? fold(rawQ).split(/\s+/).filter(Boolean) : [];
    const topic = form.elements.topic.value;
    const platform = form.elements.platform.value;
    const visible = groups.filter((g) => {
      if (topic && !g.topics.includes(topic)) return false;
      if (platform && !g.platforms.includes(platform)) return false;
      if (tokens.length) {
        const hay = fold([g.name, g.pis.join(" "), (g.aliases || []).join(" "), g.institution, g.place].join(" "));
        if (!tokens.every((t) => hay.includes(t))) return false;
      }
      return true;
    });
    const ids = new Set(visible.map((g) => g.id));
    cards.forEach((el, id) => { el.hidden = !ids.has(id); });
    if (cluster) {
      cluster.clearLayers();
      const visMarkers = visible.map((g) => markers.get(g.id)).filter(Boolean);
      if (cluster.addLayers) cluster.addLayers(visMarkers);
      else visMarkers.forEach((m) => cluster.addLayer(m));
    }
    status.textContent = `${visible.length} group${visible.length === 1 ? "" : "s"}` +
      (visible.length < groups.length ? ` of ${groups.length}.` : ".");
    if (clearBtn) clearBtn.hidden = !(rawQ || topic || platform);

    const sp = new URLSearchParams();
    if (rawQ) sp.set("q", rawQ);
    if (topic) sp.set("topic", topic);
    if (platform) sp.set("platform", platform);
    const hash = preserveHash ? (location.hash || "") : "";
    history.replaceState(null, "", (sp.toString() ? `?${sp}` : location.pathname) + hash);
  }

  function focusTarget() {
    if (!map) return;
    let target = "";
    try { target = decodeURIComponent(window.location.hash.slice(1)); } catch (_) { return; }
    if (!target || !markers.has(target)) return;
    const m = markers.get(target);
    // If active filters exclude this group, clear filters so zoomToShowLayer can safely locate it
    if (cluster && cluster.hasLayer && !cluster.hasLayer(m)) {
      form.elements.q.value = "";
      form.elements.topic.value = "";
      form.elements.platform.value = "";
      apply(true);
    }
    const open = () => {
      m.openPopup();
      if (mapEl) mapEl.scrollIntoView({ block: "start" });
    };
    if (cluster && cluster.zoomToShowLayer) cluster.zoomToShowLayer(m, open);
    else { map.setView(m.getLatLng(), 6); open(); }
  }

  form.addEventListener("input", () => apply(false));
  form.addEventListener("change", () => apply(false));
  form.addEventListener("submit", (e) => e.preventDefault());
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      form.elements.q.value = "";
      form.elements.topic.value = "";
      form.elements.platform.value = "";
      apply(false);
      form.elements.q.focus();
    });
  }

  initMap();
  apply(true);
  focusTarget();
  window.addEventListener("hashchange", focusTarget);
})();
