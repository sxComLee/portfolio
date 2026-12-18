// Modified 2026-12-18 · 李将 · GPL-3.0 · see NOTICE.txt
// The original controller owns time, geography and the SVG camera. Only the
// WebGL camera belongs to this view, so rendering a year cannot reframe it.
(() => {
  'use strict';

  const vendor = 'assets/vendor/maplibre-gl-5.24.0/';
  const dem = {
    type: 'raster-dem', encoding: 'terrarium', tileSize: 256, maxzoom: 8, bounds: [45,0,179.99999,66.51325],
    tiles: ['relief://{z}/{x}/{y}'],
    attribution: '<a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">© Mapzen &amp; contributors</a>',
  };
  const elevationColors = [
    [0, '#fff4d4'], [500, '#d7dfa8'], [1000, '#b9cb88'], [1500, '#77985e'], [2000, '#345c44'],
    [3500, '#324e45'], [5000, '#203238'], [6500, '#15212a'], [8900, '#090e15'],
  ];
  // A low camera would sit inside the adjacent ridge at 100× relief.
  function localCamera(scale) {
    const blend = Math.max(0, Math.log(scale / 2) / Math.log(50));
    return {zoom: 11.75 - 4.25 * blend, pitch: 76 - 31 * blend, bearing: 32};
  }
  const nodeDetailZoom = 9;
  const collection = features => ({type: 'FeatureCollection', features});
  const feature = (geometry, properties) => ({type: 'Feature', geometry, properties});
  const point = coordinates => ({type: 'Point', coordinates});
  const lines = coordinates => ({type: 'MultiLineString', coordinates});
  const isKind = kind => ['==', ['get', 'kind'], kind];

  // Some atlas rings use implicit SVG closure. Close them without altering the
  // shared snapshot, including interior rings and detached islands.
  function closed(ring) {
    const first = ring[0], last = ring[ring.length - 1];
    if (!first || (first[0] === last[0] && first[1] === last[1])) return ring;
    return [...ring, first];
  }

  function area(shape) {
    const {type, coordinates} = shape;
    return {type, coordinates: type === 'Polygon'
      ? coordinates.map(closed) : coordinates.map(poly => poly.map(closed))};
  }

  function historyData(app, dynasty, snapshot, year) {
    const features = [];
    const visible = item => app._isHydroVisible(item, year);
    const add = (geometry, kind, props) => features.push(feature(geometry, {kind, ...props}));
    const now = app.locale === 'en' ? 'Now ' : '今·';
    const addPlace = (coord, name, priority, props) => {
      const modern = app.trModernCity(props.modern);
      const paired = modern && modern !== name ? name + '\n' + now + modern : name;
      add(point(coord), 'place', {...props, modern, name, paired, priority});
    };
    for (const prov of app.provinces) {
      if (prov.hub && !String(prov.code).includes('_JD')) {
        add(point(prov.hub), 'modern-province', {name: app.trTerm(prov.title)});
      }
    }
    if (dynasty.key !== 'prc') {
      const present = app.dynasties.find(d => d.key === 'prc');
      for (const city of present.settlements) {
        add(point(city.coord), 'modern-city', {name: now + app.trModernCity(city.modern || city.ancient), tier: city.tier || 1});
      }
    }
    const order = {neighbor: 0, main: 1, rival: 2, protectorate: 3};
    const polities = [...snapshot.polities].sort((a, b) => order[a.role] - order[b.role]);
    for (const pol of polities) {
      add(area(pol.shape), 'polity', {name: app.trTerm(pol.title), color: pol.tint || '#988e76', role: pol.role});
      if (pol.anchor && pol.role !== 'neighbor') add(point(pol.anchor), 'realm', {name: app.trTerm(pol.title)});
    }
    // The original contemporary snapshot derives its coverage from provinces.
    if (dynasty.key === 'prc') {
      for (const region of snapshot.regions) {
        add(area(region.shape), 'polity', {name: app.trTerm(region.title), color: dynasty.tint, role: 'main'});
      }
    }
    const hydro = app.hydroData;
    for (const r of hydro.rivers.filter(visible)) add(lines(r.lines), 'river', {rank: r.rank, name: r.name});
    for (const l of hydro.lakes.filter(visible)) add(area({type: 'Polygon', coordinates: l.rings}), 'water');
    for (const sea of hydro.paleoSea.filter(visible)) add(area({type: 'MultiPolygon', coordinates: sea.polys}), 'water');
    for (const label of hydro.labels.filter(visible)) {
      const names = app._hydroLabelPair(label, year);
      add(point(label.coord), 'geography', {name: app.locale === 'en' ? names.en : app._zh(names.zh)});
    }
    for (const road of app.corridors) {
      if (road.span && (year < road.span[0] || year > road.span[1])) continue;
      add(lines(road.segments), 'corridor', {name: app.corridorTitle(road), note: app.corridorSummary(road), route: road.kind});
    }
    for (const city of dynasty.settlements.filter(visible)) {
      const name = app._settlementAncient(city, year);
      const priority = app._isSettlementCapital(city, year) ? 0 : (city.tier === 2 ? 3 : 1);
      addPlace(city.coord, app.trTerm(name), priority, {modern: city.modern, note: app.locale === 'en' ? city.remarkEn : app._zh(city.remark)});
    }
    if (dynasty.key !== 'prc') {
      for (const pass of app.constructor.STRATEGIC_PASSES.filter(visible)) {
        addPlace(pass.coord, app._passName(pass, year), 2, {
          modern: app.locale === 'en' ? pass.modernEn : app._zh(pass.modernZh),
          note: app.locale === 'en' ? pass.rangeEn : app._zh(pass.rangeZh),
        });
      }
    }
    return collection(features);
  }

  const placeFilter = ['step', ['zoom'], ['<=', ['get', 'priority'], 0],
    4, ['<=', ['get', 'priority'], 1], 5.5, ['<=', ['get', 'priority'], 2], 7, true];
  const placeColor = ['match', ['get', 'priority'], 0, '#8f3229', 2, '#824923', '#3e4136'];
  const labelPaint = {'text-color': '#302e26', 'text-halo-color': '#faf5e4', 'text-halo-width': 1.6};
  const labelLayout = {'text-field': ['get', 'name'], 'text-font': ['serif'], 'text-size': 13};
  const historyLayers = [
    {id: 'realms', type: 'fill', filter: isKind('polity'), paint: {
      'fill-color': ['get', 'color'], 'fill-opacity': ['interpolate', ['linear'], ['zoom'],
        4, ['case', ['==', ['get', 'role'], 'neighbor'], 0.1, 0.34], 9, 0.06]}},
    {id: 'borders', type: 'line', filter: isKind('polity'), paint: {'line-color': ['get', 'color'], 'line-width': 1.1, 'line-opacity': 0.85}},
    {id: 'lakes-and-shores', type: 'fill', filter: isKind('water'), paint: {'fill-color': '#91bbbf', 'fill-opacity': 0.88}},
    {id: 'rivers', type: 'line', filter: isKind('river'), paint: {
      'line-color': '#437e92', 'line-opacity': 0.85, 'line-width': ['match', ['get', 'rank'], 1, 2, 2, 1.45, 0.85]}},
    {id: 'roads', type: 'line', maxzoom: nodeDetailZoom, filter: ['all', isKind('corridor'), ['!=', ['get', 'route'], 'road']], paint: {
      'line-color': ['match', ['get', 'route'], 'canal', '#317387', 'sea', '#567795', '#915333'],
      'line-width': 1.8, 'line-dasharray': [3, 2]}},
    {id: 'geographic-names', type: 'symbol', filter: isKind('geography'), minzoom: 5.3,
      layout: {...labelLayout, 'text-size': 12}, paint: {...labelPaint, 'text-color': '#48665e'}},
    {id: 'realm-names', type: 'symbol', filter: isKind('realm'), maxzoom: 7,
      layout: {...labelLayout, 'text-size': 18, 'text-letter-spacing': 0.12}, paint: labelPaint},
    {id: 'modern-city-names', type: 'symbol', filter: ['all', isKind('modern-city'),
      ['step', ['zoom'], ['<=', ['get', 'tier'], 1], 6, true]],
      layout: {...labelLayout, 'text-size': 12}, paint: {...labelPaint, 'text-color': '#365668'}},
    {id: 'modern-province-names', type: 'symbol', filter: isKind('modern-province'),
      layout: {...labelLayout, 'text-size': 14}, paint: {...labelPaint, 'text-color': '#365668'}},
    {id: 'places', type: 'circle', filter: ['all', isKind('place'), placeFilter], paint: {
      'circle-color': placeColor, 'circle-radius': ['match', ['get', 'priority'], 0, 4.5, 2, 4, 3],
      'circle-stroke-color': '#fcf4da', 'circle-stroke-width': 1.3}},
    {id: 'place-names', type: 'symbol', filter: ['all', isKind('place'), placeFilter],
      layout: {...labelLayout, 'symbol-sort-key': ['get', 'priority'], 'text-anchor': 'top',
        'text-offset': [0, 0.5], 'text-size': 14}, paint: {...labelPaint, 'text-color': placeColor}},
  ];
  const switches = {
    'terrain-modern-names': ['modern-city-names'],
    'chk-prov-names': ['modern-province-names'],
    'chk-polities': ['realms', 'borders', 'realm-names'],
    'chk-terrain': ['rivers', 'lakes-and-shores', 'geographic-names'],
    'chk-corridors': ['roads'], 'chk-settlements': ['places', 'place-names'],
  };

  function style(exaggeration, regional = false) {
    const source = regional ? {...dem, bounds: [45, 0, 179.99999, 66.51325], maxzoom: 3,
      tiles: [new URL('assets/terrain/dem/', document.baseURI).href + '{z}/{x}/{y}.png']} : dem;
    return {
      version: 8,
      sources: {
        elevation: {...source}, shading: {...source},
        ocean: {type: 'geojson', data: 'assets/terrain/ocean-east-asia.geojson', attribution: 'Natural Earth'},
      },
      terrain: {source: 'elevation', exaggeration},
      sky: {'sky-color': '#a7c8d8', 'horizon-color': '#e0e8e3', 'fog-color': '#cbd8d0',
        'sky-horizon-blend': 0.65, 'horizon-fog-blend': 0.6, 'fog-ground-blend': 0.82},

      layers: [
        {id: 'paper', type: 'background', paint: {'background-color': '#e9e4cf'}},
        {id: 'elevation-tints', type: 'color-relief', source: 'shading', paint: {
          'color-relief-color': ['interpolate', ['linear'], ['elevation'], ...elevationColors.flat()]}},
        {id: 'relief', type: 'hillshade', source: 'shading', paint: {
          'hillshade-shadow-color': '#445247', 'hillshade-highlight-color': 'rgba(255,244,211,0.32)',
          'hillshade-illumination-anchor': 'map', 'hillshade-illumination-direction': 315,
          'hillshade-accent-color': '#807b65', 'hillshade-exaggeration': 0.46}},
        {id: 'ocean', type: 'fill', source: 'ocean', paint: {'fill-color': '#a3c1c2'}},
      ],
    };
  }

  let loading;
  function loadRenderer() {
    if (!loading) {
      const script = document.createElement('script');
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = vendor + 'maplibre-gl.css';
      const load = el => new Promise((resolve, reject) => {
        el.onload = resolve;
        el.onerror = reject;
        document.head.appendChild(el);
      });
      const loadScript = async () => {
        const response = await fetch(vendor + 'maplibre-gl.js.gz');
        if (!response.ok) throw new Error('MapLibre HTTP ' + response.status);
        const bytes = await response.arrayBuffer();
        const packed = new Uint8Array(bytes)[0] === 0x1f;
        const body = packed ? new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')) : bytes;
        const url = URL.createObjectURL(new Blob([await new Response(body).arrayBuffer()], {type: 'text/javascript'}));
        try {
          script.src = url;
          await load(script);
        } finally {
          URL.revokeObjectURL(url);
        }
      };
      loading = Promise.all([loadScript(), load(css)]).catch(error => {
        script.remove(); css.remove(); loading = null;
        throw error;
      });
    }
    return loading;
  }

  class TerrainView {
    constructor(app) {
      this.app = app;
      this.frame = app.viewportFrame;
      this.host = document.getElementById('terrain-map');
      this.toggle = document.getElementById('terrain-toggle');
      this.top = document.getElementById('terrain-top');
      this.tools = document.getElementById('terrain-tools');
      this.status = document.getElementById('terrain-status');
      this.quality = document.getElementById('terrain-quality');
      this.retry = document.getElementById('terrain-retry');
      try {
        const saved = localStorage.getItem('portfolio.terrain.quality');
        if (['auto', 'detail', 'regional'].includes(saved)) this.quality.value = saved;
      } catch { /* Session only. */ }
      this.quality.onchange = () => {
        try { localStorage.setItem('portfolio.terrain.quality', this.quality.value); } catch { /* Session only. */ }
        this.switchElevation(this.quality.value === 'regional');
      };
      this.retry.onclick = () => this.switchElevation(false);
      this.key = document.getElementById('terrain-elevation-key');
      this.key.querySelector('.elevation-swatches').replaceChildren(...elevationColors.map(([height, color]) => {
        const label = document.createElement('span');
        label.style.borderColor = color;
        label.textContent = height;
        return label;
      }));
      this.scale = document.getElementById('terrain-height-scale');
      const requested = Number(new URLSearchParams(location.search).get('heightScale'));
      this.heightScale = Number.isInteger(requested) && requested >= 1 && requested <= 100
        ? requested : Number(this.scale.defaultValue);
      this.scale.value = this.heightScale;
      this.scale.onchange = () => {
        if (!this.scale.validity.valid) {
          this.scale.reportValidity();
          this.scale.value = this.heightScale;
          return;
        }
        this.heightScale = this.scale.valueAsNumber;
        this.map.setTerrain({source: 'elevation', exaggeration: this.heightScale});
        const url = new URL(location.href);
        url.searchParams.set('heightScale', this.heightScale);
        history.replaceState(history.state, '', url);
      };
      this.roadLibrary = document.getElementById('terrain-road-library');
      this.otherRoutes = document.getElementById('terrain-other-routes');
      this.roadPanel = document.getElementById('terrain-road-panel');
      this.roadMode = document.getElementById('terrain-road-mode');
      this.roadReset = document.getElementById('terrain-road-reset');
      this.ancientRoads = app.corridors.map(road=>({...road,
        evidence:['历史节点连线 · 走向示意','Schematic corridor from historical nodes']}));
      this.heightControl = document.getElementById('terrain-height-control');
      this.routeList = document.getElementById('terrain-route-list');
      this.routeList.onchange = () => {
        const road = this.ancientRoads.find(r => r.key === this.routeList.value);
        if (!road || !this.ready) return;
        this.focusedRoad = road;
        (road.kind === 'road' ? this.roadLibrary : this.otherRoutes).checked = true;
        this.selection = null;
        this.drawRoadSelection();
        this.visibility();
        const bounds = new maplibregl.LngLatBounds();
        for (const segment of road.segments) for (const coord of segment) bounds.extend(coord);
        this.map.fitBounds(bounds, {padding: 45, duration: 0, ...(road.detailed ? {pitch: 0, bearing: 0, maxZoom: 15} : {})});
        this.routeList.selectedIndex = 0;
      };
      this.roadMode.onclick = () => {
        this.selection.full = !this.selection.full;
        this.drawRoadSelection();
      };
      this.roadReset.onclick = () => {
        this.selection = null;
        this.drawRoadSelection();
      };
      this.otherRoutes.onchange = this.roadLibrary.onchange = () => {
        this.updateStatus();
        if (this.selection && !(this.selection.road.kind === 'road' ? this.roadLibrary : this.otherRoutes).checked) this.selection = null;
        this.drawRoadSelection();
      };
      this.revision = 0;
      this.toggle.onclick = () => this.active ? this.close() : this.open();
      this.top.onclick = () => {
        const map = this.map.stop();
        const closeView = localCamera(this.heightScale);
        map.jumpTo(map.getPitch() > 1 || Math.abs(map.getBearing()) > 1
          ? {pitch: 0, bearing: 0} : {...closeView, zoom: Math.max(map.getZoom(), closeView.zoom)});
      };
      document.getElementById('layers-popover').addEventListener('change', () => this.visibility());
    }

    text(zh, en) {
      return this.app.locale === 'en' ? en : this.app._zh(zh);
    }

    localize() {
      document.getElementById('terrain-quality-label').textContent = this.text('地形精度', 'Terrain detail');
      [['自动', 'Auto'], ['高清', 'High'], ['低精度', 'Low']].forEach(([zh, en], i) => {
        this.quality.options[i].textContent = this.text(zh, en);
      });
      this.retry.textContent = this.text('重试高清', 'Retry high detail');
      const title = this.text('3D 山河', '3D terrain');
      this.host.setAttribute('aria-label', title);
      this.toggle.textContent = this.active ? this.text('返回 2D', 'Back to 2D') : title;
      document.getElementById('terrain-heading').textContent = title;
      document.getElementById('terrain-scale-label').textContent = this.text('高度倍率', 'Height scale');
      document.getElementById('terrain-names-label').textContent = this.text('现代地名', 'Modern names');
      document.getElementById('terrain-road-label').textContent = this.text('古道', 'Ancient roads');
      document.getElementById('terrain-other-label').textContent = this.text('运河、海路与长城', 'Canals, sea routes and walls');
      this.drawRoadSelection();
      const locate = this.text('定位已收录线路', 'Locate a route');
      this.routeList.setAttribute('aria-label', locate);
      this.routeList.replaceChildren(new Option(locate + ' (' + this.ancientRoads.length + ')', ''));
      for (const [kind, zh, en] of [['road','陆路古道','Roads'], ['canal','运河','Canals'],
        ['sea','海路','Sea routes'], ['wall','长城防线','Fortifications']]) {
        const group = document.createElement('optgroup');
        group.label = this.text(zh, en);
        for (const road of this.ancientRoads.filter(r => r.kind === kind)) {
          group.appendChild(new Option(this.routeTitle(road), road.key));
        }
        this.routeList.appendChild(group);
      }
      this.key.firstElementChild.textContent = this.text('海拔（米）', 'Elevation (m)');
      this.updateViewButton();
      if (this.active) this.updateStatus();
    }

    updateViewButton() {
      const tilted = this.map && (this.map.getPitch() > 1 || Math.abs(this.map.getBearing()) > 1);
      this.top.textContent = tilted ? this.text('恢复俯视', 'Reset orientation') : this.text('近看山势', 'Tilt view');
    }

    focusPlace(item) {
      const local = ['city', 'pass', 'gazetteer'].includes(item.kind);
      this.map.jumpTo({center: item.coord, ...(local ? localCamera(this.heightScale) : {zoom: 6, pitch: 44})});
    }

    message(value) {
      this.status.firstElementChild.textContent = value;
      this.retry.hidden = !this.active || !this.ready || this.quality.value === 'regional' || !(this.regional || this.tileError);
      this.status.hidden = !value;
    }

    show(active) {
      this.active = active;
      for (const id of ['go-road','go-ridge']) document.getElementById(id).hidden=!active;
      this.host.hidden = !active;
      this.top.hidden = this.heightControl.hidden = this.tools.hidden = this.key.hidden = true;
      this.frame.classList.toggle('is-terrain-3d', active);
      this.localize();
      this.toggle.setAttribute('aria-pressed', String(active));
    }

    async open() {
      const app = this.app;
      const session = ++this.revision;
      app._cancelCameraAnimation();
      const {x, y, w, h} = app.camera;
      const rect = app._getUnscaledSvgRect();
      const pxPerDegree = Math.min(rect.width / w, rect.height / h) * app.projector.scale;
      const baseZoom = Math.log2(360 * pxPerDegree / 512);
      const closeView = localCamera(this.heightScale);
      const camera = app.camera.zoom >= 4 ? {...closeView, zoom: Math.max(baseZoom, closeView.zoom)}
        : {zoom: baseZoom, pitch: 0, bearing: 0};
      this.regional = this.quality.value === 'regional';
      this.show(true);
      this.message(this.text('正在载入三维地形…', 'Loading terrain…'));
      try {
        await loadRenderer();
        useLocalElevation(maplibregl);
        if (this.revision !== session) return;
        const routeKey = new URLSearchParams(location.search).get('route');
        const initialRoad = !this.initialRouteApplied && this.ancientRoads.find(road => road.key === routeKey);
        const bounds = new maplibregl.LngLatBounds();
        if (initialRoad) {
          for (const segment of initialRoad.segments) for (const coord of segment) bounds.extend(coord);
          this.initialRouteApplied = true;
          this.focusedRoad = initialRoad;
          (initialRoad.kind === 'road' ? this.roadLibrary : this.otherRoutes).checked = true;
        }
        const map = this.map = new maplibregl.Map({
          container: this.host, style: style(this.heightScale, this.regional),
          center: app.projector.toGeo(x + w / 2, y + h / 2),
          ...camera, ...(initialRoad ? {bounds, fitBoundsOptions: {padding: 45, maxZoom: 15}, pitch: 0, bearing: 0} : {}),
          maxPitch: 78, minZoom: 2, maxZoom: 12, renderWorldCopies: false,
          dragRotate: true, pitchWithRotate: true, bearingSnap: 0, fadeDuration: 0,
          attributionControl: {compact: true},
        });
        if(!this.didEnter && !initialRoad){
          map.jumpTo({center:[108.83,35.54],zoom:innerWidth<650?6.95:7.65,pitch:53,bearing:-24});
          this.didEnter=true;
        }
        this.observer = new ResizeObserver(() => map.resize());
        this.observer.observe(this.host);
        this.host.addEventListener('webglcontextlost', this.contextLost = () => {
          this.close(this.text('三维绘图中断，已返回原地图。', '3D rendering stopped. Returned to 2D.'));
        }, true);
        map.on('moveend', () => this.updateViewButton());
        map.on('zoomend', () => this.updateStatus());
        map.on('style.load', () => {
          this.ready = true;
          this.top.hidden = this.heightControl.hidden = this.tools.hidden = this.key.hidden = false;
          this.installRoads();
          this.updateViewButton();
          this.scheduleYear();
          if (!this.regional) this.demTimer = setTimeout(() => {
            if (this.map !== map || this.sawTerrain) return;
            if (this.quality.value === 'auto') this.switchElevation(true);
            else { this.tileError = true; this.updateStatus(); }
          }, 20000);
        });
        map.on('error', event => {
          if (!this.active || this.map !== map) return;
          if (['elevation', 'shading'].includes(event.sourceId) || String(event.error).includes('terrarium')) {
            if (!this.ready || event.sourceId === 'shading') return;
            this.tileError = true;
            this.updateStatus();
          } else if (event.sourceId && event.sourceId === this.historySource) {
            this.yearError = true;
            this.updateStatus();
          } else {
            console.warn('3D 山河', event.error);
          }
        });
        map.on('sourcedata', event => {
          if ((!this.sawTerrain || this.tileError) && event.sourceId === 'elevation' && event.tile?.state === 'loaded') {
            clearTimeout(this.demTimer);
            this.sawTerrain = true;
            this.tileError = false;
            this.updateStatus();
          }
        });
        map.on('idle', () => {
          if (this.sawTerrain && !this.firstViewLoaded) {
            this.firstViewLoaded = true;
            this.updateStatus();
          }
        });
        map.on('click', e => this.inspect(e));

      } catch (error) {
        if (this.revision !== session) return;
        console.warn('3D 山河', error);
        this.close(this.text('三维地形无法启动，已返回原地图。', '3D terrain is unavailable. Returned to 2D.'));
      }
    }

    switchElevation(regional) {
      if (!this.map || !this.active) return;
      this.regional = regional;
      ++this.revision;
      clearTimeout(this.timer);
      clearTimeout(this.demTimer);
      this.historySource = null;
      this.ready = this.firstViewLoaded = this.sawTerrain = this.tileError = false;
      this.map.setStyle(style(this.heightScale, regional), {diff: false});
      this.updateStatus();
    }

    updateStatus() {
      if (this.tileError) this.message(this.regional ? this.text('区域高程暂缺', 'Regional elevation unavailable') : this.text('部分高清高程暂未载入', 'Some high-detail elevation tiles are unavailable'));
      else if (this.yearError) this.message(this.text('历史图层加载失败，请切年重试。', 'History unavailable. Change the year to retry.'));
      else if (this.roadLibrary.checked && this.map?.getZoom() >= nodeDetailZoom) {
        const detail = this.text('近景只显示历史节点，缩小查看示意连线', 'Zoom out to see schematic routes');
        this.message(this.regional ? detail + ' · ' + this.text('区域低精度高程', 'Regional low-resolution terrain') : detail);
      }
      else if (this.regional) this.message(this.text('使用东亚低精度高程', 'Using regional low-resolution terrain'));
      else this.message(this.firstViewLoaded ? '' : this.text('正在载入高程…', 'Loading elevation…'));
    }

    visibility() {
      if (!this.historySource) return;
      const label = document.getElementById('terrain-modern-names').checked ? 'paired' : 'name';
      this.map.setLayoutProperty('place-names', 'text-field', ['get', label]);
      const places = ['all', isKind('place'), placeFilter];
      if (!document.getElementById('chk-corridors').checked) places.push(['!=', ['get', 'priority'], 2]);
      for (const layer of ['places', 'place-names']) this.map.setFilter(layer, places);
      for (const [id, layerIds] of Object.entries(switches)) {
        const value = document.getElementById(id).checked ? 'visible' : 'none';
        for (const layer of layerIds) this.map.setLayoutProperty(layer, 'visibility', layer === 'roads' && this.otherRoutes.checked ? 'none' : value);
      }
    }

    scheduleYear() {
      if (!this.ready) return;
      const revision = ++this.revision;
      const app = this.app, year = app.year, dynasty = app.dynasties[app.dynastyIdx];
      const key = app._resolveSnapKey(dynasty, year);
      this.popup?.remove();
      // Discard the previous year's tile cache before fetching. Late worker
      // replies belong to a detached source and cannot reappear on this map.
      if (this.historySource) {
        for (const layer of historyLayers) this.map.removeLayer(layer.id);
        this.map.removeSource(this.historySource);
        this.historySource = null;
      }
      this.pending = true;
      this.yearError = false;
      this.updateStatus();
      clearTimeout(this.timer);
      this.timer = setTimeout(async () => {
        try {
          const snap = await app._fetchSnapshot(key);
          if (revision !== this.revision) return;
          if (!app.snapshots[key]) throw new Error('Missing snapshot ' + key);
          const data = historyData(app, dynasty, snap, year);
          this.historySource = 'atlas-year-' + revision;
          this.map.addSource(this.historySource, {type: 'geojson', data, tolerance: 0.3});
          for (const layer of historyLayers) this.map.addLayer({...layer, source: this.historySource}, layer.type === 'fill' || layer.type === 'line' ? 'ancient-roads' : undefined);
        } catch (error) {
          if (revision !== this.revision) return;
          this.yearError = true;
          console.warn('3D 山河', error);
        }
        this.pending = false;
        this.visibility();
        this.updateStatus();
      }, 90);
    }

    routeTitle(road) {
      return road.en && this.app.locale === 'en' ? road.en : this.app.corridorTitle(road);
    }

    installRoads() {
      const parts = this.ancientRoads.flatMap(road => road.segments.map((coordinates, part) =>
        feature({type: 'LineString', coordinates}, {key: road.key, part, route: road.kind, detailed: Boolean(road.detailed), schematic: Boolean(road.evidence) && !road.detailed})));
      this.map.addSource('road-library', {type: 'geojson', data: collection(parts), tolerance: 0,
        attribution: '<a href="NOTICE.txt">江山时序 · 资料来源</a>'});
      this.map.addLayer({id: 'ancient-roads', type: 'line', maxzoom: nodeDetailZoom, source: 'road-library', filter: ['all', ['!', ['get', 'schematic']], ['!', ['get', 'detailed']]],
        paint: {'line-color': ['match', ['get', 'route'], 'canal', '#317387', 'sea', '#416cb0', 'wall', '#675b66', '#925422'], 'line-width': 3}});
      this.map.addLayer({id: 'schematic-roads', type: 'line', maxzoom: nodeDetailZoom, source: 'road-library',
        filter: ['==', ['get', 'schematic'], true],
        paint: {'line-color': '#925422', 'line-width': 3, 'line-dasharray': [2, 1]}});
      this.map.addLayer({id: 'detailed-roads', type: 'line', source: 'road-library',
        filter: ['==', ['get', 'detailed'], true], layout: {'line-join': 'round', 'line-cap': 'round'},
        paint: {'line-color': '#925422', 'line-width': 4}});
      const nodes = parts.filter(part => !part.properties.detailed).flatMap(({geometry, properties}) => geometry.coordinates.map((coord, index) =>
        feature(point(coord), {...properties, index})));
      this.map.addSource('road-node-data', {type: 'geojson', data: collection(nodes)});
      this.map.addLayer({id: 'road-nodes', type: 'circle', source: 'road-node-data', minzoom: nodeDetailZoom,
        paint: {'circle-radius': 5, 'circle-color': '#925422', 'circle-stroke-color': '#fff7e8', 'circle-stroke-width': 1.5}});
      this.map.addSource('road-selection', {type: 'geojson', data: collection([]), tolerance: 0});
      this.map.addLayer({id: 'road-highlight', type: 'line', maxzoom: nodeDetailZoom, source: 'road-selection',
        filter: ['==', ['geometry-type'], 'LineString'], layout: {'line-cap': 'round', 'line-join': 'round'},
        paint: {'line-color': '#c23b18', 'line-width': 6}});
      this.map.addLayer({id: 'road-endpoints', type: 'circle', source: 'road-selection',
        filter: ['all', ['==', ['geometry-type'], 'Point'],
          ['step', ['zoom'], true, nodeDetailZoom, ['==', ['get', 'atNode'], true]]], paint: {'circle-radius': 6,
          'circle-color': ['match', ['get', 'end'], 'start', '#245f52', '#c23b18'],
          'circle-stroke-width': 2, 'circle-stroke-color': '#fff7e8'}});
      this.drawRoadSelection();
    }

    pickRoad(e) {
      if (!this.ready || (!this.roadLibrary.checked && !this.otherRoutes.checked) || !this.map.getLayer('ancient-roads')) return false;
      const {x, y} = e.point;
      const hits = this.map.queryRenderedFeatures([[x - 8, y - 8], [x + 8, y + 8]], {layers: ['ancient-roads', 'schematic-roads', 'detailed-roads', 'road-nodes']});
      if (!hits.length) return false;
      // Snap against original, unclipped vertices, even when the endpoints lie in different tiles.
      const pending = this.selection && !this.selection.end ? this.selection : null;
      const candidates = hits.map(({properties}) => {
        const road = this.ancientRoads.find(r => r.key === properties.key);
        const part = properties.part;
        const coords = road.segments[part];
        const k = Math.cos(e.lngLat.lat * Math.PI / 180);
        if (Number.isInteger(properties.index)) {
          const index = properties.index, coord = coords[index];
          const distance = Math.hypot((coord[0] - e.lngLat.lng) * k, coord[1] - e.lngLat.lat);
          return {road, part, snap: {index, coord, distance}};
        }
        let nearest;
        for (let i = 0; i < coords.length - 1; i++) {
          const [lon, lat] = coords[i], [lng2, lat2] = coords[i + 1];
          const dx = (lng2 - lon) * k, dy = lat2 - lat;
          const px = (e.lngLat.lng - lon) * k, py = e.lngLat.lat - lat;
          const t = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy || 1)));
          const distance = Math.hypot(px - t * dx, py - t * dy);
          if (!nearest || distance < nearest.distance) nearest = {distance, index: i + t,
            coord: [lon + t * (lng2 - lon), lat + t * dy]};
        }
        return {road, part, snap: nearest};
      }).sort((a, b) => a.snap.distance - b.snap.distance);
      // Roads share sections near Hanzhong. At an exact overlap prefer the route
      // the presenter located, while keeping other nearby routes clickable.
      const nearest = candidates[0];
      const preferred = candidates.find(c => c.road === this.focusedRoad && c.snap.distance <= nearest.snap.distance + 1e-8);
      const hit = pending ? candidates.find(c => c.road === pending.road && c.part === pending.part) : preferred || nearest;
      if (!hit) {
        this.drawRoadSelection(this.text('请在同一条连续路线点终点', 'Choose the end on the same continuous road'));
        return true;
      }
      this.popup?.remove();
      if (pending) {
        if (Math.abs(pending.start.index - hit.snap.index) < 0.00001) return true;
        pending.end = hit.snap;
      } else {
        this.selection = {road: hit.road, part: hit.part, start: hit.snap, end: null, full: false};
      }
      this.drawRoadSelection();
      return true;
    }

    drawRoadSelection(hint) {
      const selected = this.selection;
      this.roadPanel.hidden = !this.active || !selected;
      const source = this.map?.getSource('road-selection');
      if (!source) return;
      const opacity = selected && !selected.end
        ? ['case', ['==', ['get', 'key'], selected.road.key], 1, 0.32]
        : selected ? 0.32 : 1;
      const visibleKind = ['case', ['==', ['get', 'route'], 'road'], this.roadLibrary.checked, this.otherRoutes.checked];
      this.map.setFilter('ancient-roads', ['all', visibleKind, ['!', ['get', 'schematic']], ['!', ['get', 'detailed']]]);
      this.map.setFilter('schematic-roads', ['all', visibleKind, ['get', 'schematic']]);
      this.map.setFilter('detailed-roads', ['all', visibleKind, ['get', 'detailed']]);
      this.map.setFilter('road-nodes', visibleKind);
      for (const layer of ['ancient-roads', 'schematic-roads', 'detailed-roads']) {
        this.map.setPaintProperty(layer, 'line-opacity', opacity);
      }
      let nodeColor = '#925422';
      if (selected) {
        const inRange = ['all', ['==', ['get', 'key'], selected.road.key]];
        if (!selected.full) {
          const a = selected.start.index, b = selected.end?.index ?? a;
          inRange.push(['==', ['get', 'part'], selected.part], ['>=', ['get', 'index'], Math.min(a, b)],
            ['<=', ['get', 'index'], Math.max(a, b)]);
        }
        nodeColor = ['case', inRange, '#c23b18', '#89755f'];
      }
      this.map.setPaintProperty('road-nodes', 'circle-color', nodeColor);
      this.map.setLayerZoomRange('road-highlight', 0, selected?.road.detailed ? 24 : nodeDetailZoom);
      this.map.setPaintProperty('road-highlight', 'line-dasharray', selected?.road.evidence && !selected.road.detailed ? [2, 1] : null);
      const features = [];
      if (selected) {
        const {road, part, start, end, full} = selected;
        if (full) {
          features.push(feature(lines(road.segments), {}));
        } else {
          features.push(feature(point(start.coord), {end: 'start', atNode: Boolean(road.detailed) || Number.isInteger(start.index)}));
          if (end) {
            const [lo, hi] = [start, end].sort((a, b) => a.index - b.index);
            const middle = road.segments[part].slice(Math.floor(lo.index) + 1, Math.ceil(hi.index));
            features.push(feature({type: 'LineString', coordinates: [lo.coord, ...middle, hi.coord]}, {}),
              feature(point(end.coord), {end: 'finish', atNode: Boolean(road.detailed) || Number.isInteger(end.index)}));
          }
        }
        const years = road.span?.map(y => y === 9999 ? this.text('今', 'present') : this.app.formatYear(y, true)).join('–');
        const state = full ? this.text('全线', 'Full route') : end ? this.text('选段', 'Selected section')
          : this.text('请沿线点终点', 'Choose the endpoint on this road');
        document.getElementById('terrain-road-caption').textContent =
          [this.routeTitle(road), road.kind === 'wall' ? this.text('长城防线', 'Fortification') : '', road.evidence ? this.text(...road.evidence) : years, hint || state].filter(Boolean).join(' · ');
        const citation = document.getElementById('terrain-road-source');
        citation.hidden = !road.source;
        if (road.source) {
          citation.href = road.source;
          citation.textContent = this.text('路线依据', 'Route source');
        }
        this.roadMode.hidden = !end;
        this.roadMode.textContent = full ? this.text('返回选段', 'Show section') : this.text('显示全线', 'Show full route');
        this.roadReset.textContent = this.text('清除选择', 'Clear selection');
      }
      source.setData(collection(features));
    }

    inspect(e) {
      if (this.pickRoad(e)) return;
      if (!this.historySource || this.pending) return;
      const {x, y} = e.point;
      const hits = this.map.queryRenderedFeatures([[x - 4, y - 4], [x + 4, y + 4]],
        {layers: ['place-names', 'places', 'roads', 'realms']});
      const hit = hits.find(f => f.properties.kind === 'place') || hits[0];
      const {name, modern, note, kind} = hit?.properties || {};
      const coord = kind === 'place' ? hit.geometry.coordinates : e.lngLat;
      if (!this.map.transform.isPointOnMapSurface(e.point, this.map.terrain)) return;
      if (!name) { this.popup?.remove(); return; }
      const box = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = name;
      box.appendChild(title);
      for (const text of [modern && this.text('今址 · ', 'Today · ') + modern, note].filter(Boolean)) {
        const p = document.createElement('p'); p.textContent = text; box.appendChild(p);
      }
      if (kind === 'place') {
        const read = document.createElement('button');
        read.textContent = this.text('查看此地沿革', 'Place history');
        read.onclick = () => {
          this.popup.remove();
          this.frame.classList.add('terrain-reading');
          this.app.openGenealogyAt(...hit.geometry.coordinates, name);
        };
        box.appendChild(read);
      }
      this.popup?.remove();
      this.popup = new maplibregl.Popup({maxWidth: '245px'})
        .setLngLat(coord).setDOMContent(box).addTo(this.map);
    }

    close(reason = '') {
      ++this.revision;
      clearTimeout(this.timer);
      clearTimeout(this.demTimer);
      this.observer?.disconnect();
      if (this.contextLost) this.host.removeEventListener('webglcontextlost', this.contextLost, true);
      const map = this.map, app = this.app;
      const center = map?.getCenter(), zoom = map?.getZoom();
      this.ready = this.pending = this.tileError = this.yearError = this.sawTerrain = this.firstViewLoaded = false;
      this.historySource = null;
      this.selection = null;
      this.show(false);
      this.popup?.remove();
      map?.remove();
      this.host.replaceChildren();
      this.map = this.popup = null;
      this.frame.classList.remove('terrain-reading');
      if (center) {
        app._cancelCameraAnimation();
        const rect = app._getUnscaledSvgRect(), ratio = app.camera.h / app.camera.w;
        const scale = 512 * 2 ** zoom / (360 * app.projector.scale);
        const w = Math.max(50, Math.min(1300, Math.min(rect.width, rect.height / ratio) / scale));
        const h = w * ratio, [cx, cy] = app.projector.toScreen(center.lng, center.lat);
        app.camera = {x: cx - w / 2, y: cy - h / 2, w, h, zoom: 1000 / w};
        app._applyCamera(true);
      }
      this.message(reason);
    }
  }

  window.atlasApp.terrainView = new TerrainView(window.atlasApp);
})();
