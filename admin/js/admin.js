// public/admin/js/admin.js

// 1. Estandarización de Puerto (Port 3000 como solicitado)
const API_URL = "/api";
const token = localStorage.getItem('token');

// Verificar Auth
if (!token) {
    window.location.href = 'login.html';
}

// Headers Helper
const getHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
});

document.addEventListener('DOMContentLoaded', () => {
    // === NAVEGACIÓN TABS ===
    const tabs = document.querySelectorAll('.sidebar button[data-tab]');
    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            if (e.target.classList.contains('logout')) return;

            // UI Update
            document.querySelectorAll('.sidebar button').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            e.target.classList.add('active');
            document.getElementById(e.target.dataset.tab).classList.add('active');

            // Data Load
            if (e.target.dataset.tab === 'content') loadGlobalContent();
            if (e.target.dataset.tab === 'products') loadProducts();
        });
    });

    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('token');
        window.location.href = 'login.html';
    });

    // === GESTIÓN DE CONTENIDO GLOBAL ===
    const globalForm = document.getElementById('globalContentForm');
    if (globalForm) {
        globalForm.addEventListener('submit', async (e) => {
            e.preventDefault(); // 2. IMPORTANTE: Prevenir recarga

            // Construir objeto de datos manual para asegurar estructura
            const data = {
                hero: {
                    title: getVal('hero.title'),
                    subtitle: getVal('hero.subtitle'),
                    badge: getVal('hero.badge'),
                    bannerImage: getVal('hero.bannerImage')
                },
                esencia: {
                    title: getVal('esencia.title'),
                    quote: getVal('esencia.quote'),
                    description: getVal('esencia.description'),
                    image1: getVal('esencia.image1'),
                    image2: getVal('esencia.image2')
                },
                contact: {
                    whatsapp: getVal('contact.whatsapp'),
                    phone: getVal('contact.phone'),
                    address: getVal('contact.address'),
                    schedule: getVal('contact.schedule'),
                    envios: getVal('contact.envios')
                },
                extras: {
                    policies: getVal('extras.policies'),
                    lives: getVal('extras.lives')
                },
                images: {
                    logo: getVal('images.logo')
                }
                // Añadir historia manual si es necesario
            };

            // Historia
            data.historia = {
                title: getVal('historia.title'),
                text: getVal('historia.text'),
                imageBeginnings: getVal('historia.imageBeginnings'),
                imageNow: getVal('historia.imageNow')
            };

            try {
                const res = await fetch(`${API_URL}/content`, {
                    method: 'PUT',
                    headers: getHeaders(), // 3. Auth Headers
                    body: JSON.stringify(data)
                });

                if (res.ok) {
                    alert('Guardado correctamente'); // 4. Feedback
                } else {
                    const err = await res.json();
                    alert('Error al guardar: ' + (err.message || 'Desconocido'));
                }
            } catch (error) {
                console.error(error);
                alert('Error de conexión al guardar.');
            }
        });
    }

    // === GESTIÓN DE PRODUCTOS ===
    const productForm = document.getElementById('productForm');
    if (productForm) {
        productForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const id = document.getElementById('prodId').value;
            const payload = {
                title: document.getElementById('prodTitle').value,
                price: document.getElementById('prodPrice').value,
                category: document.getElementById('prodCategory').value,
                tags: document.getElementById('prodTags').value.split(',').map(t => t.trim()),
                image: document.getElementById('prodImageUrl').value
            };

            const method = id ? 'PUT' : 'POST';
            const endpoint = id ? `${API_URL}/products/${id}` : `${API_URL}/products`;

            try {
                const res = await fetch(endpoint, {
                    method: method,
                    headers: getHeaders(),
                    body: JSON.stringify(payload)
                });

                if (res.ok) {
                    alert('Producto guardado correctamente');
                    document.getElementById('productModal').classList.remove('active');
                    loadProducts(); // Recargar lista
                } else {
                    const err = await res.json();
                    alert('Error: ' + err.message);
                }
            } catch (error) {
                console.error(error);
                alert('Error de red saving product');
            }
        });
    }

    // === MODAL PRODUCTOS ===
    document.getElementById('addProductBtn').addEventListener('click', () => {
        productForm.reset();
        document.getElementById('prodId').value = '';
        document.getElementById('imagePreview').innerHTML = '';
        document.getElementById('productModal').classList.add('active');
    });

    document.querySelector('.close-modal').addEventListener('click', () => {
        document.getElementById('productModal').classList.remove('active');
    });

    // === SUBIDA DE IMÁGENES (Global y Productos) ===

    // 1. Inputs Globales
    document.querySelectorAll('.global-img-input').forEach(input => {
        input.addEventListener('change', (e) => handleImageUpload(e, (url) => {
            // Callback success
            const targetId = e.target.dataset.target;
            document.getElementById(targetId).value = url;
            document.getElementById(`preview-${targetId}`).textContent = 'OK: ' + url.split('/').pop();
        }));
    });

    // 2. Input Producto
    const prodImgInput = document.getElementById('prodImageInput');
    if (prodImgInput) {
        prodImgInput.addEventListener('change', (e) => handleImageUpload(e, (url) => {
            document.getElementById('prodImageUrl').value = url;
            document.getElementById('imagePreview').innerHTML = `<img src="${url}" style="height:100px;">`;
        }));
    }

    // Initial Load
    loadProducts(); // Load stats at least
});

