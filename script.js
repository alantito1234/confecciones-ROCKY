/**
 * Confecciones ROCKY — Tarjetas Interactivas por Turno, Carrito Multi-Talla y WhatsApp
 */

document.addEventListener('DOMContentLoaded', () => {
    initParticles();
    initNavbarScroll();
    initMobileMenu();
    initScrollReveal();
    initCounters();
    initCollectionLightbox();
    initProductCartSystem();
    initProductImageRotator();
    initYear();
});

/* 1. Sistema de 50 partículas flotantes */
function initParticles() {
    const container = document.getElementById('particles-container');
    if (!container) return;

    const particleCount = 50;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100}%`;
        particle.style.animationDelay = `${Math.random() * 20}s`;
        particle.style.animationDuration = `${15 + Math.random() * 10}s`;
        fragment.appendChild(particle);
    }

    container.appendChild(fragment);
}

/* 2. Navbar sticky al hacer scroll */
function initNavbarScroll() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    const onScroll = debounce(() => {
        if (window.scrollY > 40) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }, 10);

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
}

/* 3. Menú móvil hamburguesa */
function initMobileMenu() {
    const toggle = document.getElementById('mobileMenuToggle');
    const menu = document.getElementById('mobileMenu');
    if (!toggle || !menu) return;

    const closeMenu = () => {
        toggle.classList.remove('active');
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        menu.setAttribute('aria-hidden', 'true');
    };

    toggle.addEventListener('click', () => {
        const isOpen = menu.classList.toggle('open');
        toggle.classList.toggle('active', isOpen);
        toggle.setAttribute('aria-expanded', String(isOpen));
        menu.setAttribute('aria-hidden', String(!isOpen));
    });

    menu.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeMenu);
    });
}

/* 4. Scroll reveal con Intersection Observer */
function initScrollReveal() {
    const revealEls = document.querySelectorAll('.reveal');
    if (!revealEls.length) return;

    if (!('IntersectionObserver' in window)) {
        revealEls.forEach((el) => el.classList.add('animate-in'));
        return;
    }

    const observer = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((entry, idx) => {
                if (entry.isIntersecting) {
                    const delay = Math.min(idx * 65, 260);
                    setTimeout(() => {
                        entry.target.classList.add('animate-in');
                    }, delay);
                    obs.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.08,
            rootMargin: '0px 0px -50px 0px',
        }
    );

    revealEls.forEach((el) => observer.observe(el));
}

/* 5. Contadores animados para métricas */
function initCounters() {
    const counters = document.querySelectorAll('.counter');
    if (!counters.length) return;

    const observer = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const target = Number(entry.target.dataset.target || 0);
                    animateCounter(entry.target, target, 1600);
                    obs.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.4 }
    );

    counters.forEach((counter) => observer.observe(counter));
}

function animateCounter(element, target, duration = 1800) {
    const startTime = performance.now();

    function update(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = String(Math.round(target * eased));
        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            element.textContent = String(target);
        }
    }

    requestAnimationFrame(update);
}

/* 6. Sistema unificado: Flip Cards con Tallas/Precios + Carrito Multi-Talla + Contacto WhatsApp */
function initProductCartSystem() {
    const productCards = Array.from(document.querySelectorAll('.product-card'));
    const cartItemsList = document.getElementById('cartItemsList');
    const clearCartBtn = document.getElementById('clearCartBtn');

    const navCartCount = document.getElementById('navCartCount');
    const navCartBtn = document.querySelector('.nav-cart-btn');
    const floatingCartPill = document.getElementById('floatingCartPill');
    const floatingCartCount = document.getElementById('floatingCartCount');
    const floatingCartTotal = document.getElementById('floatingCartTotal');
    const cartToast = document.getElementById('cartToast');
    const cartToastTitle = document.getElementById('cartToastTitle');
    const cartToastSub = document.getElementById('cartToastSub');

    let toastTimer = null;

    const form = document.getElementById('whatsappOrderForm');
    const customerNameEl = document.getElementById('customerName');
    const shiftSelectEl = document.getElementById('shiftSelect');
    const orderNotesEl = document.getElementById('orderNotes');
    const formCalcTotal = document.getElementById('formCalcTotal');
    const directWhatsappBtn = document.getElementById('directWhatsappBtn');

    // Mapa del carrito: key = `${shift}__${product}__${size}`
    const cart = new Map();

    function getCartArray() {
        return Array.from(cart.entries()).map(([key, item]) => ({
            key,
            ...item,
            subtotal: item.price * item.qty,
        }));
    }

    function computeTotals(items) {
        return items.reduce(
            (acc, item) => {
                acc.totalQty += item.qty;
                acc.totalBs += item.subtotal;
                return acc;
            },
            { totalQty: 0, totalBs: 0 }
        );
    }

    function updateCardButtonLabel(card) {
        const activeChip = card.querySelector('.size-chip.active');
        const qtyEl = card.querySelector('.card-qty-value');
        const addBtn = card.querySelector('.btn-add-cart');
        if (!activeChip || !qtyEl || !addBtn) return;

        const price = Number(activeChip.dataset.price || 0);
        const qty = Number(qtyEl.textContent || 1);
        addBtn.textContent = `🛒 Agregar al Carrito · ${price * qty} Bs`;
    }

    function refreshCardBadges() {
        productCards.forEach((card) => {
            const shift = card.dataset.shift || '';
            const product = card.dataset.product || '';
            const frontBadge = card.querySelector('.front-cart-badge');
            const noteEl = card.querySelector('.card-added-note');

            const matching = getCartArray().filter(
                (it) => it.shift === shift && it.product === product
            );
            const totalQtyForCard = matching.reduce((sum, it) => sum + it.qty, 0);

            if (frontBadge) {
                if (totalQtyForCard > 0) {
                    frontBadge.hidden = false;
                    frontBadge.textContent = `✓ ${totalQtyForCard} en carrito`;
                } else {
                    frontBadge.hidden = true;
                    frontBadge.textContent = '';
                }
            }

            if (noteEl && !noteEl.dataset.flashActive) {
                if (matching.length > 0) {
                    const summary = matching.map((it) => `${it.qty}× ${it.size}`).join(', ');
                    noteEl.classList.remove('flash-added');
                    noteEl.classList.add('has-items');
                    noteEl.textContent = `✓ En tu carrito: ${summary}`;
                } else {
                    noteEl.classList.remove('has-items', 'flash-added');
                    noteEl.textContent = '';
                }
            }
        });
    }

    function buildWhatsAppUrl(items, totalBs) {
        const name = (customerNameEl?.value || '').trim();
        const fallbackShift = shiftSelectEl?.value || 'Turno Mañana';
        const notes = (orderNotesEl?.value || '').trim();

        const lines = [
            `Hola Confecciones ROCKY, soy ${name || 'un cliente'}.`,
            'Quisiera hacer mi pedido de uniformes del Colegio Hugo Dávila:',
        ];

        if (items.length > 0) {
            lines.push('');
            lines.push('*Detalle de Prendas Escogidas:*');
            items.forEach((it) => {
                lines.push(
                    `- ${it.qty} x ${it.product} (${it.shift} · Talla/Modelo: ${it.size}) = ${it.subtotal} Bs`
                );
            });
            lines.push('');
            lines.push(`*Total a Pagar: ${totalBs} Bs*`);
        } else {
            lines.push(`- Turno de consulta: ${fallbackShift}`);
        }

        if (notes) {
            lines.push(`- Comentario: ${notes}`);
        }

        return `https://wa.me/59179133265?text=${encodeURIComponent(lines.join('\n'))}`;
    }

    function renderAllSummaries() {
        const items = getCartArray();
        const { totalQty, totalBs } = computeTotals(items);

        // 1. Navbar & Barra flotante (siempre visible y llamativa)
        if (navCartCount) navCartCount.textContent = String(totalQty);
        if (floatingCartPill && floatingCartCount && floatingCartTotal) {
            floatingCartPill.hidden = false;
            floatingCartCount.textContent = `Mi Carrito (${totalQty})`;
            floatingCartTotal.textContent =
                totalQty > 0 ? `${totalBs} Bs · Ver y enviar pedido` : '0 Bs · Agrega prendas';
        }

        // 2. Lista concisa y directa dentro de Arma tu Consulta Rápida (#contacto)
        if (cartItemsList) {
            if (items.length === 0) {
                cartItemsList.innerHTML =
                    '<li class="cart-empty-state">Aún no agregaste prendas. Toca cualquier producto en <a href="#turno-manana">Turno Mañana</a> o <a href="#turno-tarde">Turno Tarde</a>.</li>';
            } else {
                cartItemsList.innerHTML = items
                    .map((it) => {
                        const shortShift = it.shift === 'Turno Tarde' ? '🌇 Tarde' : '☀️ Mañana';
                        return `
                        <li class="cart-item-row" data-key="${escapeHtml(it.key)}">
                            <div class="cart-item-main">
                                <span class="cart-item-shift">${shortShift}</span>
                                <strong>${escapeHtml(it.product)} (${escapeHtml(it.size)})</strong>
                            </div>
                            <div class="cart-item-actions">
                                <div class="qty-stepper" aria-label="Cantidad en carrito">
                                    <button type="button" class="qty-btn cart-item-minus" aria-label="Restar 1">−</button>
                                    <span class="qty-value">${it.qty}</span>
                                    <button type="button" class="qty-btn cart-item-plus" aria-label="Sumar 1">+</button>
                                </div>
                                <div class="cart-item-subtotal">${it.subtotal} Bs</div>
                                <button type="button" class="cart-remove-btn" aria-label="Quitar prenda">✕</button>
                            </div>
                        </li>`;
                    })
                    .join('');
            }
        }

        // 3. Total final al lado del botón Enviar Pedido por WhatsApp
        if (formCalcTotal) {
            formCalcTotal.textContent = `${totalBs} Bs`;
        }

        if (clearCartBtn) {
            clearCartBtn.hidden = items.length === 0;
        }

        // 4. Sincronizar turno sugerido en el select si todas las prendas pertenecen a un turno
        if (shiftSelectEl && items.length > 0) {
            const shifts = new Set(items.map((it) => it.shift));
            if (shifts.size === 1) {
                shiftSelectEl.value = items[0].shift;
            } else {
                shiftSelectEl.value = 'Ambos Turnos';
            }
        }

        // 5. Actualizar enlace directo de WhatsApp en Contacto
        if (directWhatsappBtn) {
            directWhatsappBtn.href = buildWhatsAppUrl(items, totalBs);
        }

        refreshCardBadges();
    }

    // Configurar cada Flip Card interactiva
    productCards.forEach((card) => {
        const front = card.querySelector('.service-card-front');
        const backBtn = card.querySelector('.card-flip-back-btn');
        const sizeChips = Array.from(card.querySelectorAll('.size-chip'));
        const minusBtn = card.querySelector('.card-qty-minus');
        const plusBtn = card.querySelector('.card-qty-plus');
        const qtyEl = card.querySelector('.card-qty-value');
        const addBtn = card.querySelector('.btn-add-cart');
        const noteEl = card.querySelector('.card-added-note');

        // Al tocar el frente, voltear y mantener abierto
        front?.addEventListener('click', () => {
            card.classList.remove('force-front');
            card.classList.add('flipped');
        });

        card.addEventListener('keydown', (e) => {
            if ((e.key === 'Enter' || e.key === ' ') && e.target === card) {
                e.preventDefault();
                card.classList.remove('force-front');
                card.classList.toggle('flipped');
            }
        });

        // Botón "← Volver" cierra la tarjeta limpiamente para ver la imagen del producto
        backBtn?.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            card.classList.remove('flipped');
            card.classList.add('force-front');
            backBtn.blur();
            card.blur();
        });

        card.addEventListener('mouseleave', () => {
            card.classList.remove('force-front');
        });

        // Seleccionar talla/modelo
        sizeChips.forEach((chip) => {
            chip.addEventListener('click', (e) => {
                e.stopPropagation();
                card.classList.add('flipped');
                sizeChips.forEach((c) => c.classList.remove('active'));
                chip.classList.add('active');
                updateCardButtonLabel(card);
            });
        });

        // Control de cantidad en tarjeta
        minusBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            card.classList.add('flipped');
            const current = Number(qtyEl?.textContent || 1);
            if (qtyEl && current > 1) {
                qtyEl.textContent = String(current - 1);
                updateCardButtonLabel(card);
            }
        });

        plusBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            card.classList.add('flipped');
            const current = Number(qtyEl?.textContent || 1);
            if (qtyEl && current < 30) {
                qtyEl.textContent = String(current + 1);
                updateCardButtonLabel(card);
            }
        });

        // Agregar al carrito
        addBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            card.classList.add('flipped');

            const shift = card.dataset.shift || 'Turno Mañana';
            const product = card.dataset.product || 'Prenda';
            const activeChip = card.querySelector('.size-chip.active');
            if (!activeChip) return;

            const size = activeChip.dataset.size || 'M';
            const price = Number(activeChip.dataset.price || 0);
            const qty = Number(qtyEl?.textContent || 1);
            const key = `${shift}__${product}__${size}`;

            const existing = cart.get(key);
            if (existing) {
                existing.qty += qty;
            } else {
                cart.set(key, { shift, product, size, price, qty });
            }

            if (qtyEl) qtyEl.textContent = '1';

            // Animación evidente en el botón Agregar al Carrito
            addBtn.classList.remove('just-added');
            void addBtn.offsetWidth;
            addBtn.classList.add('just-added');
            addBtn.textContent = `✅ ¡Agregado! (+${qty})`;
            setTimeout(() => {
                addBtn.classList.remove('just-added');
                updateCardButtonLabel(card);
            }, 1400);

            // Mensaje grande y evidente dentro de la tarjeta
            if (noteEl) {
                noteEl.dataset.flashActive = '1';
                noteEl.classList.remove('has-items', 'flash-added');
                void noteEl.offsetWidth;
                noteEl.classList.add('flash-added');
                noteEl.textContent = `✅ ¡AGREGADO AL CARRITO! ${qty}× ${product} (${size})`;
                setTimeout(() => {
                    delete noteEl.dataset.flashActive;
                    noteEl.classList.remove('flash-added');
                    refreshCardBadges();
                }, 2400);
            }

            renderAllSummaries();

            // Animar el botón flotante y el botón del menú superior
            [floatingCartPill, navCartBtn].forEach((el) => {
                if (!el) return;
                el.classList.remove('cart-bounce');
                void el.offsetWidth;
                el.classList.add('cart-bounce');
            });

            // Mostrar Toast animado en pantalla
            if (cartToast && cartToastTitle && cartToastSub) {
                const { totalQty, totalBs } = computeTotals(getCartArray());
                cartToastTitle.textContent = `✅ ¡Agregado! ${qty}× ${product} (${size})`;
                cartToastSub.textContent = `Llevas ${totalQty} prenda(s) · Total: ${totalBs} Bs`;
                cartToast.hidden = false;
                cartToast.style.animation = 'none';
                void cartToast.offsetWidth;
                cartToast.style.animation = '';
                clearTimeout(toastTimer);
                toastTimer = setTimeout(() => {
                    cartToast.hidden = true;
                }, 2800);
            }
        });

        updateCardButtonLabel(card);
    });

    // Controles dentro de la lista del Resumen del Carrito (+, -, Quitar)
    cartItemsList?.addEventListener('click', (e) => {
        const row = e.target.closest('.cart-item-row');
        if (!row) return;
        const key = row.dataset.key;
        if (!key || !cart.has(key)) return;

        const item = cart.get(key);
        if (e.target.closest('.cart-item-plus')) {
            item.qty += 1;
            renderAllSummaries();
        } else if (e.target.closest('.cart-item-minus')) {
            if (item.qty > 1) {
                item.qty -= 1;
            } else {
                cart.delete(key);
            }
            renderAllSummaries();
        } else if (e.target.closest('.cart-remove-btn')) {
            cart.delete(key);
            renderAllSummaries();
        }
    });

    clearCartBtn?.addEventListener('click', () => {
        cart.clear();
        renderAllSummaries();
    });

    floatingCartPill?.addEventListener('click', () => {
        setTimeout(() => customerNameEl?.focus({ preventScroll: true }), 450);
    });

    // Sincronizar cambios del formulario de contacto con el link directo de WhatsApp
    [customerNameEl, shiftSelectEl, orderNotesEl].forEach((el) => {
        el?.addEventListener('input', () => {
            const items = getCartArray();
            const { totalBs } = computeTotals(items);
            if (directWhatsappBtn) {
                directWhatsappBtn.href = buildWhatsAppUrl(items, totalBs);
            }
        });
        el?.addEventListener('change', () => {
            const items = getCartArray();
            const { totalBs } = computeTotals(items);
            if (directWhatsappBtn) {
                directWhatsappBtn.href = buildWhatsAppUrl(items, totalBs);
            }
        });
    });

    // Envío final hacia WhatsApp desde Arma tu Consulta Rápida
    form?.addEventListener('submit', (e) => {
        e.preventDefault();
        const items = getCartArray();
        const { totalBs } = computeTotals(items);
        const url = buildWhatsAppUrl(items, totalBs);
        window.open(url, '_blank', 'noopener,noreferrer');
    });

    renderAllSummaries();
}

