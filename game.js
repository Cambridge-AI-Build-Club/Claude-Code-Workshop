// Game state
let map;
let guessMarker;
let actualMarker;
let connectionLine;
let days = [];
let currentDay = null;
let currentRound = 0;
let totalScore = 0;
let roundScores = [];
let hasGuessed = false;

// Cambridge coordinates for map center
const CAMBRIDGE_CENTER = [52.2053, 0.1218];

// Initialize the game
document.addEventListener('DOMContentLoaded', () => {
    loadLocations();
    setupEventListeners();
});

// Load locations from JSON file
async function loadLocations() {
    try {
        const response = await fetch('locations.json');
        const data = await response.json();
        days = data.days;
        console.log(`Loaded ${days.length} days`);
        generateDayButtons();
    } catch (error) {
        console.error('Error loading locations:', error);
        alert('Error loading game data. Please make sure locations.json exists.');
    }
}

// Generate day selection buttons
function generateDayButtons() {
    const container = document.getElementById('day-buttons');
    container.innerHTML = '';

    days.forEach(day => {
        const button = document.createElement('button');
        button.className = 'day-btn';
        button.textContent = day.name;
        button.addEventListener('click', () => selectDay(day));
        container.appendChild(button);
    });
}

// Setup event listeners
function setupEventListeners() {
    document.getElementById('start-game-btn').addEventListener('click', showDaySelection);
    document.getElementById('submit-btn').addEventListener('click', submitGuess);
    document.getElementById('next-round-btn').addEventListener('click', nextRound);
    document.getElementById('back-to-days-btn').addEventListener('click', backToDaySelection);
}

// Show day selection screen
function showDaySelection() {
    switchScreen('home-screen', 'day-selection-screen');
}

// Select a day and start playing
function selectDay(day) {
    currentDay = day;
    currentRound = 0;
    totalScore = 0;
    roundScores = [];

    // Initialize map if not already done
    if (!map) {
        initializeMap();
    }

    switchScreen('day-selection-screen', 'game-screen');
    startRound();
}

// Initialize the Leaflet map
function initializeMap() {
    map = L.map('map').setView(CAMBRIDGE_CENTER, 13);

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(map);

    // Add click event to place marker
    map.on('click', onMapClick);
}

// Handle map clicks
function onMapClick(e) {
    if (hasGuessed) return; // Don't allow new guesses after submission

    const { lat, lng } = e.latlng;

    // Remove existing guess marker if any
    if (guessMarker) {
        map.removeLayer(guessMarker);
    }

    // Add new red marker for guess
    guessMarker = L.marker([lat, lng], {
        icon: L.divIcon({
            className: 'custom-marker red-marker',
            html: '<div class="marker-pin"></div>',
            iconSize: [20, 28],
            iconAnchor: [10, 28]
        })
    }).addTo(map);

    // Enable submit button
    document.getElementById('submit-btn').disabled = false;
}

// Start a new round
function startRound() {
    // Reset state
    hasGuessed = false;
    if (guessMarker) {
        map.removeLayer(guessMarker);
        guessMarker = null;
    }
    if (actualMarker) {
        map.removeLayer(actualMarker);
        actualMarker = null;
    }
    if (connectionLine) {
        map.removeLayer(connectionLine);
        connectionLine = null;
    }

    // Reset UI
    document.getElementById('submit-btn').disabled = true;
    document.getElementById('results-section').classList.add('hidden');

    // Update progress header
    document.getElementById('round-counter').textContent = `Round ${currentRound + 1} of ${currentDay.locations.length}`;
    document.getElementById('total-score').textContent = `Total Score: ${totalScore}`;

    // Get current location
    const currentLocation = currentDay.locations[currentRound];

    // Display image
    document.getElementById('location-image').src = currentLocation.image;

    // Reset map view
    map.setView(CAMBRIDGE_CENTER, 13);
}

// Submit the guess
function submitGuess() {
    if (!guessMarker || hasGuessed) return;

    hasGuessed = true;

    // Get guess coordinates
    const guessLat = guessMarker.getLatLng().lat;
    const guessLng = guessMarker.getLatLng().lng;

    // Get actual coordinates
    const currentLocation = currentDay.locations[currentRound];
    const actualLat = currentLocation.lat;
    const actualLng = currentLocation.lng;

    // Add green marker for actual location
    actualMarker = L.marker([actualLat, actualLng], {
        icon: L.divIcon({
            className: 'custom-marker green-marker',
            html: '<div class="marker-pin"></div>',
            iconSize: [20, 28],
            iconAnchor: [10, 28]
        })
    }).addTo(map);

    // Draw line between guess and actual location
    connectionLine = L.polyline(
        [[guessLat, guessLng], [actualLat, actualLng]],
        {
            color: '#667eea',
            weight: 3,
            opacity: 0.7,
            dashArray: '10, 5'
        }
    ).addTo(map);

    // Calculate distance
    const distance = calculateDistance(guessLat, guessLng, actualLat, actualLng);

    // Calculate score
    const score = calculateScore(distance);

    // Update total score and save round score
    totalScore += score;
    roundScores.push({ round: currentRound + 1, score: score, distance: distance });

    // Update total score display
    document.getElementById('total-score').textContent = `Total Score: ${totalScore}`;

    // Adjust map view to show both markers
    const bounds = L.latLngBounds([
        [guessLat, guessLng],
        [actualLat, actualLng]
    ]);
    map.fitBounds(bounds, { padding: [50, 50] });

    // Display results
    displayRoundResults(distance, score);
}

