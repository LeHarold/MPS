/**
 * MPS Global Rivers Layer Add-on (ES Module, zero runtime dependencies)
 * Drop-in controller for displaying worldwide Top-10-per-country rivers with
 * 3-tier lazy loading, zoom LOD, country ranking filters, hover highlighting,
 * click detail card, tool-mode pointer guard, and safe print/PDF cloning.
 */

export const DEFAULT_RIVER_SETTINGS = Object.freeze({
  visible: true,
  opacity: 0.88,
  color: '',          // empty => theme-aware default (#4cc3f7 dark / #0e6ba8 bright)
  showNames: false,
  selectedCountry: '', // ISO2 code; empty => global zoom-LOD mode
  hiddenIds: [],
});

export function normalizeRiverSettings(raw = {}) {
  const input = raw && typeof raw === 'object' ? raw : {};
  const opacityNum = Number(input.opacity);
  const opacity = Number.isFinite(opacityNum)
    ? Math.max(0.1, Math.min(1, opacityNum))
    : DEFAULT_RIVER_SETTINGS.opacity;
  const color = typeof input.color === 'string' && /^#[\da-f]{6}$/i.test(input.color.trim())
    ? input.color.trim()
    : '';
  const selectedCountry = typeof input.selectedCountry === 'string'
    ? input.selectedCountry.trim().toUpperCase()
    : '';
  const hiddenIds = Array.isArray(input.hiddenIds)
    ? [...new Set(input.hiddenIds.filter(id => typeof id === 'string' && id))]
    : [];
  return {
    visible: input.visible !== false,
    opacity,
    color,
    showNames: Boolean(input.showNames),
    selectedCountry,
    hiddenIds,
  };
}

/**
 * Determine maximum river tier visible at a Leaflet zoom level.
 * tier 1: global major rivers (always visible at world view)
 * tier 2: national Top 5 / >= 400 km (visible from regional view)
 * tier 3: national Top 6-10 (visible from country view, or when country filtered)
 */
export function computeVisibleTier(zoom) {
  const z = Number(zoom);
  if (!Number.isFinite(z) || z <= 4) return 1;
  if (z <= 6) return 2;
  return 3;
}

/**
 * Check intersection between two [[minLat, minLng], [maxLat, maxLng]] bboxes.
 * Handles antimeridian-spanning viewports (e.g., minLng > maxLng).
 */
export function bboxIntersects(bboxA, bboxB) {
  if (!bboxA || !bboxB || bboxA.length < 2 || bboxB.length < 2) return true;
  const [[aMinLat, aMinLng], [aMaxLat, aMaxLng]] = bboxA;
  const [[bMinLat, bMinLng], [bMaxLat, bMaxLng]] = bboxB;
  if (aMaxLat < bMinLat || bMaxLat < aMinLat) return false;
  if (aMinLng <= aMaxLng && bMinLng <= bMaxLng) {
    return !(aMaxLng < bMinLng || bMaxLng < aMinLng);
  }
  // If a viewport wraps past +-180, split into two longitude intervals.
  const splitLng = (min, max) => (min <= max ? [[min, max]] : [[min, 180], [-180, max]]);
  for (const [x1, x2] of splitLng(aMinLng, aMaxLng)) {
    for (const [y1, y2] of splitLng(bMinLng, bMaxLng)) {
      if (!(x2 < y1 || y2 < x1)) return true;
    }
  }
  return false;
}

/**
 * Filter global river metadata list for the current map view and settings.
 */
