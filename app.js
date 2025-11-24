
const locationTitle = document.getElementById("location-title");
const newsContainer = document.getElementById("news-container");
const refreshBtn = document.getElementById("refresh");
const coordinatesText = document.getElementById("coordinates");

let map;

document.addEventListener("DOMContentLoaded", loadNews);
refreshBtn.addEventListener("click", loadNews);

async function loadNews() {
  locationTitle.textContent = "Определяем ваше местоположение...";
  newsContainer.innerHTML = "";
  coordinatesText.textContent = "";

  let countryCode = "DEFAULT";
  let cityName = "";
  let latitude = null;
  let longitude = null;

  try {
    const coords = await GeoLocation.getPosition();
    latitude = coords.latitude;
    longitude = coords.longitude;

    const region = await GeoLocation.getRegion(latitude, longitude);
    if (region && region.country) {
      countryCode = region.country;
      cityName = region.city;
    }

    showMap(latitude, longitude); 
    coordinatesText.textContent = `Широта: ${latitude.toFixed(5)}, Долгота: ${longitude.toFixed(5)}`;

  } catch (err) {
    console.warn("Геолокация не доступна:", err);
    coordinatesText.textContent = "Координаты недоступны";
  }

  locationTitle.textContent =
    cityName ? `Новости для: ${cityName}, ${countryCode}` : "Показываем мировые новости";

  showNewsByCountry(countryCode);
}

async function showNewsByCountry(code) {
  try {
    const res = await fetch("news.json");
    const data = await res.json();
    const news = data[code] || data["DEFAULT"];

    newsContainer.innerHTML = "";

    news.forEach(item => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <img src="${item.image}" alt="${item.title}">
        <div class="card-content">
          <h3>${item.title}</h3>
          <p>${item.description}</p>
          <a href="${item.link}" target="_blank">Читать полностью</a>
        </div>
      `;
      newsContainer.appendChild(card);
    });
  } catch (err) {
    newsContainer.innerHTML = "<p>Не удалось загрузить новости.</p>";
    console.error(err);
  }
}


function showMap(lat, lon) {
  if (!lat || !lon) return;

  
  if (map) {
    map.setView([lat, lon], 13);
    return;
  }

  map = L.map('map').setView([lat, lon], 13);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap'
  }).addTo(map);

  L.marker([lat, lon]).addTo(map)
    .bindPopup("Вы здесь")
    .openPopup();
}
