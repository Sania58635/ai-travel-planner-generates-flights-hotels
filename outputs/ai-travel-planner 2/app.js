const form = document.querySelector("#tripForm");
const emptyState = document.querySelector("#emptyState");
const loadingState = document.querySelector("#loadingState");
const planOutput = document.querySelector("#planOutput");
const tripBadge = document.querySelector("#tripBadge");
const tripTitle = document.querySelector("#tripTitle");
const flightSummary = document.querySelector("#flightSummary");
const hotelSummary = document.querySelector("#hotelSummary");
const budgetSummary = document.querySelector("#budgetSummary");
const weatherSummary = document.querySelector("#weatherSummary");
const flightsList = document.querySelector("#flightsList");
const hotelsList = document.querySelector("#hotelsList");
const activitiesList = document.querySelector("#activitiesList");
const budgetList = document.querySelector("#budgetList");
const weatherList = document.querySelector("#weatherList");
const mapsList = document.querySelector("#mapsList");
const flightSearchLink = document.querySelector("#flightSearchLink");
const hotelSearchLink = document.querySelector("#hotelSearchLink");
const mapSearchLink = document.querySelector("#mapSearchLink");
const saveTripButton = document.querySelector("#saveTrip");
const downloadTripButton = document.querySelector("#downloadTrip");
const printTripButton = document.querySelector("#printTrip");

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

let currentPlan = null;

const styleProfiles = {
  budget: { flight: 0.82, hotel: 0.72, food: 45, activities: 38, label: "Budget" },
  balanced: { flight: 1, hotel: 1, food: 70, activities: 62, label: "Balanced" },
  comfort: { flight: 1.22, hotel: 1.38, food: 105, activities: 95, label: "Comfort" },
  luxury: { flight: 1.72, hotel: 2.4, food: 180, activities: 160, label: "Luxury" },
};

const interestActivities = {
  food: [
    "guided market tasting and neighborhood food walk",
    "dinner reservation in a locally loved district",
    "hands-on cooking or coffee workshop",
  ],
  culture: [
    "museum visit with time for the surrounding historic quarter",
    "architecture walk through the old city",
    "live performance or gallery evening",
  ],
  nature: [
    "half-day scenic trail, garden, or waterfront route",
    "sunrise viewpoint and relaxed picnic stop",
    "bike ride through a park or coastal path",
  ],
  shopping: [
    "independent boutiques and design stores",
    "artisan market visit with souvenir time",
    "department store or concept shop loop",
  ],
  nightlife: [
    "cocktail bar crawl in a lively neighborhood",
    "late dinner followed by a music venue",
    "rooftop sunset drinks",
  ],
  family: [
    "interactive museum or aquarium visit",
    "easy park afternoon with snack stops",
    "low-stress landmark route with short walks",
  ],
};