// Calculate distance between two points using Haversine formula
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
}

// Calculate score based on distance (inverse relationship)
function calculateScore(distance) {
    // Score formula: higher score for shorter distances
    // Max score 1000 for perfect guess (0m)
    // Score decreases exponentially with distance
    const maxScore = 1000;
    const decayFactor = 0.001; // Adjust this to change scoring difficulty

    const score = Math.round(maxScore * Math.exp(-decayFactor * distance));
    return Math.max(0, score);
}

// Display round results
function displayRoundResults(distance, score) {
    // Format distance
    let distanceText;
    if (distance < 1000) {
        distanceText = `${Math.round(distance)}m`;
    } else {
        distanceText = `${(distance / 1000).toFixed(2)}km`;
    }

    // Get current location
    const currentLocation = currentDay.locations[currentRound];

    // Update results text
    document.getElementById('results-message').textContent = `Round ${currentRound + 1} Result`;
    document.getElementById('location-name').textContent = currentLocation.name;
    document.getElementById('distance-display').textContent = `You were ${distanceText} away`;
    document.getElementById('score-display').textContent = `Score: ${score}`;

    // Update button text based on whether this is the last round
    const nextButton = document.getElementById('next-round-btn');
    if (currentRound < currentDay.locations.length - 1) {
        nextButton.textContent = 'Next Round';
    } else {
        nextButton.textContent = 'View Final Results';
    }

    // Show results section
    document.getElementById('results-section').classList.remove('hidden');
}

// Move to next round or show final results
function nextRound() {
    console.log(`nextRound called. currentRound: ${currentRound}, total locations: ${currentDay.locations.length}`);

    // Hide round results
    document.getElementById('results-section').classList.add('hidden');

    // Check if this was the last round
    if (currentRound < currentDay.locations.length - 1) {
        // More rounds to play
        currentRound++;
        console.log('Starting next round:', currentRound + 1);
        startRound();
    } else {
        // Day complete - show final results
        console.log('All rounds complete! Showing final results...');
        showFinalResults();
    }
}

// Show final results screen
function showFinalResults() {
    console.log('showFinalResults called!');
    console.log('Total Score:', totalScore);
    console.log('Round Scores:', roundScores);

    // Display total score
    document.getElementById('final-score-display').textContent = `Total Score: ${totalScore}`;

    // Display round breakdown
    const breakdownContainer = document.getElementById('round-breakdown');
    breakdownContainer.innerHTML = '<h3 style="margin-bottom: 1rem; color: #333;">Round Breakdown</h3>';

    roundScores.forEach(roundData => {
        const roundDiv = document.createElement('div');
        roundDiv.className = 'round-result';

        const label = document.createElement('span');
        label.className = 'round-label';
        label.textContent = `Round ${roundData.round}`;

        const scoreSpan = document.createElement('span');
        scoreSpan.className = 'round-score';
        scoreSpan.textContent = `${roundData.score} points`;

        roundDiv.appendChild(label);
        roundDiv.appendChild(scoreSpan);
        breakdownContainer.appendChild(roundDiv);
    });

    // Switch screens AFTER content is populated
    switchScreen('game-screen', 'final-results-screen');

    // Force visibility with a small delay to ensure CSS has applied
    setTimeout(() => {
        const finalScreen = document.getElementById('final-results-screen');
        console.log('Final screen element:', finalScreen);
        console.log('Final screen display:', window.getComputedStyle(finalScreen).display);
        console.log('Final screen visibility:', window.getComputedStyle(finalScreen).visibility);
    }, 100);

    console.log('Final results screen should now be visible');
}

// Go back to day selection
function backToDaySelection() {
    console.log('Back to day selection clicked');
    switchScreen('final-results-screen', 'day-selection-screen');
}

// Helper function to switch screens
function switchScreen(fromScreen, toScreen) {
    console.log(`Switching from ${fromScreen} to ${toScreen}`);

    const fromElement = document.getElementById(fromScreen);
    const toElement = document.getElementById(toScreen);

    console.log('From element:', fromElement);
    console.log('To element:', toElement);

    if (fromElement) {
        fromElement.classList.remove('active');
        fromElement.style.display = 'none';
        console.log(`Removed active from ${fromScreen}`);
    }

    if (toElement) {
        toElement.classList.add('active');
        toElement.style.display = 'flex';
        console.log(`Added active to ${toScreen}`);
        console.log('Element classes:', toElement.className);
        console.log('Element computed display:', window.getComputedStyle(toElement).display);
    }
}
