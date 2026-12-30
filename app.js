let dataStore = null;
let map;
let markersLayer;
let activeFilter = "all";

function gmapsLink(lat, lng, label) {
  const q = encodeURIComponent(`${label} ${lat},${lng}`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

function renderPlaces() {
  const listEl = document.getElementById("place-list");
  markersLayer.clearLayers();
  listEl.innerHTML = "";

  const filtered = dataStore.places.filter(
    (p) => activeFilter === "all" || p.category === activeFilter
  );

  filtered.forEach((p) => {
    L.marker([p.lat, p.lng]).bindPopup(`<b>${p.name}</b><br>${p.area}`).addTo(markersLayer);

    const card = document.createElement("div");
    card.className = "item";
    card.innerHTML = `
      <strong>${p.name}</strong>
      <div><small>${p.area} · ${p.category}</small></div>
      <p>${p.note}</p>
      <a href="${gmapsLink(p.lat, p.lng, p.name)}" target="_blank" rel="noopener">Buka di Google Maps</a>
    `;
    listEl.appendChild(card);
  });
}

function renderOnlineCourses() {
  const el = document.getElementById("online-list");
  el.innerHTML = dataStore.onlineCourses.map((c) => `
    <div class="item">
      <strong>${c.name}</strong>
      <div><small>${c.tag} · ${c.priceRange}</small></div>
      <p>${c.focus}</p>
    </div>
  `).join("");
}

function renderLaptops() {
  const major = document.getElementById("major-filter").value;
  const budget = document.getElementById("budget-filter").value;
  const el = document.getElementById("laptop-list");

  const filtered = dataStore.laptops.filter((l) => {
    const okMajor = major === "all" || l.major === major;
    const okBudget = budget === "all" || l.budget === budget;
    return okMajor && okBudget;
  });

  el.innerHTML = filtered.map((l) => `
    <div class="item">
      <strong>${l.model}</strong>
      <div><small>Budget Rp${l.budget} jt · ${l.specs}</small></div>
      <p>${l.reason}</p>
    </div>
  `).join("") || `<p>Tidak ada laptop yang cocok dengan filter ini.</p>`;
}

async function init() {
  const res = await fetch("data.json");
  dataStore = await res.json();

  map = L.map("map").setView(
    [dataStore.defaultCenter.lat, dataStore.defaultCenter.lng],
    dataStore.defaultCenter.zoom
  );
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(map);
  markersLayer = L.layerGroup().addTo(map);

  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.filter;
      renderPlaces();
    });
  });

  document.getElementById("btn-lokasi").addEventListener("click", () => {
    if (!navigator.geolocation) return alert("Browser tidak mendukung geolokasi.");
    navigator.geolocation.getCurrentPosition(
      (pos) => map.setView([pos.coords.latitude, pos.coords.longitude], 13),
      () => alert("Izin lokasi ditolak; peta tetap pakai pusat default.")
    );
  });

  document.getElementById("major-filter").addEventListener("change", renderLaptops);
  document.getElementById("budget-filter").addEventListener("change", renderLaptops);

  renderPlaces();
  renderOnlineCourses();
  renderLaptops();
}

init();