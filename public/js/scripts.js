document.addEventListener('DOMContentLoaded', () => {

    // Mobile Menu Toggle
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    const navList = document.querySelector('.nav-list');

    if (menuToggle && navList) {
        menuToggle.addEventListener('click', () => {
            navList.classList.toggle('active');
            // Animate hamburger icon if needed
        });

        // Close menu when clicking a link
        document.querySelectorAll('.nav-list a').forEach(link => {
            link.addEventListener('click', () => {
                navList.classList.remove('active');
            });
        });
    }

    // Lightbox Functionality
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxDesc = document.getElementById('lightbox-desc');
    const lightboxClose = document.querySelector('.lightbox-close');
    const lightboxWhatsapp = document.getElementById('lightbox-whatsapp');

    // Open Lightbox (Event Delegation for Dynamic Content)
    document.addEventListener('click', (e) => {
        // Moodboard Items (Dynamic from DB)
        const masonryItem = e.target.closest('.masonry-item');
        if (masonryItem) {
            const img = masonryItem.querySelector('img');

            // Prefer data attributes if available (dynamic content)
            const title = masonryItem.dataset.title || masonryItem.querySelector('.card-caption').textContent;
            const price = masonryItem.dataset.price ? `$${masonryItem.dataset.price}` : '';
            const rawDesc = masonryItem.dataset.description || '';
            const tags = masonryItem.querySelector('.card-tags').textContent;

            // Construct Description for Modal: "Precio - Descripción - Tags" or similar style
            // User requested: Precio, Descripción
            let fullDesc = '';
            if (price) fullDesc += `${price} \n`;
            if (rawDesc) fullDesc += `${rawDesc} \n\n`;
            fullDesc += tags;

            openLightbox(img.src, title, fullDesc);
        }

        // Accessory Items
        const accessoryItem = e.target.closest('.accessory-item');
        if (accessoryItem) {
            const img = accessoryItem.querySelector('img');
            const wrapper = accessoryItem.closest('.accessory-wrapper');
            const title = wrapper.querySelector('.accessory-name').textContent;
            const price = wrapper.querySelector('.accessory-price').textContent;
            openLightbox(img.src, title, `Accesorio Exclusivo — ${price}`);
        }

        // Gallery Items
        const galleryItem = e.target.closest('.gallery-item');
        if (galleryItem) {
            const img = galleryItem.querySelector('img');
            const alt = img.alt;
            openLightbox(img.src, alt, 'Detalle de galería');
        }
    });

    function openLightbox(src, title, desc) {
        lightboxImg.src = src;
        lightboxTitle.textContent = title;
        lightboxDesc.textContent = desc;

        // Update WhatsApp Link with specific item info
        const message = `Hola, vengo desde la web — quiero info sobre: ${title}`;
        lightboxWhatsapp.href = `https://wa.me/593998413007?text=${encodeURIComponent(message)}`;

        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent scrolling
    }

    // Close Lightbox
    if (lightboxClose) {
        lightboxClose.addEventListener('click', () => {
            closeLightbox();
        });
    }

    // Close on outside click
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });
    }

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = ''; // Restore scrolling
    }

    // Fade-in Animation on Scroll
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.section-title, .card, .essence-text, .history-content, .accessory-wrapper').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
        observer.observe(el);
    });

});