/* 7. Lightbox para ampliar imagen de Colecciones */
function initCollectionLightbox() {
    const modal = document.getElementById('collectionLightbox');
    const backdrop = document.getElementById('lightboxBackdrop');
    const closeBtn = document.getElementById('lightboxCloseBtn');
    const imgEl = document.getElementById('lightboxImg');
    const titleEl = document.getElementById('lightboxTitle');
    const descEl = document.getElementById('lightboxDesc');
    const actionBtn = document.getElementById('lightboxActionBtn');
    const cards = document.querySelectorAll('.showcase-card[data-lightbox-img]');

    if (!modal || !cards.length) return;

    const openModal = (card) => {
        if (imgEl) {
            imgEl.src = card.dataset.lightboxImg || '';
            imgEl.alt = card.dataset.lightboxTitle || 'Colección';
        }
        if (titleEl) titleEl.textContent = card.dataset.lightboxTitle || '';
        if (descEl) descEl.textContent = card.dataset.lightboxDesc || '';
        if (actionBtn) {
            actionBtn.href = card.dataset.lightboxHref || '#turno-manana';
            actionBtn.textContent = card.dataset.lightboxBtn || 'Ver Prendas →';
        }
        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        closeBtn?.focus();
    };

    const closeModal = () => {
        modal.hidden = true;
        document.body.style.overflow = '';
    };

    cards.forEach((card) => {
        card.addEventListener('click', (e) => {
            if (e.target.closest('a.showcase-cta-btn')) return;
            openModal(card);
        });

        card.addEventListener('keydown', (e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('a')) {
                e.preventDefault();
                openModal(card);
            }
        });
    });

    closeBtn?.addEventListener('click', closeModal);
    backdrop?.addEventListener('click', closeModal);
    actionBtn?.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.hidden) {
            closeModal();
        }
    });
}

