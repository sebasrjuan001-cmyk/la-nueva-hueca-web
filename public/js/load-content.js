// public/js/load-content.js
document.addEventListener('DOMContentLoaded', async () => {
    const API_URL = '/api';

    // --- Helper: Image Path Fixer ---
    // --- Helper: Image Path Fixer ---
    const getImgSrc = (src) => {
        // Cloudinary returns full URL, so we use it as comes from DB.
        // If it was a local path, it will be broken on Render anyway unless migrated.
        return src || 'assets/images/placeholder.png';
    };

    // --- 1. Cargar Contenido Global ---
    try {
        const res = await fetch(`${API_URL}/content`);
        if (res.ok) {
            const data = await res.json();

            // Hero
            if (data.hero) {
                if (data.hero.title) setStats('hero-title', data.hero.title);
                if (data.hero.subtitle) setStats('hero-subtitle', data.hero.subtitle);
                if (data.hero.badge) setStats('hero-badge', data.hero.badge);
                if (data.hero.bannerImage) {
                    const heroBg = document.getElementById('hero-image');
                    // Try to find by ID, fallback to class if ID missing (original HTML might vary)
                    const bgTarget = heroBg || document.querySelector('.hero-bg');
                    if (bgTarget) bgTarget.style.backgroundImage = `url('${data.hero.bannerImage}')`;
                }
            }

            // Esencia
            if (data.esencia) {
                if (data.esencia.title) setStats('esencia-title', data.esencia.title);
                if (data.esencia.quote) setStats('esencia-quote', data.esencia.quote);
                if (data.esencia.description) setStats('esencia-desc', data.esencia.description);

                if (data.esencia.image1) {
                    const img = document.getElementById('esencia-img-1');
                    if (img) img.src = getImgSrc(data.esencia.image1);
                }
                if (data.esencia.image2) {
                    const img = document.getElementById('esencia-img-2');
                    if (img) img.src = getImgSrc(data.esencia.image2);
                }
            }

            // --- Contacto & Footer ---
            if (data.contact) {
                if (data.contact.address) setStats('contact-address', data.contact.address);
                if (data.contact.schedule) {
                    // Allow for line breaks in schedule if user enters them
                    const schedEl = document.getElementById('contact-schedule');
                    if (schedEl) schedEl.innerHTML = data.contact.schedule.replace(/\n/g, '<br>');
                }
                if (data.contact.envios) setStats('contact-shipping', data.contact.envios);

                if (data.contact.phone) {
                    const ph = document.getElementById('contact-phone');
                    if (ph) {
                        ph.innerText = data.contact.phone;
                        ph.href = `tel:${data.contact.phone}`;
                    }
                }
                if (data.contact.whatsapp) {
                    const wa = document.getElementById('contact-whatsapp');
                    if (wa) {
                        // Ensure clean number for link
                        wa.href = `https://wa.me/593${data.contact.whatsapp.replace(/^0/, '')}`;
                    }
                }
            }

            // --- Policies ---
            if (data.extras && data.extras.policies) {
                const polEl = document.getElementById('footer-policy');
                if (polEl) polEl.innerText = data.extras.policies;
            }

            // --- Historia ---
            if (data.historia) {
                if (data.historia.title) setStats('history-title', data.historia.title);

                // Texto Historia (Multilínea a Párrafos)
                if (data.historia.text) {
                    const histContainer = document.getElementById('history-text');
                    if (histContainer) {
                        const paras = data.historia.text.split('\n').filter(p => p.trim() !== '');
                        histContainer.innerHTML = paras.map(p => `<p>${p}</p>`).join('');
                    }
                }

                if (data.historia.imageBeginnings) {
                    const img = document.getElementById('history-img-beginnings');
                    if (img) img.src = getImgSrc(data.historia.imageBeginnings);
                }
                if (data.historia.imageNow) {
                    const img = document.getElementById('history-img-now');
                    if (img) img.src = getImgSrc(data.historia.imageNow);
                }
            }
        }
    } catch (error) {
        console.error('Error global content:', error);
    }

    // --- 2. Cargar Productos y Accesorios ---
    try {
        const res = await fetch(`${API_URL}/products`);
        if (res.ok) {
            const products = await res.json();

            // A) MOODBOARD (Looks)
            // HTML ID is 'moodboard-grid' (verified in file view)
            const moodContainer = document.getElementById('moodboard-grid');
            if (moodContainer) {
                const looks = products.filter(p => p.category === 'look' || !p.category);

                // Only clear if we have DB items, otherwise keep static fallback? 
                // User wants DB items to reflect. So we clear.
                if (looks.length > 0) moodContainer.innerHTML = '';

                looks.forEach(product => {
                    const tagsHtml = product.tags ? product.tags.map(tag => `#${tag.replace('#', '')}`).join(' ') : '';
                    const imgSrc = getImgSrc(product.image);

                    moodContainer.innerHTML += `
                        <div class="masonry-item" 
                             data-category="look"
                             data-title="${product.title}"
                             data-price="${product.price}"
                             data-description="${product.description || ''}"
                             >
                            <div class="card">
                                <img src="${imgSrc}" alt="${product.title}" loading="lazy" onerror="this.src='https://via.placeholder.com/400x600?text=No+Image'">
                                <div class="card-overlay">
                                    <span class="card-caption">${product.title}</span>
                                    <div class="card-tags">${tagsHtml}</div>
                                </div>
                            </div>
                        </div>
                    `;
                });
            }

            // B) ACCESORIOS
            // HTML ID is 'accessories-container' (verified in file view)
            const accContainer = document.getElementById('accessories-container');
            if (accContainer) {
                const accessories = products.filter(p => p.category === 'accessory');

                if (accessories.length > 0) accContainer.innerHTML = '';

                accessories.forEach((acc, index) => {
                    const imgSrc = getImgSrc(acc.image);
                    const delay = index * 0.1;

                    accContainer.innerHTML += `
                        <div class="accessory-wrapper fade-up" style="animation-delay: ${delay}s;">
                            <div class="accessory-item"
                                 data-category="accessory"
                                 data-title="${acc.title}"
                                 data-price="${acc.price}"
                                 data-description="${acc.description || ''}"
                            >
                                <img src="${imgSrc}" alt="${acc.title}" loading="lazy" onerror="this.src='https://via.placeholder.com/600x600?text=No+Image'">
                            </div>
                            <div class="accessory-details">
                                <span class="accessory-name">${acc.title}</span>
                                <span class="accessory-price">$${acc.price}</span>
                            </div>
                        </div>
                    `;
                });
            }
        }
    } catch (error) {
        console.error('Error products:', error);
    }
});

function setStats(id, val) {
    const el = document.getElementById(id);
    if (el) el.innerText = val;
}
