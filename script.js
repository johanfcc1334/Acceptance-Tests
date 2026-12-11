// ==========================================================
// 1. NAVEGACIÓN ENTRE SECCIONES DEL MENÚ LATERAL IZQUIERDO
// ==========================================================
const navItems = document.querySelectorAll(".nav-item");
const views = {
  progreso: document.getElementById("view-progreso"),
  mapa: document.getElementById("view-mapa"),
  resultados: document.getElementById("view-resultados"),
  placeholder: document.getElementById("view-placeholder")
};
const placeholderTitle = document.getElementById("placeholderTitle");

const sectionTitles = {
  inicio: "Inicio",
  calculadora: "Calculadora de Huella de carbono"
};

let mapInstance = null;

function switchSection(sectionKey) {
  navItems.forEach((nav) => {
    nav.classList.toggle("active", nav.dataset.section === sectionKey);
  });

  Object.values(views).forEach((v) => v.classList.remove("active"));

  if (sectionKey === "progreso") {
    views.progreso.classList.add("active");
    renderGoalsSection();
  } else if (sectionKey === "mapa") {
    views.mapa.classList.add("active");
    if (mapInstance) {
      setTimeout(() => mapInstance.invalidateSize(), 120);
    }
  } else if (sectionKey === "resultados") {
    views.resultados.classList.add("active");
    renderDashboard(recordSelectEl.value);
  } else {
    placeholderTitle.textContent = sectionTitles[sectionKey] || "Echo-Huella Perú";
    views.placeholder.classList.add("active");
  }
}

navItems.forEach((item) => {
  item.addEventListener("click", (e) => {
    e.preventDefault();
    switchSection(item.dataset.section);
  });
});

document.querySelectorAll("[data-goto]").forEach((btn) => {
  btn.addEventListener("click", () => switchSection(btn.dataset.goto));
});

// ==========================================================
// 2. SECCIÓN: PROGRESO Y METAS
// ==========================================================
let pendingGoals = [
  {
    id: "meta-bici",
    titulo: "Recorrer 50 km en bicicleta",
    categoria: "Movilidad",
    icono: "🚲",
    descripcion: "Usa las ciclovías de Lima (Av. Arequipa o Costa Verde) en lugar de transporte motorizado.",
    actual: 34,
    objetivo: 50,
    unidad: "km",
    paso: 4,
    puntos: 200,
    color: "#2d6a4f"
  },
  {
    id: "meta-metro",
    titulo: "20 viajes en Metro Línea 1 o bus",
    categoria: "Transporte público",
    icono: "🚇",
    descripcion: "Prioriza el transporte público eléctrico o masivo para tus traslados diarios.",
    actual: 15,
    objetivo: 20,
    unidad: "viajes",
    paso: 1,
    puntos: 180,
    color: "#1b8a5a"
  },
  {
    id: "meta-luz",
    titulo: "Reducir consumo eléctrico mensual",
    categoria: "Hogar y Energía",
    icono: "⚡",
    descripcion: "Desconecta cargadores en reposo y aprovecha iluminación natural para ahorrar kWh.",
    actual: 18,
    objetivo: 40,
    unidad: "kWh ahorrados",
    paso: 4,
    puntos: 150,
    color: "#7f4f24"
  },
  {
    id: "meta-reciclaje",
    titulo: "Separar 12 kg de reciclables",
    categoria: "Consumo y Residuos",
    icono: "♻️",
    descripcion: "Clasifica botellas PET, cartón limpio y latas para entregarlos en puntos de acopio.",
    actual: 6,
    objetivo: 12,
    unidad: "kg",
    paso: 2,
    puntos: 140,
    color: "#4a7c59"
  }
];