const weatherCodes = {
  0: "Clear",
  1: "Mostly clear",
  2: "Partly cloudy",
  3: "Cloudy",
  45: "Foggy",
  48: "Rime fog",
  51: "Light drizzle",
  53: "Drizzle",
  55: "Heavy drizzle",
  61: "Light rain",
  63: "Rain",
  65: "Heavy rain",
  71: "Light snow",
  73: "Snow",
  75: "Heavy snow",
  80: "Rain showers",
  81: "Showers",
  82: "Heavy showers",
  95: "Thunderstorm",
};

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function dateISO(date) {
  return date.toISOString().slice(0, 10);
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${dateString}T12:00:00`));
}

function daysBetween(start, end) {
  const startDate = new Date(`${start}T12:00:00`);
  const endDate = new Date(`${end}T12:00:00`);
  const diff = Math.round((endDate - startDate) / 86400000);
  return Math.max(diff, 1);
}

function seededNumber(text) {
  return [...text].reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

function setDefaultDates() {
  const start = addDays(new Date(), 30);
  document.querySelector("#startDate").value = dateISO(start);
  document.querySelector("#endDate").value = dateISO(addDays(start, 5));
  document.querySelector("#startDate").min = todayISO();
  document.querySelector("#endDate").min = todayISO();
}

function collectFormData() {
  const formData = new FormData(form);
  return {
    origin: formData.get("origin").trim(),
    destination: formData.get("destination").trim(),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    travelers: Number(formData.get("travelers")),
    style: formData.get("style"),
    interests: formData.getAll("interests"),
  };
}

function validateTrip(trip) {
  if (new Date(trip.endDate) <= new Date(trip.startDate)) {
    throw new Error("End date must be after the start date.");
  }
}

function generateFlights(trip, nights) {
  const seed = seededNumber(`${trip.origin}-${trip.destination}`);
  const base = 180 + (seed % 620) + nights * 14;
  const profile = styleProfiles[trip.style];
  const airlines = ["SkyBridge Air", "Northstar", "Atlas Jet"];
  const stops = ["Nonstop", "1 stop", "Flexible fare"];

  return airlines.map((airline, index) => {
    const price = Math.round((base + index * 76) * profile.flight) * trip.travelers;
    return {
      airline,
      route: `${trip.origin} to ${trip.destination}`,
      details: `${stops[index]} round trip, ${trip.travelers} traveler${trip.travelers > 1 ? "s" : ""}`,
      duration: `${5 + ((seed + index) % 8)}h ${20 + index * 10}m estimated`,
      price,
    };
  });
}

function generateHotels(trip, nights) {
  const seed = seededNumber(trip.destination);
  const profile = styleProfiles[trip.style];
  const names = [
    `${trip.destination} Central Hotel`,
    `The Local House ${trip.destination}`,
    `${trip.destination} Garden Suites`,
  ];
  const areas = ["Central district", "Food and culture quarter", "Quiet residential area"];

  return names.map((name, index) => {
    const nightly = Math.round((88 + (seed % 80) + index * 38) * profile.hotel);
    return {
      name,
      area: areas[index],
      details: `${nights} night${nights > 1 ? "s" : ""}, breakfast ${index === 2 ? "included" : "available"}`,
      rating: `${(4.2 + index * 0.2).toFixed(1)} / 5`,
      price: nightly * nights,
    };
  });
}

function generateActivities(trip, nights) {
  const chosen = trip.interests.length ? trip.interests : ["food", "culture"];
  const days = Math.min(nights + 1, 10);

  return Array.from({ length: days }, (_, index) => {
    const interest = chosen[index % chosen.length];
    const options = interestActivities[interest] || interestActivities.culture;
    const activity = options[index % options.length];
    return {
      day: index + 1,
      date: formatDate(dateISO(addDays(new Date(`${trip.startDate}T12:00:00`), index))),
      title: `Day ${index + 1}: ${capitalize(interest)} in ${trip.destination}`,
      plan: `Start with a relaxed local breakfast, spend the main block on a ${activity}, then leave the evening flexible for wandering near your hotel.`,
    };
  });
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

function generateBudget(trip, nights, flights, hotels) {
  const profile = styleProfiles[trip.style];
  const selectedFlight = flights[1];
  const selectedHotel = hotels[1];
  const food = profile.food * trip.travelers * (nights + 1);
  const activities = profile.activities * trip.travelers * (nights + 1);
  const localTransport = Math.round(24 * trip.travelers * (nights + 1) * profile.flight);
  const buffer = Math.round((selectedFlight.price + selectedHotel.price + food + activities) * 0.1);

  return [
    { label: "Flights", value: selectedFlight.price },
    { label: "Hotel", value: selectedHotel.price },
    { label: "Food", value: food },
    { label: "Activities", value: activities },
    { label: "Local transport", value: localTransport },
    { label: "Trip buffer", value: buffer },
  ];
}

async function fetchWeather(destination, startDate, endDate) {
  try {
    const geoUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
    geoUrl.searchParams.set("name", destination);
    geoUrl.searchParams.set("count", "1");
    geoUrl.searchParams.set("language", "en");
    geoUrl.searchParams.set("format", "json");

    const geoResponse = await fetch(geoUrl);
    if (!geoResponse.ok) throw new Error("Unable to geocode destination.");
    const geo = await geoResponse.json();
    const place = geo.results?.[0];
    if (!place) throw new Error("Destination not found.");

    const forecastUrl = new URL("https://api.open-meteo.com/v1/forecast");
    forecastUrl.searchParams.set("latitude", place.latitude);
    forecastUrl.searchParams.set("longitude", place.longitude);
    forecastUrl.searchParams.set("daily", "weather_code,temperature_2m_max,temperature_2m_min");
    forecastUrl.searchParams.set("temperature_unit", "fahrenheit");
    forecastUrl.searchParams.set("timezone", "auto");
    forecastUrl.searchParams.set("start_date", startDate);
    forecastUrl.searchParams.set("end_date", endDate);

    const forecastResponse = await fetch(forecastUrl);
    if (!forecastResponse.ok) throw new Error("Unable to fetch weather.");
    const forecast = await forecastResponse.json();

    return forecast.daily.time.map((date, index) => ({
      date: formatDate(date),
      condition: weatherCodes[forecast.daily.weather_code[index]] || "Forecast",
      high: Math.round(forecast.daily.temperature_2m_max[index]),
      low: Math.round(forecast.daily.temperature_2m_min[index]),
      source: "Open-Meteo",
    }));
  } catch (error) {
    return fallbackWeather(destination, startDate, endDate);
  }
}

function fallbackWeather(destination, startDate, endDate) {
  const nights = daysBetween(startDate, endDate);
  const seed = seededNumber(destination);
  const base = 58 + (seed % 22);
  const conditions = ["Partly cloudy", "Sunny", "Mild", "Light breeze", "Chance of rain"];

  return Array.from({ length: Math.min(nights + 1, 7) }, (_, index) => ({
    date: formatDate(dateISO(addDays(new Date(`${startDate}T12:00:00`), index))),
    condition: conditions[(seed + index) % conditions.length],
    high: base + (index % 5),
    low: base - 10 - (index % 3),
    source: "Estimated",
  }));
}

function buildLinks(trip) {
  const route = encodeURIComponent(`${trip.origin} to ${trip.destination}`);
  const destination = encodeURIComponent(trip.destination);
  return {
    flights: `https://www.google.com/travel/flights?q=${route}`,
    hotels: `https://www.google.com/travel/hotels/${destination}`,
    maps: `https://www.openstreetmap.org/search?query=${destination}`,
    restaurants: `https://www.google.com/maps/search/restaurants+in+${destination}`,
    attractions: `https://www.google.com/maps/search/things+to+do+in+${destination}`,
    transit: `https://www.google.com/maps/search/public+transport+in+${destination}`,
  };
}