export function filterRiversForView(rivers, opts = {}) {
  if (!Array.isArray(rivers) || !rivers.length) return [];
  const settings = normalizeRiverSettings(opts.settings ?? opts);
  if (!settings.visible) return [];
  const hiddenSet = new Set(settings.hiddenIds);
  const selectedCountry = (opts.selectedCountry ?? settings.selectedCountry ?? '').toUpperCase();
  const maxTier = computeVisibleTier(opts.zoom ?? 4);
  const bounds = opts.bounds ?? null;
  const query = typeof opts.query === 'string' ? opts.query.trim().toLowerCase() : '';

  return rivers.filter(river => {
    if (!river || hiddenSet.has(river.id)) return false;
    if (query) {
      const hay = `${river.name || ''} ${river.enName || ''} ${(river.countries || []).join(' ')}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    if (selectedCountry) {
      // Country filter overrides zoom tier so all Top 10 of that country show.
      return Array.isArray(river.countries) && river.countries.includes(selectedCountry);
    }
    const tier = Number(river.tier) || 3;
    if (tier > maxTier) return false;
    if (bounds && river.bbox && !bboxIntersects(river.bbox, bounds)) return false;
    return true;
  });
}

/**
 * Convert GeoJSON LineString or MultiLineString ([lng, lat]) to Leaflet LatLng arrays.
 */
export function toLeafletLatLngs(geometry) {
  if (!geometry || !Array.isArray(geometry.coordinates)) return [];
  const mapPoint = pt => [Number(pt[1]), Number(pt[0])];
  if (geometry.type === 'LineString') {
    return geometry.coordinates.length >= 2 ? [geometry.coordinates.map(mapPoint)] : [];
  }
  if (geometry.type === 'MultiLineString') {
    return geometry.coordinates
      .filter(line => Array.isArray(line) && line.length >= 2)
      .map(line => line.map(mapPoint));
  }
  return [];
}

/**
 * Compute theme-aware stroke styling for a river line.
 */
export function riverStyleFor(river, opts = {}) {
  const bright = Boolean(opts.bright);
  const selected = Boolean(opts.selected);
  const hovered = Boolean(opts.hovered);
  const opacity = Number.isFinite(Number(opts.opacity))
    ? Math.max(0.1, Math.min(1, Number(opts.opacity)))
    : DEFAULT_RIVER_SETTINGS.opacity;
  const country = typeof opts.selectedCountry === 'string' ? opts.selectedCountry.toUpperCase() : '';
  const ranks = river?.countryRanks && typeof river.countryRanks === 'object'
    ? Object.values(river.countryRanks).map(Number).filter(Number.isFinite)
    : [];
  const rank = country && river?.countryRanks?.[country]
    ? Number(river.countryRanks[country])
    : (ranks.length ? Math.min(...ranks) : 10);

  const customColor = typeof opts.color === 'string' && /^#[\da-f]{6}$/i.test(opts.color)
    ? opts.color
    : '';
  const baseColor = customColor || (bright ? '#0e6ba8' : '#4cc3f7');
  const activeColor = bright ? '#b65208' : '#ffd27c';
  const hoverColor = bright ? '#094f82' : '#9ee5ff';

  const baseWeight = rank <= 1 ? 3.2 : rank <= 3 ? 2.5 : rank <= 5 ? 2.0 : 1.5;
  if (selected) {
    return {
      color: activeColor,
      weight: baseWeight + 2.2,
      opacity: 1,
      lineCap: 'round',
      lineJoin: 'round',
    };
  }
  if (hovered) {
    return {
      color: hoverColor,
      weight: baseWeight + 1.4,
      opacity: Math.min(1, opacity + 0.12),
      lineCap: 'round',
      lineJoin: 'round',
    };
  }
  const rankAlpha = rank <= 3 ? 1 : rank <= 5 ? 0.88 : 0.72;
  return {
    color: baseColor,
    weight: baseWeight,
    opacity: Math.max(0.12, Math.min(1, opacity * rankAlpha)),
    lineCap: 'round',
    lineJoin: 'round',
  };
}

/**
 * Convert river metadata into MPS searchItems()-compatible records.
 */
export function buildRiverSearchItems(rivers, countriesByCode = {}) {
  if (!Array.isArray(rivers)) return [];
  return rivers.map(river => {
    const countryNames = (river.countries || []).map(code => countriesByCode[code]?.name || code);
    const countryEn = (river.countries || []).map(code => countriesByCode[code]?.enName || '').filter(Boolean);
    const points = river.bbox
      ? [
          [river.bbox[0][0], river.bbox[0][1], 0],
          [river.bbox[1][0], river.bbox[1][1], 0],
        ]
      : [];
    const lengthText = Number.isFinite(Number(river.lengthKm))
      ? `${Number(river.lengthKm).toLocaleString('zh-Hant')} km`
      : '';
    const detailParts = [
      river.enName && river.enName !== river.name ? river.enName : '',
      lengthText,
      countryNames.length > 1 ? `跨國（${countryNames.length} 國）：${countryNames.slice(0, 4).join('、')}` : countryNames.join(''),
      countryEn.join(' '),
    ].filter(Boolean);
    return {
      key: `river:${river.id}`,
      kind: '河川',
      riverId: river.id,
      name: river.name || river.enName || river.id,
      detail: detailParts.join(' · '),
      points,
      geometries: [],
    };
  });
}

/**
 * Format summary + lazy-loaded detail into a clean view model for the detail card.
 */
export function formatRiverDetail(summary, detail = null, countriesByCode = {}) {
  const s = summary || {};
  const d = detail || {};
  const countries = (s.countries || []).map(code => ({
    code,
    name: countriesByCode[code]?.name || code,
    rank: s.countryRanks?.[code] ?? null,
  }));
  const formatNum = (val, unit, decimals = 0) => {
    const n = Number(val);
    if (!Number.isFinite(n) || n <= 0) return '—';
    return `${n.toLocaleString('zh-Hant', { maximumFractionDigits: decimals })} ${unit}`;
  };
  const descriptionRaw = typeof d.description === 'string' ? d.description.trim() : '';
  const paragraphs = descriptionRaw
    ? descriptionRaw.split(/\n{2,}/).map(p => p.trim()).filter(Boolean)
    : [];
  const facts = [];
  if (d.origin) facts.push({ label: '發源地', value: d.origin });
  if (d.mouth) facts.push({ label: '出海口', value: d.mouth });
  if (Array.isArray(d.tributaries) && d.tributaries.length) {
    facts.push({ label: '主要支流', value: d.tributaries.join('、') });
  }
  if (Array.isArray(d.highlights) && d.highlights.length) {
    facts.push({ label: '沿線地標', value: d.highlights.join('、') });
  }
  if (Array.isArray(d.counties) && d.counties.length) {
    facts.push({ label: '流經縣市', value: d.counties.join('、') });
  }
  const links = Array.isArray(d.links)
    ? d.links.filter(l => l && typeof l.url === 'string' && /^https?:\/\//i.test(l.url))
    : [];
  const fallbackSummary = countries.length
    ? `${s.name || s.enName || s.id}流經${countries.map(c => c.name).join('、')}，全長約 ${formatNum(s.lengthKm, '公里', 1)}。`
    : '點擊河段可檢視座標與高度資訊。';

  return {
    id: s.id || '',
    name: s.name || s.enName || s.id || '未命名河川',
    enName: s.enName && s.enName !== s.name ? s.enName : '',
    isTransboundary: countries.length > 1,
    countries,
    metrics: {
      length: formatNum(s.lengthKm, 'km', 1),
      basinArea: formatNum(s.basinAreaKm2, 'km²', 0),
      discharge: formatNum(s.dischargeM3s, 'm³/s', 1),
    },
    summary: d.summary || fallbackSummary,
    facts,
    paragraphs,
    links,
    source: d.source || 'Natural Earth 1:10m（Public Domain）',
  };
}

function defaultPairFormat(pos) {
  if (!Array.isArray(pos) || pos.length < 2) return '—';
  return `${Number(pos[0]).toFixed(4)}, ${Number(pos[1]).toFixed(4)}`;
}

function computeLineMidpoint(latLngs) {
  const longest = latLngs.reduce((best, line) => (line.length > best.length ? line : best), []);
  if (!longest.length) return null;
  return longest[Math.floor(longest.length / 2)];
}

/**
 * Create and mount the global rivers layer controller inside MPS or a demo page.
 */
export function createRiverController(deps = {}) {
  const map = deps.map;
  const L = deps.L || globalThis.L;
  if (!map || !L) throw new Error('createRiverController requires { map, L }');

  const baseUrl = String(deps.baseUrl || './rivers').replace(/\/+$/, '');
  const fetchImpl = deps.fetchImpl || globalThis.fetch?.bind(globalThis);
  const getTool = deps.getTool || (() => 'pan');
  const getSettings = deps.getSettings || (() => ({}));
  const onSettingsChange = deps.onSettingsChange || (() => {});
  const isBrightMode = deps.isBrightMode || (() => {
    try { return Boolean(globalThis.document?.body?.classList?.contains('bright-mode')); }
    catch { return false; }
  });
  const pair = deps.pair || defaultPairFormat;
  const bindTerrainHeight = deps.bindTerrainHeight || null;
  const onCopyToLayer = deps.onCopyToLayer || null;
  const onRevealItem = deps.onRevealItem || null;
  const onToast = deps.onToast || (() => {});
  const doc = deps.document || globalThis.document || null;

  // Create dedicated pane above basePane(200) and below referencePane(300).
  const PANE_NAME = 'riverPane';
  let pane = map.getPane?.(PANE_NAME);
  if (!pane && map.createPane) {
    pane = map.createPane(PANE_NAME);
  }
  if (pane?.style) {
    pane.style.zIndex = '260';
    pane.style.pointerEvents = getTool() === 'pan' ? 'auto' : 'none';
  }

  const renderer = typeof L.canvas === 'function'
    ? L.canvas({ pane: PANE_NAME, tolerance: 10 })
    : undefined;
  const riverGroup = L.layerGroup().addTo(map);
  const labelGroup = L.layerGroup().addTo(map);

  // Runtime caches & state
  let indexData = { version: '', regions: [], rivers: [] };
  let riversById = new Map();
  let countriesByCode = {};
  let overviewGeoms = null;
  const geomShards = new Map();     // region -> { [id]: geometry }
  const detailShards = new Map();   // region -> { [id]: detail }
  const inFlight = new Map();       // url -> Promise
  const activeLines = new Map();    // riverId -> L.Polyline
  let selectedId = null;
  let hoveredId = null;
  let lastHitLatLng = null;
  let searchQuery = '';
  let destroyed = false;
  let renderSeq = 0;

  // DOM handles
  let panelUI = null;
  let cardEl = null;

  function readSettings() {
    const root = getSettings() || {};
    return normalizeRiverSettings({
      visible: root.riversVisible ?? root.rivers?.visible ?? DEFAULT_RIVER_SETTINGS.visible,
      opacity: root.riverOpacity ?? root.rivers?.opacity ?? DEFAULT_RIVER_SETTINGS.opacity,
      color: root.riverColor ?? root.rivers?.color ?? DEFAULT_RIVER_SETTINGS.color,
      showNames: root.riverNames ?? root.rivers?.showNames ?? DEFAULT_RIVER_SETTINGS.showNames,
      selectedCountry: root.riverCountry ?? root.rivers?.selectedCountry ?? '',
      hiddenIds: root.hiddenRiverIds ?? root.rivers?.hiddenIds ?? [],
    });
  }

  function writeSettings(patch) {
    const current = readSettings();
    const next = normalizeRiverSettings({ ...current, ...patch });
    onSettingsChange(next);
    return next;
  }

  function fetchJson(relPath) {
    const url = `${baseUrl}/${relPath.replace(/^\/+/, '')}`;
    if (inFlight.has(url)) return inFlight.get(url);
    const promise = fetchImpl(url).then(resp => {
      if (!resp.ok) throw new Error(`無法載入 ${relPath} (HTTP ${resp.status})`);
      return resp.json();
    }).finally(() => {
      inFlight.delete(url);
    });
    inFlight.set(url, promise);
    return promise;
  }

  async function ensureOverview() {
    if (overviewGeoms) return overviewGeoms;
    const data = await fetchJson('overview.json');
    overviewGeoms = data.geometries || {};
    return overviewGeoms;
  }

  async function ensureGeomShard(region) {
    if (!region) return {};
    if (geomShards.has(region)) return geomShards.get(region);
    const data = await fetchJson(`geom/${region}.json`);
    const geoms = data.geometries || {};
    geomShards.set(region, geoms);
    return geoms;
  }

  async function ensureDetailShard(region) {
    if (!region) return {};
    if (detailShards.has(region)) return detailShards.get(region);
    const data = await fetchJson(`details/${region}.json`);
    const details = data.details || {};
    detailShards.set(region, details);
    return details;
  }

  function getCachedGeometry(river, preferDetailed = false) {
    const shard = geomShards.get(river.region);
    if (preferDetailed && shard?.[river.id]) return shard[river.id];
    if (shard?.[river.id]) return shard[river.id];
    if (overviewGeoms?.[river.id]) return overviewGeoms[river.id];
    return null;
  }

  function mapBoundsAsBbox() {
    const b = map.getBounds?.();
    if (!b) return null;
    const sw = b.getSouthWest();
    const ne = b.getNorthEast();
    // Clamp lat and preserve possible antimeridian wrap
    const west = Math.max(-180, Math.min(180, sw.lng));
    const east = Math.max(-180, Math.min(180, ne.lng));
    return [[sw.lat, west], [ne.lat, east]];
  }


  function resolveRegionsNeeded(rivers, zoom) {
    const regions = new Set();
    for (const r of rivers) {
      if (!r.region) continue;
      if (zoom >= 5 || !overviewGeoms?.[r.id]) {
        regions.add(r.region);
      }
    }
    return [...regions];
  }

  function styleRiverLayer(id) {
    const line = activeLines.get(id);
    const river = riversById.get(id);
    if (!line || !river || !line.setStyle) return;
    const settings = readSettings();
    line.setStyle(riverStyleFor(river, {
      bright: isBrightMode(),
      selected: selectedId === id,
      hovered: hoveredId === id,
      opacity: settings.opacity,
      color: settings.color,
      selectedCountry: settings.selectedCountry,
    }));
    if ((selectedId === id || hoveredId === id) && line.bringToFront) {
      line.bringToFront();
    }
  }

  function buildTooltipText(river, settings) {
    const parts = [river.name || river.enName];
    if (Number.isFinite(Number(river.lengthKm))) {
      parts.push(`${Number(river.lengthKm).toLocaleString('zh-Hant', { maximumFractionDigits: 1 })} km`);
    }
    if (settings.selectedCountry && river.countryRanks?.[settings.selectedCountry]) {
      const cName = countriesByCode[settings.selectedCountry]?.name || settings.selectedCountry;
      parts.push(`${cName} #${river.countryRanks[settings.selectedCountry]}`);
    } else if ((river.countries || []).length > 1) {
      parts.push(`跨國 ${river.countries.length} 國`);
    }
    return parts.join(' · ');
  }

  async function renderMap() {
    if (destroyed) return;
    const seq = ++renderSeq;
    const settings = readSettings();

    if (!settings.visible || !indexData.rivers.length) {
      riverGroup.clearLayers();
      labelGroup.clearLayers();
      activeLines.clear();
      updatePanelList([]);
      return;
    }

    const zoom = map.getZoom?.() ?? 4;
    const bounds = mapBoundsAsBbox();
    const listed = filterRiversForView(indexData.rivers, {
      settings,
      zoom,
      bounds: settings.selectedCountry ? null : bounds,
      selectedCountry: settings.selectedCountry,
    });

    const visible = settings.selectedCountry && bounds
      ? listed.filter(river => !river.bbox || bboxIntersects(river.bbox,bounds))
      : listed;

    // Ensure overview & needed regional shards before swapping layers (prevents flicker)
    if (zoom <= 5) {
      try { await ensureOverview(); } catch { /* ignore transient error */ }
    }
    const regionsToFetch = resolveRegionsNeeded(visible, zoom);
    if (regionsToFetch.length) {
      await Promise.allSettled(regionsToFetch.map(reg => ensureGeomShard(reg)));
    }
    if (destroyed || seq !== renderSeq) return;

    const wanted=new Set(visible.map(river=>river.id));
    for(const [id,layer] of activeLines){
      if(!wanted.has(id)){
        riverGroup.removeLayer(layer);
        if(layer.mpsRiverLabel)labelGroup.removeLayer(layer.mpsRiverLabel);
        activeLines.delete(id);
      }
    }

    const bright = isBrightMode();
    const showPermLabels = settings.showNames && (zoom >= 7 || Boolean(settings.selectedCountry));

    for (const river of visible) {
      const geom = getCachedGeometry(river, zoom >= 5 || Boolean(settings.selectedCountry));
      if (!geom) continue;
      const previous=activeLines.get(river.id);
      const appearance=JSON.stringify([bright,settings.opacity,settings.color,settings.showNames,settings.selectedCountry,showPermLabels]);
      if(previous?.mpsRiverGeometry===geom&&previous.mpsRiverAppearance===appearance)continue;
      if(previous){
        riverGroup.removeLayer(previous);
        if(previous.mpsRiverLabel)labelGroup.removeLayer(previous.mpsRiverLabel);
        activeLines.delete(river.id);
      }
      const latLngs = toLeafletLatLngs(geom);
      if (!latLngs.length) continue;
      const style = riverStyleFor(river, {
        bright,
        selected: selectedId === river.id,
        hovered: hoveredId === river.id,
        opacity: settings.opacity,
        color: settings.color,
        selectedCountry: settings.selectedCountry,
      });
      const polyOpts = {
        pane: PANE_NAME,
        bubblingMouseEvents: false,
        interactive: true,
        ...style,
      };
      if (renderer) polyOpts.renderer = renderer;
      const layer = L.polyline(latLngs, polyOpts);
      if (layer.options) {
        layer.options.mpsRiverId = river.id;
        layer.options.mpsWorkspaceKey = `river:${river.id}`;
      }

      if (typeof layer.bindTooltip === 'function') {
        layer.bindTooltip(buildTooltipText(river, settings), {
          sticky: true,
          direction: 'top',
          opacity: 0.94,
          className: 'mps-river-tooltip',
        });
      }

      layer.on?.('mouseover', () => {
        if (getTool() !== 'pan') return;
        hoveredId = river.id;
        styleRiverLayer(river.id);
        if (pane?.style) pane.style.cursor = 'pointer';
      });
      layer.on?.('mouseout', () => {
        const prev = hoveredId;
        hoveredId = null;
        if (prev) styleRiverLayer(prev);
        if (pane?.style) pane.style.cursor = '';
      });
      layer.on?.('click', e => {
        if (L.DomEvent?.stopPropagation && e) L.DomEvent.stopPropagation(e);
        if (getTool() !== 'pan') return;
        const hit = e?.latlng ? [e.latlng.lat, e.latlng.lng, 0] : null;
        selectRiver(river.id, hit);
      });
      layer.on?.('dblclick', e => {
        if (L.DomEvent?.stopPropagation && e) L.DomEvent.stopPropagation(e);
        if (getTool() !== 'pan') return;
        if (onRevealItem) onRevealItem(`river:${river.id}`);
      });

      layer.mpsRiverGeometry=geom;
      layer.mpsRiverAppearance=appearance;
      layer.addTo(riverGroup);
      activeLines.set(river.id, layer);

      if (showPermLabels && typeof L.tooltip === 'function') {
        const mid = computeLineMidpoint(latLngs);
        if (mid) {
          const labelTip = L.tooltip({
            permanent: true,
            direction: 'center',
            interactive: false,
            className: 'mps-river-label',
            mpsCategory: 'river',
          }).setLatLng(mid).setContent(river.name || river.enName);
          layer.mpsRiverLabel=labelTip;
          labelTip.addTo(labelGroup);
        }
      }
    }

    if (selectedId && activeLines.has(selectedId)) {
      styleRiverLayer(selectedId);
    }
    updatePanelList(listed);
  }

  function ensureCardElement() {
    if (!doc || cardEl) return cardEl;
    const mount = deps.cardMount || map.getContainer?.()?.parentElement || map.getContainer?.();
    if (!mount) return null;
    const el = doc.createElement('section');
    el.className = 'mps-river-card';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', '河川詳細介紹');
    el.hidden = true;
    mount.append(el);
    cardEl = el;
    return cardEl;
  }

  function renderDetailCard(summary, detail, loading = false) {
    const el = ensureCardElement();
    if (!el || !doc) return;
    const vm = formatRiverDetail(summary, detail, countriesByCode);
    el.replaceChildren();

    // Header
    const head = doc.createElement('div');
    head.className = 'mps-river-card-head';
    const titleBox = doc.createElement('div');
    titleBox.className = 'mps-river-card-title';
    const h3 = doc.createElement('h3');
    h3.textContent = vm.name;
    titleBox.append(h3);
    if (vm.enName) {
      const sub = doc.createElement('small');
      sub.textContent = vm.enName;
      titleBox.append(sub);
    }
    const closeBtn = doc.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'mps-river-close';
    closeBtn.setAttribute('aria-label', '關閉河川介紹');
    closeBtn.textContent = '×';
    closeBtn.onclick = () => closeDetail();
    head.append(titleBox, closeBtn);

    // Body
    const body = doc.createElement('div');
    body.className = 'mps-river-card-body';

    if (vm.countries.length) {
      const chips = doc.createElement('div');
      chips.className = 'mps-river-chips';
      for (const c of vm.countries) {
        const chip = doc.createElement('button');
        chip.type = 'button';
        chip.className = 'mps-river-country-chip';
        chip.textContent = c.rank ? `${c.name} #${c.rank}` : c.name;
        chip.title = `篩選${c.name}前 10 大河川`;
        chip.onclick = () => focusCountry(c.code);
        chips.append(chip);
      }
      body.append(chips);
    }

    const metrics = doc.createElement('div');
    metrics.className = 'mps-river-metrics';
    for (const [label, value] of [
      ['全長', vm.metrics.length],
      ['流域面積', vm.metrics.basinArea],
      ['年均流量', vm.metrics.discharge],
    ]) {
      const cell = doc.createElement('div');
      cell.className = 'mps-river-metric';
      const sm = doc.createElement('small');
      sm.textContent = label;
      const st = doc.createElement('strong');
      st.textContent = value;
      cell.append(sm, st);
      metrics.append(cell);
    }
    body.append(metrics);

    if (lastHitLatLng) {
      const hitBox = doc.createElement('div');
      hitBox.className = 'mps-river-hit';
      const lbl = doc.createElement('small');
      lbl.textContent = '點擊處座標';
      const coord = doc.createElement('span');
      coord.textContent = pair(lastHitLatLng);
      hitBox.append(lbl, coord);
      if (typeof bindTerrainHeight === 'function') {
        const alt = doc.createElement('span');
        alt.className = 'mps-river-hit-alt';
        bindTerrainHeight(alt, lastHitLatLng);
        hitBox.append(alt);
      }
      body.append(hitBox);
    }

    if (loading) {
      const loadingEl = doc.createElement('p');
      loadingEl.className = 'mps-river-loading';
      loadingEl.textContent = '正在載入詳細介紹…';
      body.append(loadingEl);
    }

    const summaryP = doc.createElement('p');
    summaryP.className = 'mps-river-summary';
    summaryP.textContent = vm.summary;
    body.append(summaryP);

    if (vm.facts.length) {
      const dl = doc.createElement('dl');
      dl.className = 'mps-river-facts';
      for (const f of vm.facts) {
        const dt = doc.createElement('dt');
        dt.textContent = f.label;
        const dd = doc.createElement('dd');
        dd.textContent = f.value;
        dl.append(dt, dd);
      }
      body.append(dl);
    }

    if (vm.paragraphs.length) {
      const desc = doc.createElement('div');
      desc.className = 'mps-river-desc';
      for (const text of vm.paragraphs) {
        const p = doc.createElement('p');
        p.textContent = text;
        desc.append(p);
      }
      body.append(desc);
    }

    if (vm.links.length) {
      const linkRow = doc.createElement('div');
      linkRow.className = 'mps-river-links';
      for (const l of vm.links) {
        const a = doc.createElement('a');
        a.href = l.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = `${l.label} ↗`;
        linkRow.append(a);
      }
      body.append(linkRow);
    }

    const srcP = doc.createElement('p');
    srcP.className = 'mps-river-source';
    srcP.textContent = `資料來源：${vm.source}`;
    body.append(srcP);

    // Actions footer
    const actions = doc.createElement('div');
    actions.className = 'mps-river-card-actions';

    const fitBtn = doc.createElement('button');
    fitBtn.type = 'button';
    fitBtn.className = 'primary';
    fitBtn.textContent = '定位全河段';
    fitBtn.onclick = () => {
      if (summary.bbox && map.fitBounds) {
        map.fitBounds(summary.bbox, { padding: [55, 55], maxZoom: 11 });
      }
    };
    actions.append(fitBtn);

    if (typeof onCopyToLayer === 'function') {
      const copyBtn = doc.createElement('button');
      copyBtn.type = 'button';
      copyBtn.textContent = '複製到我的圖層';
      copyBtn.onclick = async () => {
        try {
          const shard = await ensureGeomShard(summary.region);
          const geom = shard[summary.id] || getCachedGeometry(summary, true);
          onCopyToLayer(summary, detail || {}, geom);
          onToast(`已複製「${summary.name}」到我的圖層`);
        } catch (err) {
          onToast(`複製失敗：${err.message}`);
        }
      };
      actions.append(copyBtn);
    }

    const dismissBtn = doc.createElement('button');
    dismissBtn.type = 'button';
    dismissBtn.textContent = '關閉';
    dismissBtn.onclick = () => closeDetail();
    actions.append(dismissBtn);

    el.append(head, body, actions);
    el.hidden = false;
  }

  async function selectRiver(id, hitLatLng = null) {
    const river = riversById.get(id);
    if (!river) return null;
    const prevId = selectedId;
    selectedId = id;
    lastHitLatLng = hitLatLng;
    if (prevId && prevId !== id) styleRiverLayer(prevId);
    styleRiverLayer(id);
    highlightPanelRow(id);

    // Show immediately with summary (or cached detail)
    const cachedDetail = detailShards.get(river.region)?.[id] || null;
    renderDetailCard(river, cachedDetail, !cachedDetail);

    if (!cachedDetail && river.region) {
      try {
        const shard = await ensureDetailShard(river.region);
        if (destroyed || selectedId !== id) return shard[id] || null;
        renderDetailCard(river, shard[id] || null, false);
        return shard[id] || null;
      } catch (err) {
        if (!destroyed && selectedId === id) {
          renderDetailCard(river, null, false);
          onToast(`河川詳細介紹載入失敗：${err.message}`);
        }
        return null;
      }
    }
    return cachedDetail;
  }

  function closeDetail() {
    const prev = selectedId;
    selectedId = null;
    lastHitLatLng = null;
    if (prev) styleRiverLayer(prev);
    if (cardEl) cardEl.hidden = true;
    highlightPanelRow(null);
  }

  function highlightPanelRow(id) {
    if (!panelUI?.list) return;
    for (const row of panelUI.list.querySelectorAll('.mps-river-row')) {
      row.classList.toggle('selected', row.dataset.riverId === id);
    }
  }

  function buildPanel() {
    if (!doc || !deps.panelMount) return;
    const root = deps.panelMount;
    root.replaceChildren();
    root.classList.add('mps-rivers-controls');

    const visibleLabel = doc.createElement('label');
    const visibleCheck = doc.createElement('input');
    visibleCheck.type = 'checkbox';
    visibleCheck.id = 'rivers-visible';
    visibleLabel.append(visibleCheck, doc.createTextNode('顯示全球前 10 大河川圖層'));

    const namesLabel = doc.createElement('label');
    const namesCheck = doc.createElement('input');
    namesCheck.type = 'checkbox';
    namesCheck.id = 'rivers-show-names';
    namesLabel.append(namesCheck, doc.createTextNode('顯示河名（縮放 ≥ 7 或指定國家時）'));

    const styleRow = doc.createElement('div');
    styleRow.className = 'mps-rivers-style-row';
    const opText = doc.createElement('span');
    opText.textContent = '透明度';
    const opacityInput = doc.createElement('input');
    opacityInput.type = 'range';
    opacityInput.min = '0.15';
    opacityInput.max = '1';
    opacityInput.step = '0.05';
    opacityInput.setAttribute('aria-label', '河川透明度');
    const colorInput = doc.createElement('input');
    colorInput.type = 'color';
    colorInput.setAttribute('aria-label', '河川線段顏色');
    const resetColorBtn = doc.createElement('button');
    resetColorBtn.type = 'button';
    resetColorBtn.textContent = '預設色';
    styleRow.append(opText, opacityInput, colorInput, resetColorBtn);

    const countrySelect = doc.createElement('select');
    countrySelect.id = 'rivers-country-select';
    countrySelect.setAttribute('aria-label', '選擇國家檢視前 10 大河川');

    const filterActions = doc.createElement('div');
    filterActions.className = 'mps-rivers-filter-actions';
    const viewRiversBtn = doc.createElement('button');
    viewRiversBtn.type = 'button';
    viewRiversBtn.textContent = '目前地圖內';
    const clearCountryBtn = doc.createElement('button');
    clearCountryBtn.type = 'button';
    clearCountryBtn.textContent = '全部國家';
    filterActions.append(viewRiversBtn, clearCountryBtn);

    const searchInput = doc.createElement('input');
    searchInput.type = 'search';
    searchInput.id = 'rivers-search';
    searchInput.placeholder = '搜尋河名或國家，例如 濁水溪、Danube、TW';
    searchInput.setAttribute('aria-label', '搜尋河川');

    const status = doc.createElement('p');
    status.className = 'mps-rivers-status';

    const list = doc.createElement('div');
    list.className = 'mps-rivers-list';

    root.append(
      visibleLabel,
      namesLabel,
      styleRow,
      countrySelect,
      filterActions,
      searchInput,
      status,
      list,
    );

    visibleCheck.onchange = () => {
      writeSettings({ visible: visibleCheck.checked });
      renderMap();
    };
    namesCheck.onchange = () => {
      writeSettings({ showNames: namesCheck.checked });
      renderMap();
    };
    opacityInput.oninput = () => {
      writeSettings({ opacity: Number(opacityInput.value) });
      for (const id of activeLines.keys()) styleRiverLayer(id);
    };
    colorInput.onchange = () => {
      writeSettings({ color: colorInput.value });
      for (const id of activeLines.keys()) styleRiverLayer(id);
    };
    resetColorBtn.onclick = () => {
      writeSettings({ color: '' });
      syncPanelControls();
      for (const id of activeLines.keys()) styleRiverLayer(id);
    };
    countrySelect.onchange = () => {
      const code = countrySelect.value;
      if (code) focusCountry(code);
      else {
        writeSettings({ selectedCountry: '' });
        renderMap();
      }
    };
    viewRiversBtn.onclick = () => {
      searchQuery = '';
      searchInput.value = '';
      writeSettings({ visible: true, selectedCountry: '' });
      syncPanelControls();
      renderMap();
    };
    clearCountryBtn.onclick = () => {
      searchQuery = '';
      searchInput.value = '';
      writeSettings({ selectedCountry: '' });
      syncPanelControls();
      renderMap();
    };
    searchInput.oninput = () => {
      searchQuery = searchInput.value.trim();
      updatePanelList(currentRenderedRivers());
    };

    panelUI = {
      visibleCheck,
      namesCheck,
      opacityInput,
      colorInput,
      countrySelect,
      status,
      list,
      searchInput,
    };
    syncPanelControls();
  }

  function populateCountryOptions() {
    if (!panelUI?.countrySelect || !doc) return;
    const select = panelUI.countrySelect;
    const selected = readSettings().selectedCountry;
    select.replaceChildren();
    const allOpt = doc.createElement('option');
    allOpt.value = '';
    allOpt.textContent = `全部國家（${Object.keys(countriesByCode).length} 國，依縮放顯示）`;
    select.append(allOpt);

    const ordered = Object.values(countriesByCode).sort((a, b) => {
      if (a.code === 'TW') return -1;
      if (b.code === 'TW') return 1;
      return a.name.localeCompare(b.name, 'zh-Hant');
    });
    for (const c of ordered) {
      const opt = doc.createElement('option');
      opt.value = c.code;
      opt.textContent = `${c.name} (${c.code}) · ${c.topRivers.length} 條`;
      select.append(opt);
    }
    select.value = selected || '';
  }

  function syncPanelControls() {
    if (!panelUI) return;
    const settings = readSettings();
    panelUI.visibleCheck.checked = settings.visible;
    panelUI.namesCheck.checked = settings.showNames;
    panelUI.opacityInput.value = String(settings.opacity);
    panelUI.colorInput.value = settings.color || (isBrightMode() ? '#0e6ba8' : '#4cc3f7');
    if (panelUI.countrySelect) {
      panelUI.countrySelect.value = settings.selectedCountry || '';
    }
  }

  function currentRenderedRivers() {
    return [...activeLines.keys()].map(id => riversById.get(id)).filter(Boolean);
  }

  function updatePanelList(visibleOnMap = []) {
    if (!panelUI || !doc) return;
    const settings = readSettings();
    const list = panelUI.list;
    list.replaceChildren();

    let rows = [];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      rows = indexData.rivers.filter(r => {
        const cNames = (r.countries || []).map(c => countriesByCode[c]?.name || '').join(' ');
        return `${r.name || ''} ${r.enName || ''} ${cNames} ${(r.countries || []).join(' ')}`
          .toLowerCase().includes(q);
      }).slice(0, 60);
      panelUI.status.textContent = `搜尋「${searchQuery}」：符合 ${rows.length} 筆（含未顯示範圍）`;
    } else if (settings.selectedCountry && countriesByCode[settings.selectedCountry]) {
      const c = countriesByCode[settings.selectedCountry];
      rows = c.topRivers.map(id => riversById.get(id)).filter(Boolean);
      panelUI.status.textContent = `${c.name}前 ${rows.length} 大河川 · 點擊檢視詳細介紹`;
    } else {
      rows = [...visibleOnMap].sort((a, b) => (Number(b.lengthKm) || 0) - (Number(a.lengthKm) || 0)).slice(0, 40);
      const tier = computeVisibleTier(map.getZoom?.() ?? 4);
      const tierLabel = tier === 1 ? '全球主要河川' : tier === 2 ? '前 5 大／中大型河川' : '各國前 10 大河川';
      panelUI.status.textContent = settings.visible
        ? `目前層級顯示 ${visibleOnMap.length} 條（${tierLabel}），共收錄 ${indexData.rivers.length} 條／${Object.keys(countriesByCode).length} 國`
        : '河川圖層已隱藏';
    }

    const badgeCount = doc.getElementById?.('river-count');
    if (badgeCount) {
      badgeCount.textContent = settings.visible
        ? `${visibleOnMap.length}/${indexData.rivers.length}`
        : '隱藏';
    }

    for (const river of rows) {
      const row = doc.createElement('div');
      row.className = 'mps-river-row';
      row.dataset.riverId = river.id;
      row.dataset.workspaceKey = `river:${river.id}`;
      if (river.id === selectedId) row.classList.add('selected');

      const rankNum = settings.selectedCountry
        ? river.countryRanks?.[settings.selectedCountry]
        : Math.min(...Object.values(river.countryRanks || { _: 0 }));
      const rank = doc.createElement('span');
      rank.className = 'mps-river-rank';
      rank.textContent = rankNum ? `#${rankNum}` : '•';

      const main = doc.createElement('div');
      main.className = 'mps-river-row-main';
      const nameLine = doc.createElement('div');
      nameLine.className = 'mps-river-row-name';
      nameLine.append(doc.createTextNode(river.name || river.enName));
      if ((river.countries || []).length > 1) {
        const badge = doc.createElement('span');
        badge.className = 'mps-river-badge-cross';
        badge.textContent = `跨${river.countries.length}國`;
        nameLine.append(badge);
      }

      const sub = doc.createElement('div');
      sub.className = 'mps-river-row-sub';
      const lenStr = Number.isFinite(Number(river.lengthKm))
        ? `${Number(river.lengthKm).toLocaleString('zh-Hant', { maximumFractionDigits: 1 })} km`
        : '';
      const cStr = (river.countries || []).slice(0, 3).map(c => countriesByCode[c]?.name || c).join('、');
      sub.textContent = [lenStr, cStr].filter(Boolean).join(' · ');
      main.append(nameLine, sub);

      const locateBtn = doc.createElement('button');
      locateBtn.type = 'button';
      locateBtn.className = 'locate-toggle';
      locateBtn.textContent = '定位';
      locateBtn.onclick = e => {
        e.stopPropagation();
        if (river.bbox && map.fitBounds) {
          map.fitBounds(river.bbox, { padding: [55, 55], maxZoom: 11 });
        }
        selectRiver(river.id);
      };

      row.onclick = () => {
        if (river.bbox && map.fitBounds) {
          map.fitBounds(river.bbox, { padding: [55, 55], maxZoom: 11 });
        }
        selectRiver(river.id);
      };

      row.append(rank, main, locateBtn);
      list.append(row);
    }
  }

  function locateRiver(id) {
    const river = riversById.get(id);
    if (!river) return null;
    const settings = readSettings();
    if (!settings.visible) {
      writeSettings({ visible: true });
      syncPanelControls();
    }
    if (river.bbox && map.fitBounds) {
      map.fitBounds(river.bbox, { padding: [55, 55], maxZoom: 11 });
    }
    renderMap();
    return selectRiver(id);
  }

  function focusCountry(code) {
    const iso = String(code || '').toUpperCase();
    const country = countriesByCode[iso];
    if (!country) return;
    writeSettings({ visible: true, selectedCountry: iso });
    syncPanelControls();
    if (country.bbox && map.fitBounds) {
      map.fitBounds(country.bbox, { padding: [45, 45], maxZoom: 9 });
    }
    renderMap();
  }

  function syncTool(toolName) {
    if (pane?.style) {
      pane.style.pointerEvents = toolName === 'pan' ? 'auto' : 'none';
      if (toolName !== 'pan') pane.style.cursor = '';
    }
    if (toolName !== 'pan' && hoveredId) {
      const prev = hoveredId;
      hoveredId = null;
      styleRiverLayer(prev);
      map.closeTooltip?.();
    }
  }

  function syncTheme() {
    syncPanelControls();
    for (const id of activeLines.keys()) {
      styleRiverLayer(id);
    }
  }

  /**
   * Return fresh L.polyline clones WITHOUT a bound Canvas renderer so MPS's
   * print/PDF preview maps (separate L.Map instances) never crash.
   */
  function getPrintLayers(printThemeOptions = null) {
    const settings = readSettings();
    if (!settings.visible) return [];
    const bright = isBrightMode();
    const layers = [];
    for (const id of activeLines.keys()) {
      const river = riversById.get(id);
      const geom = river ? getCachedGeometry(river, true) : null;
      if (!river || !geom) continue;
      const latLngs = toLeafletLatLngs(geom);
      if (!latLngs.length) continue;
      const baseStyle = riverStyleFor(river, {
        bright,
        selected: false,
        hovered: false,
        opacity: settings.opacity,
        color: settings.color,
        selectedCountry: settings.selectedCountry,
      });
      const opts = {
        pane: PANE_NAME,
        interactive: false,
        ...baseStyle,
        ...(typeof printThemeOptions === 'function' ? printThemeOptions(baseStyle) : {}),
      };
      // Explicitly ensure renderer is NOT copied onto cross-map print clones.
      delete opts.renderer;
      const poly = L.polyline(latLngs, opts);
      if (settings.showNames && typeof poly.bindTooltip === 'function') {
        poly.bindTooltip(river.name || river.enName, {
          permanent: true,
          direction: 'center',
          className: 'mps-river-label',
        });
      }
      layers.push(poly);
    }
    return layers;
  }

  function getOfflineManifestPaths() {
    const prefix = baseUrl.replace(/^\.\//, '');
    const files = [
      'rivers.mjs',
      'rivers.css',
      `${prefix}/index.json`,
      `${prefix}/countries.json`,
      `${prefix}/overview.json`,
    ];
    for (const reg of indexData.regions || []) {
      files.push(`${prefix}/geom/${reg}.json`);
      files.push(`${prefix}/details/${reg}.json`);
    }
    return files;
  }

  function onMapMoveEnd() {
    renderMap();
  }

  function closeDetailOnMapClick(event) {
    if (event.originalEvent?._stopped) return;
    if (cardEl && !cardEl.hidden) closeDetail();
  }

  buildPanel();
  map.on?.('click', closeDetailOnMapClick);
  if(!deps.managedViewport)map.on?.('moveend', onMapMoveEnd);

  const ready = (async () => {
    const [idx, cDoc] = await Promise.all([
      fetchJson('index.json'),
      fetchJson('countries.json'),
    ]);
    if (destroyed) return;
    indexData = idx || { version: '', regions: [], rivers: [] };
    countriesByCode = cDoc?.countries || {};
    riversById = new Map((indexData.rivers || []).map(r => [r.id, r]));
    populateCountryOptions();
    await renderMap();
    return getStats();
  })().catch(err => {
    if (panelUI?.status) panelUI.status.textContent = `河川資料載入失敗：${err.message}`;
    onToast(`河川圖層載入失敗：${err.message}`);
    return null;
  });

  function getStats() {
    return {
      version: indexData.version,
      totalRivers: indexData.rivers?.length || 0,
      totalCountries: Object.keys(countriesByCode).length,
      regions: indexData.regions || [],
      renderedCount: activeLines.size,
      loadedGeomShards: [...geomShards.keys()],
      loadedDetailShards: [...detailShards.keys()],
    };
  }

  function destroy() {
    destroyed = true;
    map.off?.('moveend', onMapMoveEnd);
    map.off?.('click', closeDetailOnMapClick);
    riverGroup.clearLayers();
    labelGroup.clearLayers();
    map.removeLayer?.(riverGroup);
    map.removeLayer?.(labelGroup);
    if (cardEl) { cardEl.remove(); cardEl = null; }
  }

  return {
    ready,
    syncTool,
    syncTheme,
    refresh: () => renderMap(),
    cancelRefresh: () => { renderSeq++; },
    selectRiver,
    locateRiver,
    closeDetail,
    focusCountry,
    getSearchItems: () => buildRiverSearchItems(indexData.rivers, countriesByCode),
    getPrintLayers,
    getOfflineManifestPaths,
    getStats,
    destroy,
  };
}