let completedGoals = [
  {
    id: "comp-1",
    titulo: "Semana sin auto particular",
    descripcion: "7 días seguidos movilizándote a pie, en bicicleta o Metro.",
    fecha: "06 Dic 2026",
    ahorro: "-8.5 kg CO₂e",
    puntos: 250
  },
  {
    id: "comp-2",
    titulo: "Iluminación 100% LED en casa",
    descripcion: "Reemplazo de 6 focos tradicionales por tecnología de bajo consumo.",
    fecha: "28 Nov 2026",
    ahorro: "-12.0 kg CO₂e",
    puntos: 210
  },
  {
    id: "comp-3",
    titulo: "30 días con bolsa reutilizable",
    descripcion: "Cero bolsas plásticas de un solo uso en compras de supermercado.",
    fecha: "19 Nov 2026",
    ahorro: "-3.2 kg CO₂e",
    puntos: 140
  },
  {
    id: "comp-4",
    titulo: "Huella mensual bajo 1,000 PTS.",
    descripcion: "Lograste mantener tu puntaje de octubre en nivel óptimo.",
    fecha: "02 Nov 2026",
    ahorro: "-15.4 kg CO₂e",
    puntos: 180
  }
];

let selectedGoalId = pendingGoals[0].id;
let lastAnimatedPercent = 0;