function renderPlan(plan) {
  currentPlan = plan;
  const total = plan.budget.reduce((sum, item) => sum + item.value, 0);
  const bestWeather = plan.weather[0];

  tripBadge.textContent = `${formatDate(plan.trip.startDate)} to ${formatDate(plan.trip.endDate)} · ${plan.trip.travelers} traveler${plan.trip.travelers > 1 ? "s" : ""}`;
  tripTitle.textContent = `${plan.trip.destination} from ${plan.trip.origin}`;
  flightSummary.textContent = currency.format(plan.flights[1].price);
  hotelSummary.textContent = currency.format(plan.hotels[1].price);
  budgetSummary.textContent = currency.format(total);
  weatherSummary.textContent = bestWeather ? `${bestWeather.high}° ${bestWeather.condition}` : "Unavailable";

  flightSearchLink.href = plan.links.flights;
  hotelSearchLink.href = plan.links.hotels;
  mapSearchLink.href = plan.links.maps;

  flightsList.innerHTML = plan.flights.map(renderFlight).join("");
  hotelsList.innerHTML = plan.hotels.map(renderHotel).join("");
  activitiesList.innerHTML = plan.activities.map(renderActivity).join("");
  budgetList.innerHTML = plan.budget.map(renderBudgetRow).join("");
  weatherList.innerHTML = plan.weather.map(renderWeatherRow).join("");
  mapsList.innerHTML = renderMaps(plan);
}

