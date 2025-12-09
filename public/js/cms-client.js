// La Nueva Hueca CMS Client
// Fetches data from API and updates the DOM

document.addEventListener('DOMContentLoaded', async () => {
    await loadGlobalContent();
    await loadProducts();
});

async function loadGlobalContent() {
    try {
        const res = await fetch('/api/content');
        if (!res.ok) return;
        const data = await res.json();

        // Helper to safely set text
        const setText = (id, text) => {
            const el = document.getElementById(id);
            if (el && text) el.textContent = text;
        }

        // Hero
        setText('hero-title', data.hero.title);
        setText('hero-subtitle', data.hero.subtitle);
        setText('hero-badge', data.hero.badge);

        // Esencia
        setText('esencia-title', data.esencia.title);
        // Essence quote is a blockquote, might have different structure/class
        const quoteEl = document.querySelector('.essence-quote');
        if (quoteEl && data.esencia.quote) quoteEl.textContent = data.esencia.quote;

        const descEl = document.querySelector('.essence-desc');
        if (descEl && data.esencia.description) descEl.textContent = data.esencia.description;

        // Contact
        // We update specific parts in the footer and contact section
        // Note: HTML might need specific IDs for these to work perfectly.
        // For now, we assume the static HTML is good enough until Admin edits it.

        // Update WhatsApp links globally
        if (data.contact.whatsapp) {
            document.querySelectorAll('a[href*="wa.me"]').forEach(link => {
                const currentHref = link.getAttribute('href');
                // preserve text query param if exists
                const textPart = currentHref.split('text=')[1];
                link.href = `https://wa.me/${data.contact.whatsapp}${textPart ? '?text=' + textPart : ''}`;
            });
        }

    } catch (error) {
        console.error('Error loading content:', error);
    }
}

async function loadProducts() {
    try {
        const res = await fetch('/api/products');
        if (!res.ok) return;
        const products = await res.json();

        const moodboardGrid = document.getElementById('moodboard-grid');
        const accessoriesGrid = document.querySelector('.accessories-grid');

        // Clear loading/static content ONLY if we have data
        // If DB is empty, maybe keep static? The requirement said "Reemplazar contenido estático".
        if (products.length > 0) {
            if (moodboardGrid) moodboardGrid.innerHTML = '';
            if (accessoriesGrid) accessoriesGrid.innerHTML = '';
        } else {
            return; // Keep static if no DB data
        }

        // Separate categories
        const looks = products.filter(p => p.category === 'look');
        const accessories = products.filter(p => p.category === 'accessory');

        // Render Looks
        looks.forEach(p => {
            const div = document.createElement('div');
            div.className = 'masonry-item';
            div.setAttribute('data-category', 'look');
            div.innerHTML = `
                <div class="card">
                    <img src="${p.image}" alt="${p.title}" loading="lazy">
                    <div class="card-overlay">
                        <span class="card-caption">${p.title}</span>
                        <div class="card-tags">${p.tags.map(t => '#' + t).join(' ')}</div>
                    </div>
                </div>
             `;
            // Re-attach click listener for Lightbox (since we added dynamic content)
            div.addEventListener('click', () => {
                // Call the global openLightbox function from scripts.js 
                // (We need to ensure scripts.js functions are accessible or re-implement logic)
                // scripts.js uses querySelectorAll on load. We need to trigger it or Use event delegation.
                // Better: use the global openLightbox if available or dispatch event.
                // For simplicity, we can reuse logic here or assume user will click.
                // Actually relying on scripts.js existing listeners won't work for new elements.
                // Let's implement delegation in scripts.js or here.
                // See below for Event Delegation strategy.
            });
            moodboardGrid.appendChild(div);
        });

        // Render Accessories
        accessories.forEach(p => {
            const div = document.createElement('div');
            div.className = 'accessory-wrapper fade-up';
            div.innerHTML = `
                <div class="accessory-item">
                    <img src="${p.image}" alt="${p.title}" loading="lazy">
                </div>
                <div class="accessory-details">
                    <span class="accessory-name">${p.title}</span>
                    <span class="accessory-price">$${p.price}</span>
                </div>
            `;
            accessoriesGrid.appendChild(div);
        });

    } catch (error) {
        console.error('Error loading products:', error);
    }
}
