document.addEventListener('DOMContentLoaded', () => {
	const map = L.map('map', { zoomControl: true }).setView([0, 0], 2);

	L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
		attribution: '&copy; OpenStreetMap contributors',
		maxZoom: 19
	}).addTo(map);

	let watchId = null;
	let marker = null;
	let accuracyCircle = null;
	const followCheckbox = document.getElementById('follow');

	const startBtn = document.getElementById('startBtn');
	const stopBtn = document.getElementById('stopBtn');

	startBtn.addEventListener('click', startTracking);
	stopBtn.addEventListener('click', stopTracking);

	function startTracking() {
		if (!('geolocation' in navigator)) {
			alert('Geolocation not available in this browser.');
			return;
		}
		startBtn.disabled = true;
		stopBtn.disabled = false;
		watchId = navigator.geolocation.watchPosition(onPosition, onError, {
			enableHighAccuracy: true,
			maximumAge: 1000,
			timeout: 20000
		});
	}

	function stopTracking() {
		if (watchId !== null) {
			navigator.geolocation.clearWatch(watchId);
			watchId = null;
		}
		startBtn.disabled = false;
		stopBtn.disabled = true;
	}

	function onPosition(pos) {
		const lat = pos.coords.latitude;
		const lon = pos.coords.longitude;
		const acc = pos.coords.accuracy || 0;
		const latlng = [lat, lon];

		if (!marker) {
			marker = L.marker(latlng).addTo(map);
			accuracyCircle = L.circle(latlng, { radius: acc }).addTo(map);
			map.setView(latlng, 16);
		} else {
			marker.setLatLng(latlng);
			accuracyCircle.setLatLng(latlng).setRadius(acc);
			if (followCheckbox.checked) {
				map.panTo(latlng);
			}
		}
	}

	function onError(err) {
		console.warn('Geolocation error', err);
		if (err.code === 1) {
			alert('Location permission denied.');
		} else if (err.code === 2) {
			alert('Position unavailable.');
		} else if (err.code === 3) {
			alert('Geolocation timed out.');
		}
		stopTracking();
	}

	// Try to start automatically on load (graceful)
	// Comment out if you prefer explicit user action
	// startTracking();
});
