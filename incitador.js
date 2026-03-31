const mensajesFomo = [    "¡Alguien en el centro acaba de pedir Empanadas!",    "¡Solo quedan 2 stock de Pan Casero en 'Lo de Mary'!",    "Vendedores destacados están activos ahora.",    "¡Acaban de likear tu producto favorito!"];

function mostrarIncitador() {
    const msg = mensajesFomo[Math.floor(Math.random() * mensajesFomo.length)];
    const toast = document.createElement('div');
    toast.className = 'fomo-toast animate__animated animate__fadeInLeft';
    toast.innerHTML = `
        <div style="position: fixed; bottom: 20px; left: 20px; z-index: 9999; 
                    background: white; padding: 15px; border-radius: 15px; 
                    box-shadow: 0 10px 30px rgba(0,0,0,0.1); display: flex; align-items: center;">
            <div style="background: #6366f1; color: white; border-radius: 50%; width: 30px; 
                        height: 30px; display: flex; align-items: center; justify-content: center; margin-right: 12px;">
                <i class="fas fa-bolt"></i>
            </div>
            <span style="font-size: 0.85rem; font-weight: 500;">${msg}</span>
        </div>
    `;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.classList.replace('animate__fadeInLeft', 'animate__fadeOutLeft');
        setTimeout(() => toast.remove(), 1000);
    }, 5000);
}

// Disparar cada 45 a 90 segundos
setInterval(mostrarIncitador, Math.random() * (90000 - 45000) + 45000);
