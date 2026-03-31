// Función para obtener dirección legible mediante Nominatim (Reverse Geocoding)
async function obtenerDireccion(lat, lng) {
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`);
        const data = await response.json();
        return data.display_name;
    } catch (error) {
        console.error("Error en Geocoding:", error);
        return "Dirección no encontrada";
    }
}

// Inicializador de mapas para Checkout/Registro
function initMapaInteractuante(idElemento, latInicial, lngInicial, callback) {
    const map = L.map(idElemento).setView([latInicial, lngInicial], 15);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: 'Feria Pro 2026'
    }).addTo(map);

    const marker = L.marker([latInicial, lngInicial], {draggable: true}).addTo(map);

    marker.on('dragend', async function(event) {
        const position = marker.getLatLng();
        const address = await obtenerDireccion(position.lat, position.lng);
        
        // Ejecutamos el callback con los datos de ubicación
        if(callback) callback(position.lat, position.lng, address);
        
        // Registro silencioso de Smart Data (Heatmap)
        $.post('ajax/registrar_calor.php', {
            lat: position.lat,
            lng: position.lng,
            url: window.location.href
        });
    });

    return map;
}