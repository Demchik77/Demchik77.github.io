(() => {
  const places = [
    { id: 'home', name: 'ЖК «На Партизанской»', latlng: [64.594498, 40.588463], text: 'Дом по адресу ул. Партизанская, 28 к3. Выберите место под картой или нажмите на метку, чтобы узнать, что находится рядом.' },
    { id: 'park', name: 'Детский парк', latlng: [64.594441, 40.585839], text: 'Зелёная зона микрорайона Первых Пятилеток. От дома парк находится в сторону школы № 37, к западу от жилого комплекса.' },
    { id: 'school', name: 'Средняя школа № 37', latlng: [64.593787, 40.586748], text: 'Основной корпус школы находится рядом с детским парком, к юго-западу от жилого комплекса.' },
    { id: 'garden', name: 'Детский сад № 91 «Речецветик»', latlng: [64.595056, 40.588782], text: 'Второе здание детского сада расположено рядом с домом. На карте отмечен этот ближайший к комплексу корпус.' },
    { id: 'culture', name: 'Культурный центр «Северный»', latlng: [64.592863, 40.593908], text: 'Районный культурный центр расположен к юго-востоку от дома. Ориентир на карте поможет найти его среди соседних кварталов.' },
    { id: 'sport', name: 'Физкультурно-спортивный комплекс им. А. Ф. Личутина', latlng: [64.595698, 40.595696], text: 'Спортивный комплекс Северного округа находится к востоку от жилого дома, в том же микрорайоне.' }
  ];
  const surface = document.querySelector('#district-map');
  const previousImage = surface.querySelector('img');
  const buttons = [...document.querySelectorAll('[data-place]')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const cityBounds = L.latLngBounds([[64.3974631, 40.2849384], [64.7730598, 40.8365073]]);
  const regionBounds = L.latLngBounds([[63.94, 39.15], [65.23, 41.98]]);
  const map = L.map(surface, {
    zoomControl: false,
    scrollWheelZoom: false,
    minZoom: 6, maxZoom: 18,
    maxBounds: regionBounds,
    maxBoundsViscosity: 1,
    zoomAnimation: !reducedMotion.matches,
    fadeAnimation: !reducedMotion.matches
  }).fitBounds(regionBounds, {padding:[16, 28], animate:false});
  map.attributionControl.setPrefix(false);
  const archive = new pmtiles.PMTiles(new RegionArchive());
  const basemap = protomapsL.leafletLayer({
    url: archive, flavor: 'light', lang: 'ru', maxDataZoom: 13, noWrap: true,
    attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · <a href="https://protomaps.com" target="_blank" rel="noopener">Protomaps</a>'
  });
  basemap.once('load', () => previousImage.remove());
  basemap.addTo(map);
  const imageBounds = [[64.586, 40.565], [64.605, 40.612]];
  const district = L.imageOverlay('assets/district.svg', imageBounds, {alt:'Улицы, здания и зелёные зоны района'});
  L.control.zoom({position: 'topright', zoomInTitle:'Приблизить', zoomOutTitle:'Отдалить'}).addTo(map);
  L.control.scale({imperial: false, position:'bottomleft'}).addTo(map);

  const pins = new Map();
  const symbols = {
    home: '<path d="m3 11 9-8 9 8M6 10v10h12V10M10 20v-6h4v6"/>',
    park: '<path d="m12 2-6 8h3l-5 6h16l-5-6h3zM12 16v6"/>',
    school: '<path d="m2 8 10-5 10 5-10 5zM6 10v6q6 5 12 0v-6"/>',
    garden: '<circle cx="12" cy="12" r="7"/><path d="M9 13q3 4 6 0M9 10h.1M15 10h.1"/>',
    culture: '<path d="m3 8 9-5 9 5zM5 20h14M7 11v6m5-6v6m5-6v6"/>',
    sport: '<circle cx="12" cy="12" r="9"/><path d="m12 8 4 3-2 5h-4l-2-5zM12 3v5m4 3 5-1m-7 6 3 4m-7-4-3 4m1-9-5-1"/>'
  };
  let selectedId = 'home';
  function updateLayers() {
    const detailed = map.getZoom() >= 15;
    if (map.getZoom() >= 16) district.addTo(map);
    else district.remove();
    for (const [id, marker] of pins) {
      if (id !== 'home' && !detailed) {
        marker.remove();
        continue;
      }
      marker.addTo(map);
      const selected = id === selectedId;
      marker.getElement().classList.toggle('active', selected);
      marker.getElement().setAttribute('aria-pressed', String(selected));
      marker.setZIndexOffset(selected ? 500 : 0);
    }
  }
  function selectPlace(place, move = true) {
    selectedId = place.id;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.place === place.id)));
    document.querySelector('#place-name').textContent = place.name;
    document.querySelector('#place-text').textContent = place.text;
    updateLayers();
    if (move) {
      map.stop();
      map.setView(place.latlng, 17, {animate: !reducedMotion.matches, duration: .45});
    }
  }
  places.forEach(place => {
    const symbol = '<svg viewBox="0 0 24 24" aria-hidden="true">' + symbols[place.id] + '</svg>';
    const marker = L.marker(place.latlng, {
      title: place.name, alt: place.name,
      icon: L.divIcon({className:'district-pin', html:symbol, iconSize:[34,34], iconAnchor:[17,17]})
    }).addTo(map);
    marker.bindTooltip(place.name, {direction:'top', offset:[0,-17]});
    marker.on('click', () => selectPlace(place));
    pins.set(place.id, marker);
  });
  buttons.forEach(button => button.addEventListener('click', () => selectPlace(places.find(place => place.id === button.dataset.place))));
  function overview(bounds) {
    map.stop();
    map.fitBounds(bounds, {padding:[16,28], animate: !reducedMotion.matches});
  }
  map.on('zoomend', updateLayers);
  document.querySelector('[data-map-city]').addEventListener('click', () => overview(cityBounds));
  document.querySelector('[data-map-home]').addEventListener('click', () => selectPlace(places[0]));
  selectPlace(places[0], false);
  if ('ResizeObserver' in window) new ResizeObserver(() => map.invalidateSize({pan:false})).observe(surface);
})();
