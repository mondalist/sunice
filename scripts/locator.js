// SUN ICE — Store Locator
// Loads the live store feed (window.SUN_ICE_STORE_DATA, set up in find.html;
// republished Mon/Wed/Fri) and renders
// them on a Leaflet + CARTO Positron map with marker clustering.
//
// Behavior:
//   • Default view = whole continental US.
//   • When stops overlap visually, they cluster into a yellow circle showing
//     the total. Zoom in and the cluster breaks apart into individual
//     black pins.
//   • Rail list shows the 12 nearest to the searched location, or a state
//     summary when in the national/unsearched view.

(function () {
  'use strict';

  // Silence the benign Leaflet/ResizeObserver console warning.
  window.addEventListener('error', (e) => {
    if (e.message && e.message.includes('ResizeObserver loop')) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  });

  // ---------- STATE ----------
  const state = {
    retailers: [],
    center: null,
    userLocation: null,
    activeStoreId: null,
    filteredStores: [],
    nationalView: true,
  };

  // Centroid lookups for ZIP / city / state search
  const CENTROIDS = window.SUN_ICE_CENTROIDS || {};
  const CITIES    = window.SUN_ICE_CITIES    || {};
  const STATES    = window.SUN_ICE_STATES    || {};

  // ---------- DOM ----------
  const $list = document.getElementById('resultList');
  const $count = document.getElementById('resultCount');
  const $near = document.getElementById('nearLabel');
  const $resultLabel = document.getElementById('resultLabel');
  const $nearWrap = document.getElementById('nearWrap');
  const $input = document.getElementById('searchInput');
  const $form = document.getElementById('searchForm');
  const $geoBtn = document.getElementById('geoBtn');
  const $mapStage = document.getElementById('mapStage');

  // ---------- LEAFLET MAP ----------
  // Continental US bounds — initial load & "national" view.
  const US_BOUNDS = L.latLngBounds([24.396308, -125.0], [49.384358, -66.93457]);

  let map, clusterGroup;

  function initMap() {
    map = L.map($mapStage, {
      zoomControl: false,
      scrollWheelZoom: true,
      minZoom: 3,
    });
    map.fitBounds(US_BOUNDS, { padding: [20, 20] });
    L.control.zoom({ position: 'topright' }).addTo(map);

    // CARTO Positron needs a (free) API key since Sept 2026 — set in find.html.
    // Without one, fall back to Esri's keyless light-gray canvas (max zoom 16).
    const cartoKey = window.SUN_ICE_CARTO_KEY;
    if (cartoKey) {
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/light_all/{z}/{x}/{y}{r}.png?key=' + encodeURIComponent(cartoKey), {
        subdomains: 'abcd',
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      }).addTo(map);
    } else {
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 16,
        attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ',
      }).addTo(map);
      map.setMaxZoom(16);
    }

    clusterGroup = L.markerClusterGroup({
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,
      maxClusterRadius: 55,
      disableClusteringAtZoom: 12,
      chunkedLoading: true,
      // markercluster removes markers outside the current view as a perf
      // optimization, but at high zoom levels this can leave individual pins
      // missing until the next pan event re-triggers the cull. Keeping them
      // attached fixes the "pins disappear when zoomed in" bug.
      removeOutsideVisibleBounds: false,
    });
    map.addLayer(clusterGroup);

    // Refresh the rail list whenever the visible map region changes, so the
    // list always reflects what the user can see. Debounced to avoid thrash
    // during drag-pans. Also nudge the cluster layer on zoomend — a known
    // markercluster quirk leaves pins un-rendered after a heavy zoom-in
    // until the next move event; refreshClusters forces an immediate redraw.
    let railTimer = null;
    map.on('moveend zoomend', () => {
      clearTimeout(railTimer);
      railTimer = setTimeout(() => {
        applyFilters();
        renderList();
      }, 120);
    });
    map.on('zoomend', () => {
      if (clusterGroup && clusterGroup.refreshClusters) {
        try { clusterGroup.refreshClusters(); } catch (_) {}
      }
    });
  }

  // Pin = small black dot. Picked-up stores get a yellow accent.
  function makePinIcon(active) {
    return L.divIcon({
      className: '',
      iconSize: [14, 14],
      iconAnchor: [7, 7],
      html: `<div class="leaflet-pin--dot ${active ? 'is-active' : ''}"></div>`,
    });
  }

  const markersById = new Map();
  let originMarker = null;
  let userMarker = null;

  // ---------- HELPERS ----------
  function haversineMiles(a, b) {
    const R = 3958.8, toRad = (d) => d * Math.PI / 180;
    const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
    const lat1 = toRad(a.lat), lat2 = toRad(b.lat);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function fmtMiles(m) {
    if (m < 0.1) return '<0.1';
    if (m < 10) return m.toFixed(1);
    return Math.round(m).toString();
  }
  function storeId(s) { return `${s.n}|${s.c}|${s.s}`.toLowerCase().replace(/\s+/g,'-'); }

  // Directions destination — use the full street address when we have one so
  // the deep-link lands on the actual storefront, not just the city.
  function dirDest(s) {
    const bits = s.a ? [s.n, s.a, `${s.c}, ${s.s} ${s.z || ''}`.trim()] : [s.n, s.c, s.s];
    return bits.join(', ');
  }

  function parseQuery(raw) {
    const q = (raw || '').trim().toLowerCase();
    if (!q) return null;
    if (STATES[q]) return STATES[q];
    if (CITIES[q]) return CITIES[q];
    const zipMatch = q.match(/^\d{5}/);
    if (zipMatch) {
      const prefix = zipMatch[0].slice(0, 3);
      if (CENTROIDS[prefix]) return { ...CENTROIDS[prefix], label: CENTROIDS[prefix].label || zipMatch[0] };
    }
    return null;  // not found locally — caller will try the geocoder
  }

  // ---------- GEOCODER (Photon / Komoot) ----------
  // Free, CORS-enabled, no API key required, no aggressive rate limiting.
  // Results are cached in sessionStorage so a user typing the same city
  // twice in one session does zero extra network.
  async function geocodeRemote(raw) {
    const q = (raw || '').trim();
    if (!q) return null;

    const cacheKey = 'geo:' + q.toLowerCase();
    try {
      const hit = sessionStorage.getItem(cacheKey);
      if (hit) return JSON.parse(hit);
    } catch (_) {}

    const url = 'https://photon.komoot.io/api/?'
      + new URLSearchParams({ q, limit: '5', lang: 'en' }).toString();

    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 6000);
      const res = await fetch(url, { signal: ctrl.signal });
      clearTimeout(t);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const features = data && data.features ? data.features : [];

      // Prefer US results — Photon doesn't have a country filter, so we bias here.
      const pick = features.find((f) => f.properties && f.properties.countrycode === 'US')
                || features[0];
      if (!pick || !pick.geometry || !pick.geometry.coordinates) return null;

      const [lng, lat] = pick.geometry.coordinates;
      const p = pick.properties || {};
      const labelBits = [p.name, p.city, p.state].filter(Boolean);
      const parsed = {
        lat,
        lng,
        label: labelBits.length ? labelBits.slice(0, 2).join(', ') : q,
      };
      try { sessionStorage.setItem(cacheKey, JSON.stringify(parsed)); } catch (_) {}
      return parsed;
    } catch (err) {
      console.warn('Geocoder failed for', q, err);
      return null;
    }
  }

  // ---------- FILTER + SORT ----------
  // The rail always reflects what's on the map. When the user pans/zooms
  // we re-filter to the current viewport. When they search/geolocate we
  // additionally sort by distance from origin.
  function applyFilters() {
    // Distances are only meaningful from an *explicit* origin (user search or
    // geolocation). Before that, the rail shows what's in view, grouped by
    // state — measuring from the map center produced numbers that looked wrong.
    const origin = state.userLocation || (state.nationalView ? null : state.center);

    // Filter to current map bounds (if the map exists yet). On the very
    // first render before the map is mounted, just use all retailers.
    let f = state.retailers.slice();
    if (map) {
      const b = map.getBounds();
      f = f.filter((s) => b.contains([s.lat, s.lng]));
    }

    if (origin) {
      f = f.map((s) => ({
        ...s,
        distance: haversineMiles(origin, { lat: s.lat, lng: s.lng }),
      })).sort((a, b) => a.distance - b.distance);
    } else {
      // No origin — group by state, then alphabetical by store name.
      f.sort((a, b) => (a.s + a.n).localeCompare(b.s + b.n));
    }

    state.implicitOrigin = null;

    state.filteredStores = f;

    // Flag "nothing within 100mi" *only* when there's an origin and the
    // viewport happens to contain no close matches — used to show the
    // "request a store in your area" banner.
    if (origin && !state.nationalView) {
      const near = state.retailers
        .map((s) => haversineMiles(origin, { lat: s.lat, lng: s.lng }))
        .filter((d) => d <= 100);
      state.nearestOnly = near.length === 0;
    } else {
      state.nearestOnly = false;
    }
  }

  // ---------- RENDER LIST ----------
  function renderList() {
    const stores = state.filteredStores;
    // Distances and "closest first" only once the user has searched or geolocated.
    const origin = state.userLocation || (state.nationalView ? null : state.center);

    $count.textContent = stores.length;
    if (state.nationalView) {
      // Whole-USA view: "236 locations" — no origin, no "nearby" wording.
      if ($resultLabel) $resultLabel.textContent = stores.length === 1 ? 'location' : 'locations';
      if ($nearWrap) $nearWrap.hidden = true;
    } else {
      if ($resultLabel) $resultLabel.textContent = 'nearby';
      if ($nearWrap) $nearWrap.hidden = false;
      $near.textContent = state.userLocation
        ? 'Your location'
        : ((state.center && state.center.label) || '—');
    }

    if (stores.length === 0) {
      $list.innerHTML = `
        <div class="empty-state">
          <h3>None in view.</h3>
          <p>Pan or zoom the map, or search a new ZIP / city.</p>
        </div>`;
      return;
    }

    // "Nothing within 100mi" — show the banner above the list when relevant.
    const farBanner = state.nearestOnly ? `
      <div class="rail__hint">
        <h3 class="rail__hint-title">Not in your area yet</h3>
        <p>SUN ICE doesn't ship here yet — closest retailer is shown below. Ask your local store to carry us.</p>
        <a class="store__cta" style="margin-top:10px;" href="contact.html?reason=store-request">Request a Store →</a>
      </div>` : '';

    // Header row above the list — useful context at all zooms.
    const headerHTML = `
      <div class="rail__header">
        <span class="rail__header-eyebrow">${origin ? 'Closest first' : 'Browse stores'}</span>
        <span class="rail__header-count">${stores.length} ${stores.length === 1 ? 'store' : 'stores'}</span>
      </div>`;

    // Render stores. When there's no origin, drop a state divider between
    // groups so the eye can scan PA → CO → KY clearly.
    let lastState = null;
    const rows = stores.map((s) => {
      const id = storeId(s);
      const dist = (origin && s.distance != null) ? `${fmtMiles(s.distance)} mi` : '';
      const dirUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dirDest(s))}`;

      let divider = '';
      if (!origin && s.s !== lastState) {
        divider = `<div class="state-divider">${stateName(s.s)}</div>`;
        lastState = s.s;
      }

      return divider + `
        <article class="store ${id === state.activeStoreId ? 'is-active' : ''}" data-id="${id}" tabindex="0">
          <div class="store__head">
            <h3 class="store__name">${s.n}</h3>
            ${dist ? `<span class="store__dist">${dist}</span>` : ''}
          </div>
          <p class="store__addr">${s.a ? `${s.a} · ` : ''}${s.c}, ${s.s}${s.d ? ` · via ${s.d}` : ''}</p>
          <a class="store__cta" href="${dirUrl}" target="_blank" rel="noopener" onclick="event.stopPropagation();">
            Directions
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
          </a>
        </article>`;
    }).join('');

    $list.innerHTML = farBanner + headerHTML + rows;
  }

  function stateName(abbr) {
    const m = { PA: 'Pennsylvania', CO: 'Colorado', KY: 'Kentucky', NY: 'New York', NJ: 'New Jersey', FL: 'Florida', TX: 'Texas', CA: 'California', GA: 'Georgia', IL: 'Illinois' };
    return m[abbr] || abbr;
  }

  // ---------- RENDER MAP ----------
  function renderMap(fit = true) {
    // Clear old markers
    clusterGroup.clearLayers();
    markersById.clear();
    if (originMarker) { map.removeLayer(originMarker); originMarker = null; }
    if (userMarker) { map.removeLayer(userMarker); userMarker = null; }

    // Always plot ALL retailers on the map (clustering handles density);
    // only the rail list is filtered to the nearest set.
    const allMarkers = [];
    state.retailers.forEach((s) => {
      const id = storeId(s);
      const isActive = id === state.activeStoreId;
      const marker = L.marker([s.lat, s.lng], { icon: makePinIcon(isActive) });
      const dirUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dirDest(s))}`;
      marker.bindPopup(`
        <div class="lpop">
          <div class="lpop__name">${s.n}</div>
          <div class="lpop__addr">${s.a ? `${s.a}<br>` : ''}${s.c}, ${s.s}</div>
          ${s.d ? `<div class="lpop__row">via ${s.d}</div>` : ''}
          <a class="lpop__btn" href="${dirUrl}" target="_blank" rel="noopener">Directions →</a>
        </div>`, { offset: [0, -8], closeButton: true });
      marker.on('click', () => setActive(id, { fromMap: true }));
      markersById.set(id, marker);
      allMarkers.push(marker);
    });
    clusterGroup.addLayers(allMarkers);

    if (state.center && !state.userLocation && !state.nationalView) {
      originMarker = L.circleMarker([state.center.lat, state.center.lng], {
        radius: 5, color: '#0A0A0A', weight: 2, fillColor: '#F7F4EC', fillOpacity: 1,
      }).addTo(map);
    }
    if (state.userLocation) {
      userMarker = L.circleMarker([state.userLocation.lat, state.userLocation.lng], {
        radius: 7, color: '#0A0A0A', weight: 0, fillColor: '#0A0A0A', fillOpacity: 1,
      }).addTo(map);
    }

    if (fit && state.nationalView) {
      map.fitBounds(US_BOUNDS, { padding: [20, 20] });
    } else if (fit && state.filteredStores.length) {
      const points = state.filteredStores.map((s) => [s.lat, s.lng]);
      const origin = state.userLocation || state.center;
      if (origin) points.push([origin.lat, origin.lng]);
      map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 13 });
    }
  }

  // ---------- SELECTION ----------
  function setActive(id, opts = {}) {
    state.activeStoreId = id;
    $list.querySelectorAll('.store').forEach((el) => {
      el.classList.toggle('is-active', el.dataset.id === id);
    });
    markersById.forEach((m, mid) => m.setIcon(makePinIcon(mid === id)));
    const marker = markersById.get(id);
    if (marker) {
      if (!opts.fromMap) {
        // zoomToShowLayer un-clusters if needed, then opens popup
        clusterGroup.zoomToShowLayer(marker, () => {
          marker.openPopup();
        });
      } else {
        marker.openPopup();
      }
    }
  }

  // ---------- SEARCH / GEO ----------
  async function handleSearch(rawQuery) {
    const q = (rawQuery || '').trim();
    if (!q) return;

    // 1) Try the in-memory dictionaries first (instant, no network).
    let parsed = parseQuery(q);

    // 2) Fall back to the OSM geocoder for anything else (any US city or ZIP).
    if (!parsed) {
      $near.textContent = 'Searching…';
      parsed = await geocodeRemote(q);
    }

    if (!parsed) {
      // Truly nothing — keep the current view but flag it.
      $near.textContent = `No match for "${q}"`;
      return;
    }

    state.userLocation = null;
    state.center = parsed;
    state.activeStoreId = null;
    state.nationalView = false;
    applyFilters();
    renderList();
    renderMap(true);
  }

  function handleGeolocate() {
    if (!navigator.geolocation) {
      alert("Your browser doesn't support geolocation. Try searching by ZIP instead.");
      return;
    }
    $geoBtn.classList.add('is-locating');
    $geoBtn.disabled = true;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        state.userLocation = { lat: latitude, lng: longitude };
        state.center = { lat: latitude, lng: longitude, label: 'Your location' };
        $input.value = '';
        state.activeStoreId = null;
        state.nationalView = false;
        applyFilters();
        renderList();
        renderMap(true);
        $geoBtn.classList.remove('is-locating');
        $geoBtn.disabled = false;
      },
      (err) => {
        $geoBtn.classList.remove('is-locating');
        $geoBtn.disabled = false;
        let msg = "We couldn't get your location.";
        if (err.code === 1) msg = "Location access is blocked. You can type a ZIP code or city in the search bar instead.";
        if (err.code === 2) msg = "Your location isn't available right now. Try a ZIP code or city in the search bar.";
        if (err.code === 3) msg = "The location request timed out. Try a ZIP code or city in the search bar.";
        alert(msg);
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  }

  // ---------- WIRE UP ----------
  $form.addEventListener('submit', (e) => { e.preventDefault(); handleSearch($input.value); });
  $geoBtn.addEventListener('click', handleGeolocate);

  $list.addEventListener('click', (e) => {
    const stateRow = e.target.closest('.state-row');
    if (stateRow) {
      const st = stateRow.dataset.state;
      $input.value = stateName(st);
      handleSearch(stateName(st));
      return;
    }
    const el = e.target.closest('.store');
    if (!el) return;
    setActive(el.dataset.id, { fromList: true });
  });
  $list.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const el = e.target.closest('.store');
    if (!el) return;
    setActive(el.dataset.id, { fromList: true });
  });

  // ---------- LOAD + INIT ----------
  async function init() {
    // Defer past first paint so layout settles before Leaflet measures.
    // Avoid requestAnimationFrame here — it gets throttled in inactive iframes
    // and can leave the map permanently uninitialized.
    if (document.readyState !== 'complete') {
      await new Promise((r) => window.addEventListener('load', r, { once: true }));
    }
    await new Promise((r) => setTimeout(r, 50));
    initMap();

    try {
      let data;
      if (window.SUN_ICE_STORE_DATA) {
        data = await window.SUN_ICE_STORE_DATA;
      } else {
        const res = await fetch('scripts/retailers.json', { cache: 'no-cache' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        data = await res.json();
      }
      state.retailers = data.retailers || [];
    } catch (err) {
      console.error('Could not load store data', err);
      $list.innerHTML = `<div class="empty-state"><h3>Map data unavailable</h3><p>Refresh in a moment.</p></div>`;
      return;
    }

    const params = new URLSearchParams(location.search);
    const initialQ = params.get('q');
    const initialGeo = params.get('geo');

    if (initialGeo === '1') {
      applyFilters(); renderList(); renderMap(true);
      setTimeout(handleGeolocate, 100);
    } else if (initialQ) {
      $input.value = initialQ;
      handleSearch(initialQ);
    } else {
      // Default: whole US, all retailers clustered.
      state.nationalView = true;
      state.center = { lat: 39.8283, lng: -98.5795, label: 'United States' };
      applyFilters();
      renderList();
      renderMap(true);
    }
  }
  init().catch((e) => {
    console.error('Locator init failed:', e);
    $list.innerHTML = `<div class="empty-state"><h3>Map failed to load</h3><p>${(e && e.message) || ''}</p></div>`;
  });
})();