// --- FUNCIONES ASYNC ---

async function handleImageUpload(event, onSuccess) {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
        const res = await fetch(`${API_URL}/upload`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}` // No Content-Type for FormData!
            },
            body: formData
        });

        const data = await res.json();
        if (res.ok && data.url) {
            onSuccess(data.url);
        } else {
            alert('Error subiendo imagen');
        }
    } catch (e) {
        alert('Error de red al subir imagen');
    }
}

// 5. Carga de Datos Globales
async function loadGlobalContent() {
    try {
        const res = await fetch(`${API_URL}/content`); // Public endpoint usually
        const data = await res.json();

        // Helper to safe set value
        const setV = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.value = val || '';
        };

        if (data.hero) {
            setV('hero.title', data.hero.title);
            setV('hero.subtitle', data.hero.subtitle);
            setV('hero.badge', data.hero.badge);
            setV('hero.bannerImage', data.hero.bannerImage);
        }
        if (data.esencia) {
            setV('esencia.title', data.esencia.title);
            setV('esencia.quote', data.esencia.quote);
            setV('esencia.description', data.esencia.description);
            setV('esencia.image1', data.esencia.image1);
            setV('esencia.image2', data.esencia.image2);
        }
        if (data.contact) {
            setV('contact.whatsapp', data.contact.whatsapp);
            setV('contact.phone', data.contact.phone);
            setV('contact.address', data.contact.address);
            setV('contact.schedule', data.contact.schedule);
            setV('contact.envios', data.contact.envios);
        }
        if (data.extras) {
            setV('extras.policies', data.extras.policies);
            setV('extras.lives', data.extras.lives);
        }
        if (data.images) {
            setV('images.logo', data.images.logo);
        }
        if (data.historia) {
            setV('historia.title', data.historia.title);
            setV('historia.text', data.historia.text);
            setV('historia.imageBeginnings', data.historia.imageBeginnings);
            setV('historia.imageNow', data.historia.imageNow);
        }

    } catch (error) {
        console.error('Error loading content', error);
    }
}

async function loadProducts() {
    try {
        const res = await fetch(`${API_URL}/products`);
        const products = await res.json();

        const list = document.getElementById('productsList');
        if (!list) return; // Might be on other tab? No, defined in HTML

        list.innerHTML = '';
        products.forEach(p => {
            const card = document.createElement('div');
            card.className = 'product-card';
            card.innerHTML = `
                <img src="${p.image}" alt="">
                <div class="p-info">
                    <strong>${p.title}</strong><br>
                    <small>${p.category} - $${p.price}</small>
                </div>
                <div class="p-actions">
                    <span class="btn-edit" onclick="editProd('${p._id}')">Editar</span>
                    <span class="btn-del" onclick="deleteProd('${p._id}')">Borrar</span>
                </div>
            `;
            list.appendChild(card);
        });

        // Update Stat
        const stat = document.getElementById('stat-products');
        if (stat) stat.textContent = products.length;

    } catch (e) {
        console.error(e);
    }
}

// Helpers globales para onclick
window.deleteProd = async (id) => {
    if (!confirm('¿Eliminar?')) return;
    await fetch(`${API_URL}/products/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
    });
    loadProducts();
};

window.editProd = async (id) => {
    const res = await fetch(`${API_URL}/products`);
    const products = await res.json();
    const p = products.find(x => x._id === id);
    if (!p) return;

    document.getElementById('prodId').value = p._id;
    document.getElementById('prodTitle').value = p.title;
    document.getElementById('prodPrice').value = p.price;
    document.getElementById('prodCategory').value = p.category;
    document.getElementById('prodTags').value = p.tags.join(', ');
    document.getElementById('prodImageUrl').value = p.image;
    document.getElementById('imagePreview').innerHTML = `<img src="${p.image}" style="height:100px;">`;

    document.getElementById('productModal').classList.add('active');
};

function getVal(id) {
    const el = document.getElementById(id);
    return el ? el.value : '';
}