function animateNumber(el, from, to, suffix = "", duration = 650) {
  const start = performance.now();
  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const val = Math.round(from + (to - from) * eased);
    el.textContent = `${val}${suffix}`;
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function renderSelectedGoalChart() {
  const circleEl = document.getElementById("goalProgressCircle");
  const percentEl = document.getElementById("goalProgressPercent");
  const categoryEl = document.getElementById("selectedGoalCategory");
  const titleEl = document.getElementById("selectedGoalTitle");
  const descEl = document.getElementById("selectedGoalDesc");
  const numbersEl = document.getElementById("selectedGoalNumbers");
  const rewardEl = document.getElementById("selectedGoalReward");
  const addBtn = document.getElementById("addProgressBtn");

  const goal = pendingGoals.find((g) => g.id === selectedGoalId);

  if (!goal) {
    circleEl.style.strokeDasharray = "100 100";
    circleEl.style.stroke = "#1b8a5a";
    percentEl.textContent = "100%";
    categoryEl.textContent = "Completado";
    titleEl.textContent = "¡Todas las metas cumplidas!";
    descEl.textContent = "Has completado todas tus metas activas por ahora.";
    numbersEl.textContent = "100%";
    rewardEl.textContent = "¡Excelente!";
    addBtn.style.display = "none";
    return;
  }

  addBtn.style.display = "inline-block";
  const pct = Math.min(100, Math.round((goal.actual / goal.objetivo) * 100));

  categoryEl.textContent = goal.categoria;
  titleEl.textContent = `${goal.icono} ${goal.titulo}`;
  descEl.textContent = goal.descripcion;
  numbersEl.textContent = `${goal.actual} / ${goal.objetivo} ${goal.unidad}`;
  rewardEl.textContent = `+${goal.puntos} PTS.`;
  addBtn.textContent = `+ Registrar avance (+${goal.paso} ${goal.unidad})`;

  // Animar el círculo SVG en porcentaje
  circleEl.style.stroke = goal.color;
  requestAnimationFrame(() => {
    circleEl.style.strokeDasharray = `${pct} 100`;
  });

  animateNumber(percentEl, lastAnimatedPercent, pct, "%", 650);
  lastAnimatedPercent = pct;
}

function renderGoalsSection() {
  const pendingListEl = document.getElementById("pendingGoalsList");
  const completedGridEl = document.getElementById("completedGoalsGrid");
  const pendingSummaryEl = document.getElementById("summaryPendingCount");
  const completedSummaryEl = document.getElementById("summaryCompletedCount");
  const completedPointsBadgeEl = document.getElementById("completedTotalPointsBadge");

  pendingSummaryEl.textContent = `${pendingGoals.length} por cumplir`;
  completedSummaryEl.textContent = `${completedGoals.length} cumplidas`;

  const totalEarned = completedGoals.reduce((acc, c) => acc + c.puntos, 0);
  completedPointsBadgeEl.textContent = `+${totalEarned} PTS. acumulados`;

  // Render metas por cumplir (superior derecha)
  pendingListEl.innerHTML = "";
  if (pendingGoals.length === 0) {
    pendingListEl.innerHTML = '<p class="goal-detail-desc">No quedan metas pendientes. ¡Buen trabajo!</p>';
  } else {
    pendingGoals.forEach((goal) => {
      const pct = Math.min(100, Math.round((goal.actual / goal.objetivo) * 100));
      const item = document.createElement("div");
      item.className = `pending-goal-item ${goal.id === selectedGoalId ? "selected" : ""}`;
      item.innerHTML = `
        <div class="pending-goal-top">
          <div class="pending-goal-name">
            <span class="goal-emoji">${goal.icono}</span>
            <span>${goal.titulo}</span>
          </div>
          <span class="pending-goal-pct">${pct}%</span>
        </div>
        <div class="mini-progress-bar">
          <div class="mini-progress-fill" style="width: ${pct}%"></div>
        </div>
        <div class="pending-goal-meta">
          <span>${goal.actual} de ${goal.objetivo} ${goal.unidad}</span>
          <span>Recompensa: +${goal.puntos} PTS.</span>
        </div>
      `;

      item.addEventListener("click", () => {
        selectedGoalId = goal.id;
        renderGoalsSection();
      });

      pendingListEl.appendChild(item);
    });
  }

  // Render metas cumplidas (parte inferior)
  completedGridEl.innerHTML = "";
  completedGoals.forEach((comp) => {
    const card = document.createElement("div");
    card.className = "completed-goal-card";
    card.innerHTML = `
      <div class="completed-header">
        <span class="check-pill">✓ Cumplida</span>
        <span class="completed-date">${comp.fecha}</span>
      </div>
      <div class="completed-title">${comp.titulo}</div>
      <p class="completed-desc">${comp.descripcion}</p>
      <div class="completed-footer">
        <span>${comp.ahorro}</span>
        <span>+${comp.puntos} PTS.</span>
      </div>
    `;
    completedGridEl.appendChild(card);
  });

  renderSelectedGoalChart();
}

// Registrar avance en la meta seleccionada y moverla a cumplidas al llegar al 100%
document.getElementById("addProgressBtn").addEventListener("click", () => {
  const idx = pendingGoals.findIndex((g) => g.id === selectedGoalId);
  if (idx === -1) return;

  const goal = pendingGoals[idx];
  goal.actual = Math.min(goal.objetivo, goal.actual + goal.paso);

  if (goal.actual >= goal.objetivo) {
    completedGoals.unshift({
      id: `comp-${Date.now()}`,
      titulo: goal.titulo,
      descripcion: goal.descripcion,
      fecha: "Hoy, 10 Dic 2026",
      ahorro: "Meta lograda",
      puntos: goal.puntos
    });
    pendingGoals.splice(idx, 1);
    selectedGoalId = pendingGoals.length > 0 ? pendingGoals[0].id : null;
  }

  renderGoalsSection();
});

// ==========================================================
// 3. MAPA INTERACTIVO TIPO GOOGLE MAPS (LIMA, PERÚ)
// ==========================================================
const limaLandmarks = {
  kennedy: { name: "Parque Kennedy, Miraflores", coords: [-12.1219, -77.0297] },
  olivar: { name: "Parque El Olivar, San Isidro", coords: [-12.1008, -77.0345] },
  cultura: { name: "Estación La Cultura, Metro Línea 1", coords: [-12.0886, -77.0033] },
  plaza: { name: "Plaza Mayor de Lima", coords: [-12.0464, -77.0428] },
  barranco: { name: "Puente de los Suspiros, Barranco", coords: [-12.1492, -77.0226] },
  marte: { name: "Campo de Marte, Jesús María", coords: [-12.0686, -77.0412] },
  angamos: { name: "Estación Angamos, Surquillo", coords: [-12.1112, -77.0014] },
  ovalogutierrez: { name: "Óvalo Gutiérrez, Miraflores", coords: [-12.1116, -77.0371] },
  aguas: { name: "Circuito Mágico del Agua", coords: [-12.0706, -77.0338] }
};

let routesData = [
  {
    id: "ruta-arequipa",
    nombre: "Ciclovía Av. Arequipa — El Olivar",
    origen: "Parque Kennedy",
    destino: "Campo de Marte",
    modo: "Bicicleta",
    icono: "🚲",
    distancia: "7.4 km",
    tiempo: "24 min",
    co2: "0.0 kg CO₂e",
    ahorro: "Ahorras 1.4 kg CO₂",
    color: "#1b8a5a",
    puntos: [
      [-12.1219, -77.0297],
      [-12.1116, -77.0321],
      [-12.1008, -77.0345],
      [-12.0865, -77.0365],
      [-12.0686, -77.0412]
    ]
  },
  {
    id: "ruta-metro",
    nombre: "Corredor Metro Línea 1",
    origen: "Estación La Cultura",
    destino: "Estación Angamos / Barranco",
    modo: "Transporte Público",
    icono: "🚇",
    distancia: "6.8 km",
    tiempo: "16 min",
    co2: "0.28 kg CO₂e",
    ahorro: "75% menos emisión que auto",
    color: "#1a73e8",
    puntos: [
      [-12.0886, -77.0033],
      [-12.1002, -77.0022],
      [-12.1112, -77.0014],
      [-12.1286, -76.9998],
      [-12.1492, -77.0226]
    ]
  },
  {
    id: "ruta-costaverde",
    nombre: "Ruta Centro — Circuito de Playas",
    origen: "Plaza Mayor de Lima",
    destino: "Puente de los Suspiros",
    modo: "Auto compartido",
    icono: "🚗",
    distancia: "13.2 km",
    tiempo: "34 min",
    co2: "2.1 kg CO₂e",
    ahorro: "Carpooling (-50% por persona)",
    color: "#7f4f24",
    puntos: [
      [-12.0464, -77.0428],
      [-12.0686, -77.0412],
      [-12.1116, -77.0371],
      [-12.1255, -77.0385],
      [-12.1492, -77.0226]
    ]
  }
];

let searchHistory = [
  { id: 1, query: "Ciclovía Av. Arequipa — Miraflores", fecha: "Hoy, 09:40", coords: [-12.108, -77.033] },
  { id: 2, query: "Estación La Cultura — Metro Línea 1", fecha: "Ayer, 18:15", coords: [-12.0886, -77.0033] },
  { id: 3, query: "Parque El Olivar — San Isidro", fecha: "Hace 3 días", coords: [-12.1008, -77.0345] },
  { id: 4, query: "Puente de los Suspiros — Barranco", fecha: "04 Dic 2026", coords: [-12.1492, -77.0226] },
  { id: 5, query: "Plaza Mayor de Lima", fecha: "01 Dic 2026", coords: [-12.0464, -77.0428] }
];

let activeRouteId = routesData[0].id;
let routeLayerGroup = null;
let searchMarker = null;
let travelerMarker = null;
let travelAnimationTimer = null;
let tileLayers = {};
let currentLayerKey = "estandar";

function initMap() {
  if (typeof L === "undefined") {
    document.getElementById("interactiveMap").innerHTML =
      '<div style="padding:40px;text-align:center;">No se pudo cargar el mapa interactivo. Verifica tu conexión a internet para descargar los mosaicos de mapa.</div>';
    return;
  }

  mapInstance = L.map("interactiveMap", { zoomControl: false }).setView([-12.096, -77.025], 13);
  L.control.zoom({ position: "bottomright" }).addTo(mapInstance);

  tileLayers.estandar = L.tileLayer(
    "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
    { attribution: "&copy; OpenStreetMap &copy; CARTO", maxZoom: 19 }
  );

  tileLayers.satelite = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    { attribution: "Tiles &copy; Esri", maxZoom: 19 }
  );

  tileLayers.estandar.addTo(mapInstance);
  routeLayerGroup = L.layerGroup().addTo(mapInstance);

  renderRoutesList();
  renderSearchHistory();
  drawRouteOnMap(routesData[0]);
}

