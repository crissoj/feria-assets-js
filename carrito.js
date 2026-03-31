// 1. Inicialización
let carrito = JSON.parse(localStorage.getItem('feria_carrito')) || { puesto_id: null, puesto_nombre: '', items: [] };

document.addEventListener('DOMContentLoaded', () => {
    renderizarBolsa(); // Dibuja el carrito apenas carga la página
});

// 2. Función Principal: Agregar productos
function agregarAlCarrito(idProd, nombreProd, precioProd, idPuesto, nombrePuesto) {
    // Validación de un solo vendedor por bolsa
    if (carrito.puesto_id !== null && carrito.puesto_id !== idPuesto) {
        Swal.fire({
            title: '¿Cambiar de puesto?',
            text: `Tu bolsa ya tiene productos de "${carrito.puesto_nombre}". Debes vaciarla para comprar en un puesto distinto.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Vaciar y agregar este',
            cancelButtonText: 'Mantener anterior',
            confirmButtonColor: '#6366f1'
        }).then((result) => {
            if (result.isConfirmed) {
                vaciarCarrito();
                ejecutarAgregado(idProd, nombreProd, precioProd, idPuesto, nombrePuesto);
            }
        });
        return;
    }
    ejecutarAgregado(idProd, nombreProd, precioProd, idPuesto, nombrePuesto);
}

// 3. Lógica interna de agregado
function ejecutarAgregado(id, nombre, precio, idPuesto, nombrePuesto) {
    carrito.puesto_id = idPuesto;
    carrito.puesto_nombre = nombrePuesto;

    let index = carrito.items.findIndex(item => item.id === id);
    if (index > -1) {
        carrito.items[index].cantidad++;
    } else {
        carrito.items.push({ id: id, nombre: nombre, precio: precio, cantidad: 1 });
    }

    guardarYActualizar();
    
    // Notificación visual rápida (Toast)
    const Toast = Swal.mixin({ toast: true, position: 'top-end', showConfirmButton: false, timer: 1500 });
    Toast.fire({ icon: 'success', title: 'Agregado a la bolsa' });
}

// 4. Guardado y Renderizado
function guardarYActualizar() {
    localStorage.setItem('feria_carrito', JSON.stringify(carrito));
    renderizarBolsa();
}

function vaciarCarrito() {
    carrito = { puesto_id: null, puesto_nombre: '', items: [] };
    localStorage.removeItem('feria_carrito');
    renderizarBolsa();
}

// 5. Esta función dibuja el carrito en el HTML (asegurate que los IDs existan en tu header/bolsa)
function renderizarBolsa() {
    const lista = document.getElementById('lista-carrito');
    const totalTxt = document.getElementById('total-carrito');
    const countTxt = document.getElementById('cart-count');
    const btnFlotante = document.getElementById('bolsa-flotante');
    const nombrePuesto = document.getElementById('nombre-puesto-carrito');

    // Si el carrito está vacío, ocultamos el botón flotante
    if (carrito.items.length === 0) {
        btnFlotante.style.display = 'none';
        return;
    }

    // Mostramos botón y actualizamos contador
    btnFlotante.style.display = 'block';
    countTxt.innerText = carrito.items.reduce((acc, item) => acc + item.cantidad, 0);
    nombrePuesto.innerHTML = `<i class="fas fa-store me-1"></i> Comprando en: <b>${carrito.puesto_nombre}</b>`;

    // Dibujar lista de productos
    let html = '';
    let total = 0;

    carrito.items.forEach(item => {
        let subtotal = item.precio * item.cantidad;
        total += subtotal;
        html += `
            <div class="d-flex justify-content-between align-items-center mb-2 p-2 bg-light rounded-4">
                <div class="small">
                    <b class="text-primary">${item.cantidad}x</b> ${item.nombre}
                </div>
                <div class="fw-bold small">$${subtotal.toLocaleString()}</div>
            </div>
        `;
    });

    lista.innerHTML = html;
    totalTxt.innerText = `$${total.toLocaleString()}`;
}

// 6. Proceso de Finalización (Checkout)
function finalizarCompra() {
    if (carrito.items.length === 0) return;

    Swal.fire({
        title: '¿Confirmar pedido?',
        text: `Se enviará tu pedido a ${carrito.puesto_nombre}`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí, pedir ahora'
    }).then((result) => {
        if (result.isConfirmed) {
            $.ajax({
                url: 'ajax/finalizar_compra.php',
                method: 'POST',
                data: {
                    puesto_id: carrito.puesto_id,
                    items: JSON.stringify(carrito.items),
                    total: carrito.items.reduce((acc, item) => acc + (item.precio * item.cantidad), 0)
                },
                success: function(response) {
                    let res = JSON.parse(response);
                    if (res.status === 'success') {
                        vaciarCarrito(); // <--- Limpieza total post-venta
                        Swal.fire('¡Éxito!', 'Pedido realizado. Retiralo con tu Token.', 'success')
                            .then(() => window.location.href = 'perfil.php');
                    } else {
                        Swal.fire('Error', res.message, 'error');
                    }
                }
            });
        }
    });
}