/* 8. Rotación automática de perspectivas y sincronización con imagen de fondo del reverso */
function initProductImageRotator() {
    const cards = document.querySelectorAll('.product-card');
    if (!cards.length) return;

    const ROTATION_INTERVAL = 3200;

    cards.forEach((card, cardIndex) => {
        const frontImg = card.querySelector('.service-card-front .service-image');
        const backFace = card.querySelector('.service-card-back');
        if (!frontImg) return;

        // Replicar la imagen de la prenda como fondo sutil en el reverso de la tarjeta
        let backBgImg = null;
        if (backFace && !backFace.querySelector('.back-bg-image')) {
            backBgImg = document.createElement('img');
            backBgImg.src = frontImg.getAttribute('src') || '';
            backBgImg.alt = '';
            backBgImg.setAttribute('aria-hidden', 'true');
            backBgImg.className = 'back-bg-image';
            backFace.insertBefore(backBgImg, backFace.firstChild);
        }

        if (!frontImg.dataset.images) return;

        const images = frontImg.dataset.images
            .split(',')
            .map((src) => src.trim())
            .filter(Boolean);

        if (images.length <= 1) return;

        images.slice(1).forEach((src) => {
            const preload = new Image();
            preload.src = src;
        });

        let currentIndex = 0;

        setTimeout(() => {
            setInterval(() => {
                if (card.classList.contains('flipped') || card.matches(':hover')) {
                    return;
                }

                currentIndex = (currentIndex + 1) % images.length;
                frontImg.classList.add('is-fading');
                if (backBgImg) backBgImg.classList.add('is-fading');

                setTimeout(() => {
                    frontImg.src = images[currentIndex];
                    frontImg.classList.remove('is-fading');
                    if (backBgImg) {
                        backBgImg.src = images[currentIndex];
                        backBgImg.classList.remove('is-fading');
                    }
                }, 300);
            }, ROTATION_INTERVAL);
        }, cardIndex * 300);
    });
}

/* 9. Año dinámico en footer */
function initYear() {
    const yearEl = document.getElementById('currentYear');
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }
}

/* Utilidades */
function debounce(func, wait) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
