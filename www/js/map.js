// Wait for the deviceready event
document.addEventListener('deviceready', onDeviceReady, false);

// Dublin coordinates - our store location
const STORE_LOCATION = {
    lat: 53.3426,
    lng: -6.2624,
    name: "BookNest Ireland - Dublin Store",
    address: "123 Grafton Street, Dublin 2, Ireland"
};

let map;
let userMarker;
let storeMarker;

function onDeviceReady() {
    console.log('Map page - Running cordova-' + cordova.platformId + '@' + cordova.version);
    initializeMap();
}

function initializeMap() {
    // Initialize the map centered on Dublin
    map = L.map('map').setView([STORE_LOCATION.lat, STORE_LOCATION.lng], 15);
    
    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Add store marker with custom popup
    storeMarker = L.marker([STORE_LOCATION.lat, STORE_LOCATION.lng])
        .addTo(map)
        .bindPopup(`
            <div class="text-center">
                <h6><i class="fas fa-store text-success"></i> ${STORE_LOCATION.name}</h6>
                <p class="mb-1"><i class="fas fa-map-marker-alt text-success"></i> ${STORE_LOCATION.address}</p>
                <p class="mb-1"><i class="fas fa-phone text-success"></i> +353 1 234 5678</p>
                <small class="text-muted">Mon-Sat: 9AM-7PM, Sun: 11AM-5PM</small>
            </div>
        `)
        .openPopup();

    // Try to get user's location
    getCurrentLocation();
}

function getCurrentLocation() {
    const statusDiv = document.getElementById('status');
    const statusText = document.getElementById('statusText');
    
    statusDiv.style.display = 'block';
    statusDiv.className = 'alert alert-info mt-3';
    statusText.textContent = 'Getting your location...';

    // Check if Cordova geolocation plugin is available
    if (!navigator.geolocation) {
        statusDiv.className = 'alert alert-warning mt-3';
        statusText.textContent = 'Geolocation plugin not available. Please ensure the app is running on a device with Cordova plugins installed.';
        return;
    }

    navigator.geolocation.getCurrentPosition(
        // Success callback
        function(position) {
            const userLocation = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
            };

            // Update status
            statusDiv.className = 'alert alert-success mt-3';
            
            // Check if user is actually in Dublin area (rough bounds)
            const dublinBounds = {
                north: 53.4,
                south: 53.2,
                east: -6.1,
                west: -6.4
            };
            
            const isInDublin = userLocation.lat >= dublinBounds.south && 
                             userLocation.lat <= dublinBounds.north &&
                             userLocation.lng >= dublinBounds.west && 
                             userLocation.lng <= dublinBounds.east;

            // Add or update user marker
            if (userMarker) {
                userMarker.setLatLng([userLocation.lat, userLocation.lng]);
            } else {
                userMarker = L.marker([userLocation.lat, userLocation.lng])
                    .addTo(map)
                    .bindPopup(`
                        <div class="text-center">
                            <h6><i class="fas fa-user-circle text-primary"></i> You are here</h6>
                            <small class="text-muted">${isInDublin ? 'You\'re in Dublin!' : 'Location detected'}</small>
                        </div>
                    `);
            }

            // Calculate distance
            const distance = calculateDistance(
                userLocation.lat,
                userLocation.lng,
                STORE_LOCATION.lat,
                STORE_LOCATION.lng
            );

            if (isInDublin) {
                statusText.innerHTML = `
                    <i class="fas fa-check-circle me-2"></i>
                    Great! You're in Dublin. Distance to our store: <strong>${distance.toFixed(1)} km</strong>
                `;
                
                // Fit map to show both markers
                const bounds = L.latLngBounds([
                    [userLocation.lat, userLocation.lng],
                    [STORE_LOCATION.lat, STORE_LOCATION.lng]
                ]);
                map.fitBounds(bounds, { padding: [50, 50] });
            } else {
                statusText.innerHTML = `
                    <i class="fas fa-info-circle me-2"></i>
                    You're about <strong>${distance.toFixed(0)} km</strong> from Dublin. 
                    Our store is located in Dublin city center.
                `;
                
                // Keep map centered on Dublin
                map.setView([STORE_LOCATION.lat, STORE_LOCATION.lng], 13);
            }
        },
        // Error callback
        function(error) {
            let errorMessage = 'Error getting location: ';
            switch(error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage += 'Location access denied. Please enable location services to see your distance from our Dublin store.';
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMessage += 'Location information unavailable.';
                    break;
                case error.TIMEOUT:
                    errorMessage += 'Location request timed out.';
                    break;
                default:
                    errorMessage += 'An unknown error occurred.';
                    break;
            }
            
            statusDiv.className = 'alert alert-warning mt-3';
            statusText.innerHTML = `<i class="fas fa-exclamation-triangle me-2"></i>${errorMessage}`;
            
            // Keep map centered on Dublin
            map.setView([STORE_LOCATION.lat, STORE_LOCATION.lng], 15);
        },
        // Options
        { 
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 300000 // 5 minutes
        }
    );
}

function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * 
            Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

function toRad(degrees) {
    return degrees * Math.PI / 180;
}