function createPinIcon(label, bgColor) {
  return L.divIcon({
    className: "",
    html: `<div class="custom-pin-marker" style="background:${bgColor}">${label}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -14]
  });
}

function drawRouteOnMap(route) {
  if (!mapInstance || !routeLayerGroup) return;

  activeRouteId = route.id;
  routeLayerGroup.clearLayers();
  if (travelAnimationTimer) {
    clearInterval(travelAnimationTimer);
    travelAnimationTimer = null;
  }

  L.polyline(route.puntos, { color: "#ffffff", weight: 10, opacity: 0.9 }).addTo(routeLayerGroup);
  const mainLine = L.polyline(route.puntos, { color: route.color, weight: 6, opacity: 0.95 }).addTo(routeLayerGroup);

  L.marker(route.puntos[0], { icon: createPinIcon("A", "#2d6a4f") })
    .bindPopup(`<strong>Origen:</strong> ${route.origen}`)
    .addTo(routeLayerGroup);

  L.marker(route.puntos[route.puntos.length - 1], { icon: createPinIcon("B", "#7f4f24") })
    .bindPopup(`<strong>Destino:</strong> ${route.destino}<br><small>${route.distancia} • ${route.tiempo}</small>`)
    .addTo(routeLayerGroup);

  mapInstance.fitBounds(mainLine.getBounds(), { padding: [70, 70] });

  document.getElementById("hudModeBadge").textContent = `${route.icono} ${route.modo}`;
  document.getElementById("hudRouteName").textContent = route.nombre;
  document.getElementById("hudRouteMeta").textContent =
    `${route.distancia} • ${route.tiempo} • ${route.co2} (${route.ahorro})`;

  renderRoutesList();
}

function animateAlongActiveRoute() {
  const route = routesData.find((r) => r.id === activeRouteId);
  if (!route || !mapInstance) return;

  if (travelAnimationTimer) clearInterval(travelAnimationTimer);
  if (travelerMarker) routeLayerGroup.removeLayer(travelerMarker);

  const densePoints = [];
  for (let i = 0; i < route.puntos.length - 1; i++) {
    const [lat1, lng1] = route.puntos[i];
    const [lat2, lng2] = route.puntos[i + 1];
    const steps = 18;
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      densePoints.push([lat1 + (lat2 - lat1) * t, lng1 + (lng2 - lng1) * t]);
    }
  }
  densePoints.push(route.puntos[route.puntos.length - 1]);

  travelerMarker = L.marker(densePoints[0], {
    icon: createPinIcon(route.icono, route.color)
  }).addTo(routeLayerGroup);

  let idx = 0;
  travelAnimationTimer = setInterval(() => {
    idx++;
    if (idx >= densePoints.length) {
      clearInterval(travelAnimationTimer);
      travelAnimationTimer = null;
      return;
    }
    travelerMarker.setLatLng(densePoints[idx]);
  }, 45);
}

function renderRoutesList() {
  const container = document.getElementById("routesList");
  const pill = document.getElementById("routesCountPill");
  pill.textContent = `${routesData.length} rutas`;
  container.innerHTML = "";

  routesData.forEach((route) => {
    const card = document.createElement("div");
    card.className = `route-card ${route.id === activeRouteId ? "active" : ""}`;
    card.style.borderLeftColor = route.color;
    card.innerHTML = `
      <div class="route-card-top">
        <span class="route-card-title">${route.icono} ${route.nombre}</span>
        <span class="route-card-time">${route.tiempo}</span>
      </div>
      <div class="route-card-sub">${route.origen} → ${route.destino} • ${route.distancia}</div>
      <span class="route-card-eco">${route.co2} · ${route.ahorro}</span>
    `;
    card.addEventListener("click", () => drawRouteOnMap(route));
    container.appendChild(card);
  });
}

function focusPlaceOnMap(name, coords) {
  if (!mapInstance) return;
  if (searchMarker) mapInstance.removeLayer(searchMarker);

  searchMarker = L.marker(coords, {
    icon: createPinIcon("📍", "#1a73e8")
  })
    .addTo(mapInstance)
    .bindPopup(`<strong>${name}</strong><br><small>Ubicación en Lima, Perú</small>`)
    .openPopup();

  mapInstance.flyTo(coords, 15, { duration: 1.0 });
}

function renderSearchHistory() {
  const listEl = document.getElementById("searchHistoryList");
  listEl.innerHTML = "";

  if (searchHistory.length === 0) {
    listEl.innerHTML = '<li class="history-empty">No hay búsquedas recientes.</li>';
    return;
  }

  searchHistory.forEach((item) => {
    const li = document.createElement("li");
    li.className = "history-item";
    li.innerHTML = `
      <div class="history-main">
        <span class="history-icon" aria-hidden="true">🕒</span>
        <div class="history-text">
          <span class="history-place">${item.query}</span>
          <span class="history-meta">${item.fecha}</span>
        </div>
      </div>
      <button type="button" class="history-delete" title="Eliminar del historial" aria-label="Eliminar">✕</button>
    `;

    li.querySelector(".history-main").addEventListener("click", () => {
      focusPlaceOnMap(item.query, item.coords);
    });

    li.querySelector(".history-delete").addEventListener("click", (e) => {
      e.stopPropagation();
      searchHistory = searchHistory.filter((h) => h.id !== item.id);
      renderSearchHistory();
    });

    listEl.appendChild(li);
  });
}

document.getElementById("mapSearchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const inputEl = document.getElementById("mapSearchInput");
  const query = inputEl.value.trim();
  if (!query) return;

  const lower = query.toLowerCase();
  const matchedKey = Object.keys(limaLandmarks).find(
    (k) => limaLandmarks[k].name.toLowerCase().includes(lower) || lower.includes(k)
  );

  const coords = matchedKey
    ? limaLandmarks[matchedKey].coords
    : [-12.09 + (Math.random() - 0.5) * 0.05, -77.03 + (Math.random() - 0.5) * 0.04];

  searchHistory.unshift({ id: Date.now(), query, fecha: "Ahora mismo", coords });
  if (searchHistory.length > 8) searchHistory.pop();

  renderSearchHistory();
  focusPlaceOnMap(query, coords);
  inputEl.value = "";
});

document.getElementById("customRouteForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const originKey = document.getElementById("originSelect").value;
  const destKey = document.getElementById("destSelect").value;
  const modeVal = document.querySelector('input[name="transportMode"]:checked').value;

  if (originKey === destKey) {
    alert("Selecciona un punto de origen y destino distintos para trazar la ruta.");
    return;
  }

  const origin = limaLandmarks[originKey];
  const dest = limaLandmarks[destKey];
  const midPoint = [
    (origin.coords[0] + dest.coords[0]) / 2 + 0.004,
    (origin.coords[1] + dest.coords[1]) / 2 - 0.003
  ];

  const dLat = (dest.coords[0] - origin.coords[0]) * 111;
  const dLng = (dest.coords[1] - origin.coords[1]) * 108;
  const distKm = Math.max(1.2, Math.sqrt(dLat * dLat + dLng * dLng) * 1.22);

  const modeConfig = {
    bici: { label: "Bicicleta", icon: "🚲", speed: 18, factor: 0, color: "#1b8a5a", ahorro: "0 emisiones directas" },
    metro: { label: "Metro / Bus", icon: "🚇", speed: 28, factor: 0.045, color: "#1a73e8", ahorro: "Transporte público eco" },
    auto: { label: "Auto", icon: "🚗", speed: 22, factor: 0.17, color: "#7f4f24", ahorro: "Considera usar bici o metro" }
  }[modeVal];

  const minutes = Math.round((distKm / modeConfig.speed) * 60);
  const co2 = (distKm * modeConfig.factor).toFixed(2);

  const customRoute = {
    id: `custom-${Date.now()}`,
    nombre: `${origin.name.split(",")[0]} → ${dest.name.split(",")[0]}`,
    origen: origin.name.split(",")[0],
    destino: dest.name.split(",")[0],
    modo: modeConfig.label,
    icono: modeConfig.icon,
    distancia: `${distKm.toFixed(1)} km`,
    tiempo: `${minutes} min`,
    co2: `${co2} kg CO₂e`,
    ahorro: modeConfig.ahorro,
    color: modeConfig.color,
    puntos: [origin.coords, midPoint, dest.coords]
  };

  routesData.unshift(customRoute);
  if (routesData.length > 5) routesData.pop();
  drawRouteOnMap(customRoute);
});

document.querySelectorAll("[data-layer]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const layerKey = btn.dataset.layer;
    if (!mapInstance || layerKey === currentLayerKey) return;

    mapInstance.removeLayer(tileLayers[currentLayerKey]);
    tileLayers[layerKey].addTo(mapInstance);
    currentLayerKey = layerKey;

    document.querySelectorAll("[data-layer]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
  });
});

document.getElementById("centerLimaBtn").addEventListener("click", () => {
  if (mapInstance) mapInstance.flyTo([-12.096, -77.025], 13, { duration: 0.9 });
});

document.getElementById("animateRouteBtn").addEventListener("click", animateAlongActiveRoute);

document.getElementById("clearHistoryBtn").addEventListener("click", () => {
  searchHistory = [];
  renderSearchHistory();
});

// ==========================================================
// 4. RESULTADOS ANTERIORES (Gráficos, Tabla y 1200 PTS.)
// ==========================================================
const datasets = {
  actual: {
    puntosTotales: 1200,
    nivel: "Nivel Moderado",
    categorias: [
      { nombre: "Hogar y Energía", actividad: "Consumo eléctrico y gas doméstico", kgCO2: 300, puntos: 380, color: "#9aa89f" },
      { nombre: "Transporte", actividad: "Traslados diarios en vehículo y bus", kgCO2: 425, puntos: 540, color: "#2d6a4f" },
      { nombre: "Consumo y Residuos", actividad: "Alimentación, compras y reciclaje", kgCO2: 220, puntos: 280, color: "#7f4f24" }
    ]
  },
  noviembre: {
    puntosTotales: 1450,
    nivel: "Nivel Alto",
    categorias: [
      { nombre: "Hogar y Energía", actividad: "Uso intensivo de termas y electrodomésticos", kgCO2: 360, puntos: 450, color: "#9aa89f" },
      { nombre: "Transporte", actividad: "Mayor frecuencia de viajes particulares", kgCO2: 520, puntos: 650, color: "#2d6a4f" },
      { nombre: "Consumo y Residuos", actividad: "Menor separación de residuos orgánicos", kgCO2: 280, puntos: 350, color: "#7f4f24" }
    ]
  },
  octubre: {
    puntosTotales: 980,
    nivel: "Nivel Bajo (Óptimo)",
    categorias: [
      { nombre: "Hogar y Energía", actividad: "Iluminación LED y bajo consumo", kgCO2: 240, puntos: 300, color: "#9aa89f" },
      { nombre: "Transporte", actividad: "Uso frecuente de bicicleta y Metro", kgCO2: 350, puntos: 440, color: "#2d6a4f" },
      { nombre: "Consumo y Residuos", actividad: "Compra local y compostaje", kgCO2: 190, puntos: 240, color: "#7f4f24" }
    ]
  }
};

const barChartEl = document.getElementById("barChart");
const donutLegendEl = document.getElementById("donutLegend");
const donutTotalKgEl = document.getElementById("donutTotalKg");
const tableBodyEl = document.getElementById("resultsTableBody");
const pointsCounterEl = document.getElementById("pointsCounter");
const statusBadgeEl = document.getElementById("statusBadge");
const recordSelectEl = document.getElementById("recordSelect");
const replayBtnEl = document.getElementById("replayBtn");

function renderDashboard(key) {
  const data = datasets[key];
  const totalKg = data.categorias.reduce((acc, item) => acc + item.kgCO2, 0);
  const maxKg = Math.max(...data.categorias.map((item) => item.kgCO2));

  statusBadgeEl.textContent = data.nivel;

  barChartEl.innerHTML = "";
  data.categorias.forEach((cat) => {
    const heightPercent = Math.round((cat.kgCO2 / maxKg) * 85);
    const group = document.createElement("div");
    group.className = "bar-group";
    group.innerHTML = `
      <span class="bar-value">${cat.kgCO2} kg</span>
      <div class="bar-rect" style="background-color: ${cat.color};" title="${cat.nombre}: ${cat.kgCO2} kg CO₂e"></div>
      <span class="bar-label">${cat.nombre}</span>
    `;
    barChartEl.appendChild(group);

    requestAnimationFrame(() => {
      setTimeout(() => {
        group.querySelector(".bar-rect").style.height = `${heightPercent}%`;
        group.querySelector(".bar-value").classList.add("visible");
      }, 60);
    });
  });

  const segments = [
    document.querySelector(".seg-1"),
    document.querySelector(".seg-2"),
    document.querySelector(".seg-3")
  ];

  segments.forEach((seg) => {
    seg.style.strokeDasharray = "0 100";
    seg.style.strokeDashoffset = "0";
  });

  donutLegendEl.innerHTML = "";
  let accumulatedPercent = 0;
  const segOrder = [data.categorias[1], data.categorias[0], data.categorias[2]];

  segOrder.forEach((cat, index) => {
    const percent = (cat.kgCO2 / totalKg) * 100;
    const offset = -accumulatedPercent;
    accumulatedPercent += percent;

    setTimeout(() => {
      segments[index].style.stroke = cat.color;
      segments[index].style.strokeDasharray = `${percent.toFixed(2)} 100`;
      segments[index].style.strokeDashoffset = offset.toFixed(2);
    }, 100);

    const li = document.createElement("li");
    li.className = "legend-item";
    li.innerHTML = `
      <span class="legend-dot" style="background-color: ${cat.color};"></span>
      <span><strong>${cat.nombre}:</strong> ${percent.toFixed(1)}%</span>
    `;
    donutLegendEl.appendChild(li);
  });

  animateNumber(donutTotalKgEl, 0, totalKg, "", 900);

  tableBodyEl.innerHTML = "";
  data.categorias.forEach((cat) => {
    const percent = ((cat.kgCO2 / totalKg) * 100).toFixed(1);
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><strong>${cat.nombre}</strong></td>
      <td>${cat.actividad}</td>
      <td>${cat.kgCO2} kg</td>
      <td>${percent}%</td>
      <td class="pts-cell">${cat.puntos} PTS.</td>
    `;
    tableBodyEl.appendChild(row);
  });

  animateNumber(pointsCounterEl, 0, data.puntosTotales, "", 1100);
}

recordSelectEl.addEventListener("change", (e) => renderDashboard(e.target.value));
replayBtnEl.addEventListener("click", () => renderDashboard(recordSelectEl.value));

// Inicializar todas las secciones al cargar
document.addEventListener("DOMContentLoaded", () => {
  renderGoalsSection();
  initMap();
  renderDashboard("actual");
});
