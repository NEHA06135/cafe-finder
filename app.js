// Initialize map
let map = L.map('map').setView([12.9716, 77.5946], 13); // Default: Bangalore

// Add OpenStreetMap tiles
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap contributors'
}).addTo(map);

// Array to store café markers so we can clear them later
let cafeMarkers = [];

// Function to get nearby cafés using Overpass API
function getNearbyCafes(lat, lon) {
  // Clear old café markers
  cafeMarkers.forEach(marker => map.removeLayer(marker));
  cafeMarkers = [];

  // Overpass API query for cafés within 1km
  const query = `[out:json];
    node["amenity"="cafe"](around:1000,${lat},${lon});
    out;`;

  fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`)
    .then(response => response.json())
    .then(data => {
      if (data.elements.length === 0) {
        alert("No cafés found nearby!");
        return;
      }

      data.elements.forEach(cafe => {
        const cafeLat = cafe.lat;
        const cafeLon = cafe.lon;
        const name = cafe.tags.name || "Unnamed Café";

        const marker = L.marker([cafeLat, cafeLon]).addTo(map)
          .bindPopup(name);

        // Add marker to array for future clearing
        cafeMarkers.push(marker);
      });
    })
    .catch(err => console.log("Error fetching cafés: ", err));
}

// Search button event
document.getElementById("search-btn").addEventListener("click", () => {
  const location = document.getElementById("location-input").value;
  if (!location) return alert("Please enter a location.");

  // Use Nominatim to get lat/lon for the input location
  fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${location}`)
    .then(response => response.json())
    .then(data => {
      if (data.length > 0) {
        const lat = data[0].lat;
        const lon = data[0].lon;

        // Move map to searched location
        map.setView([lat, lon], 14);

        // Add marker for searched location
        L.marker([lat, lon]).addTo(map)
          .bindPopup(location)
          .openPopup();

        // Fetch nearby cafés
        getNearbyCafes(lat, lon);
      } else {
        alert("Location not found. Try another one!");
      }
    })
    .catch(err => alert("Error: " + err));
});