function renderFlight(flight) {
  return `
    <article class="result-card">
      <h4>${escapeHtml(flight.airline)}</h4>
      <p>${escapeHtml(flight.route)}. ${escapeHtml(flight.details)}.</p>
      <div class="meta-row">
        <span class="pill">${escapeHtml(flight.duration)}</span>
        <span class="pill">${currency.format(flight.price)}</span>
      </div>
    </article>
  `;
}

function renderHotel(hotel) {
  return `
    <article class="result-card">
      <h4>${escapeHtml(hotel.name)}</h4>
      <p>${escapeHtml(hotel.area)}. ${escapeHtml(hotel.details)}.</p>
      <div class="meta-row">
        <span class="pill">${escapeHtml(hotel.rating)}</span>
        <span class="pill">${currency.format(hotel.price)}</span>
      </div>
    </article>
  `;
}

function renderActivity(activity) {
  return `
    <article class="itinerary-day">
      <h4>${escapeHtml(activity.title)}</h4>
      <p><strong>${escapeHtml(activity.date)}</strong> · ${escapeHtml(activity.plan)}</p>
    </article>
  `;
}

function renderBudgetRow(item) {
  return `
    <div class="budget-row">
      <span>${escapeHtml(item.label)}</span>
      <strong>${currency.format(item.value)}</strong>
    </div>
  `;
}

function renderWeatherRow(day) {
  return `
    <div class="weather-row">
      <span>${escapeHtml(day.date)} · ${escapeHtml(day.condition)}</span>
      <strong>${day.high}° / ${day.low}°</strong>
    </div>
  `;
}

function renderMaps(plan) {
  const cards = [
    ["Destination map", "Explore neighborhoods, landmarks, and saved places.", plan.links.maps],
    ["Restaurants", "Open nearby food options for your destination.", plan.links.restaurants],
    ["Transit", "Check stations, public transport, and airport connections.", plan.links.transit],
  ];

  return cards
    .map(
      ([title, description, href]) => `
        <article class="map-card">
          <div>
            <h4>${escapeHtml(title)}</h4>
            <p>${escapeHtml(description)}</p>
          </div>
          <a href="${href}" target="_blank" rel="noreferrer">Open</a>
        </article>
      `,
    )
    .join("");
}

async function generatePlan(trip) {
  const nights = daysBetween(trip.startDate, trip.endDate);
  const flights = generateFlights(trip, nights);
  const hotels = generateHotels(trip, nights);
  const activities = generateActivities(trip, nights);
  const budget = generateBudget(trip, nights, flights, hotels);
  const links = buildLinks(trip);
  const weather = await fetchWeather(trip.destination, trip.startDate, trip.endDate);

  return { trip, nights, flights, hotels, activities, budget, links, weather };
}

function setLoading(isLoading) {
  emptyState.classList.add("hidden");
  loadingState.classList.toggle("hidden", !isLoading);
  planOutput.classList.toggle("hidden", isLoading);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    const trip = collectFormData();
    validateTrip(trip);
    setLoading(true);
    const plan = await generatePlan(trip);
    renderPlan(plan);
    setLoading(false);
  } catch (error) {
    setLoading(false);
    emptyState.classList.remove("hidden");
    planOutput.classList.add("hidden");
    alert(error.message);
  }
});

saveTripButton.addEventListener("click", () => {
  if (!currentPlan) return;
  localStorage.setItem("ai-travel-planner:lastTrip", JSON.stringify(currentPlan));
  saveTripButton.textContent = "Saved";
  window.setTimeout(() => {
    saveTripButton.innerHTML = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" />
        <path d="M17 21v-8H7v8M7 3v5h8" />
      </svg>
      Save
    `;
  }, 1300);
});

downloadTripButton.addEventListener("click", () => {
  if (!currentPlan) return;
  const blob = new Blob([JSON.stringify(currentPlan, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${currentPlan.trip.destination.toLowerCase().replaceAll(" ", "-")}-trip-plan.json`;
  anchor.click();
  URL.revokeObjectURL(url);
});

printTripButton.addEventListener("click", () => window.print());

document.querySelector("#startDate").addEventListener("change", (event) => {
  document.querySelector("#endDate").min = event.target.value;
});

setDefaultDates();
