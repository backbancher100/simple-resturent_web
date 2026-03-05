/* =================================================================
   LUMIÈRE FINE DINING – Main JavaScript
   Three.js 3D scenes · Cart · Payment Modal · Animations
   ================================================================= */

'use strict';

// ----------------------------------------------------------------
// 1. NAVBAR – scroll effect + mobile hamburger
// ----------------------------------------------------------------
(function initNavbar() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');

    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 60);
    });

    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('open');
    });

    // Close nav when a link is clicked
    navLinks.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => navLinks.classList.remove('open'));
    });

    // Active link on scroll
    const sections = document.querySelectorAll('section[id]');
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
                if (active) active.classList.add('active');
            }
        });
    }, { threshold: 0.4 });
    sections.forEach(s => observer.observe(s));
})();

// ----------------------------------------------------------------
// 2. THREE.JS HERO CANVAS – Animated particle stars + gold orbs
// ----------------------------------------------------------------
(function initHeroCanvas() {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas || typeof THREE === 'undefined') return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvas.parentElement.offsetWidth, canvas.parentElement.offsetHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, canvas.parentElement.offsetWidth / canvas.parentElement.offsetHeight, 0.1, 1000);
    camera.position.z = 80;

    // Background image as texture on a plane
    const loader = new THREE.TextureLoader();
    loader.load('hero.png', texture => {
        const geo = new THREE.PlaneGeometry(260, 150);
        const mat = new THREE.MeshBasicMaterial({ map: texture });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.z = -50;
        scene.add(mesh);
    });

    // Particle stars
    const starCount = 1800;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i++) {
        positions[i] = (Math.random() - 0.5) * 300;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.3, transparent: true, opacity: 0.6 });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Floating gold orbs
    const orbs = [];
    const orbData = [
        { x: -40, y: 20, z: -20, r: 5, speed: 0.003 },
        { x: 50, y: -15, z: -30, r: 3, speed: 0.005 },
        { x: 10, y: 30, z: -10, r: 7, speed: 0.002 },
        { x: -20, y: -25, z: -40, r: 4, speed: 0.004 },
    ];
    orbData.forEach(d => {
        const geo = new THREE.SphereGeometry(d.r, 32, 32);
        const mat = new THREE.MeshBasicMaterial({
            color: 0xc9a84c,
            wireframe: true,
            transparent: true,
            opacity: 0.18,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(d.x, d.y, d.z);
        scene.add(mesh);
        orbs.push({ mesh, speed: d.speed, offset: Math.random() * Math.PI * 2 });
    });

    // Mouse parallax
    let mouseX = 0, mouseY = 0;
    window.addEventListener('mousemove', e => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 0.5;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 0.5;
    });

    let t = 0;
    function animate() {
        requestAnimationFrame(animate);
        t += 0.01;
        stars.rotation.y = t * 0.05;
        stars.rotation.x = t * 0.02;
        orbs.forEach(o => {
            o.mesh.rotation.x += o.speed;
            o.mesh.rotation.y += o.speed * 0.7;
            o.mesh.position.y += Math.sin(t + o.offset) * 0.03;
        });
        camera.position.x += (mouseX * 10 - camera.position.x) * 0.04;
        camera.position.y += (-mouseY * 6 - camera.position.y) * 0.04;
        camera.lookAt(0, 0, 0);
        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        const w = canvas.parentElement.offsetWidth;
        const h = canvas.parentElement.offsetHeight;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    });
})();

// ----------------------------------------------------------------
// 3. THREE.JS BACKGROUND SCENE – Floating rings in Experience section
// ----------------------------------------------------------------
(function initScene3D() {
    const canvas = document.getElementById('scene3d');
    if (!canvas || typeof THREE === 'undefined') return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvas.parentElement.offsetWidth, canvas.parentElement.offsetHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, canvas.parentElement.offsetWidth / canvas.parentElement.offsetHeight, 0.1, 1000);
    camera.position.z = 80;

    // Ambient deep background color
    scene.background = new THREE.Color(0x050505);

    // Grid of golden rings
    const rings = [];
    const ringData = [
        { x: -30, y: 10, z: -20, r: 18, t: 2, speed: 0.004 },
        { x: 30, y: -10, z: -30, r: 12, t: 1.5, speed: 0.006 },
        { x: 0, y: 25, z: -50, r: 25, t: 2.5, speed: 0.003 },
        { x: -55, y: -20, z: -60, r: 20, t: 2, speed: 0.005 },
        { x: 55, y: 15, z: -40, r: 15, t: 1.5, speed: 0.007 },
    ];
    ringData.forEach(d => {
        const geo = new THREE.TorusGeometry(d.r, d.t, 16, 100);
        const mat = new THREE.MeshBasicMaterial({
            color: 0xc9a84c,
            wireframe: false,
            transparent: true,
            opacity: 0.12,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(d.x, d.y, d.z);
        mesh.rotation.x = Math.random() * Math.PI;
        scene.add(mesh);
        rings.push({ mesh, speed: d.speed });
    });

    // Floating particles
    const pCount = 600;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount * 3; i++) pPos[i] = (Math.random() - 0.5) * 200;
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0xc9a84c, size: 0.4, transparent: true, opacity: 0.4 });
    scene.add(new THREE.Points(pGeo, pMat));

    function animate() {
        requestAnimationFrame(animate);
        rings.forEach(r => {
            r.mesh.rotation.x += r.speed;
            r.mesh.rotation.y += r.speed * 0.6;
        });
        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        const w = canvas.parentElement.offsetWidth;
        const h = canvas.parentElement.offsetHeight;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    });
})();

// ----------------------------------------------------------------
// 4. STATS COUNTER ANIMATION
// ----------------------------------------------------------------
(function initStats() {
    const nums = document.querySelectorAll('.stat-number');

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const target = parseInt(el.dataset.target, 10);
            const dur = 2000;
            const start = performance.now();

            function update(now) {
                const progress = Math.min((now - start) / dur, 1);
                const ease = 1 - Math.pow(1 - progress, 3);
                el.textContent = Math.floor(ease * target).toLocaleString();
                if (progress < 1) requestAnimationFrame(update);
                else el.textContent = target.toLocaleString();
            }
            requestAnimationFrame(update);
            observer.unobserve(el);
        });
    }, { threshold: 0.6 });

    nums.forEach(n => observer.observe(n));
})();

// ----------------------------------------------------------------
// 5. MENU FILTER TABS
// ----------------------------------------------------------------
(function initMenuFilter() {
    const tabs = document.querySelectorAll('.tab-btn');
    const cards = document.querySelectorAll('.menu-card');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const filter = tab.dataset.filter;
            cards.forEach(card => {
                const match = filter === 'all' || card.dataset.category === filter;
                card.classList.toggle('hidden', !match);
                if (match) {
                    card.style.animation = 'none';
                    requestAnimationFrame(() => { card.style.animation = 'fadeUp 0.4s ease forwards'; });
                }
            });
        });
    });
})();

// ----------------------------------------------------------------
// 6. SHOPPING CART
// ----------------------------------------------------------------
const cart = {
    items: [],
    sidebar: document.getElementById('cartSidebar'),
    overlay: document.getElementById('cartOverlay'),
    fab: document.getElementById('cartFab'),
    count: document.getElementById('cartCount'),

    open() {
        this.sidebar.classList.add('open');
        this.overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    },
    close() {
        this.sidebar.classList.remove('open');
        this.overlay.classList.remove('active');
        document.body.style.overflow = '';
    },
    add(name, price) {
        const existing = this.items.find(i => i.name === name);
        if (existing) { existing.qty++; }
        else { this.items.push({ name, price: parseFloat(price), qty: 1 }); }
        this.render();
        this.open();
        this.animateFab();
    },
    remove(name) {
        this.items = this.items.filter(i => i.name !== name);
        this.render();
    },
    change(name, delta) {
        const item = this.items.find(i => i.name === name);
        if (!item) return;
        item.qty += delta;
        if (item.qty <= 0) this.remove(name);
        else this.render();
    },
    get total() { return this.items.reduce((s, i) => s + i.price * i.qty, 0); },
    get count_() { return this.items.reduce((s, i) => s + i.qty, 0); },
    animateFab() {
        this.fab.style.transform = 'scale(1.3)';
        setTimeout(() => { this.fab.style.transform = ''; }, 250);
    },
    render() {
        const list = document.getElementById('cartItemsList');
        const empty = document.getElementById('cartEmpty');
        const footer = document.getElementById('cartFooter');
        const sub = document.getElementById('cartSubtotal');
        const svc = document.getElementById('cartService');
        const tot = document.getElementById('cartTotal');
        this.count.textContent = this.count_;

        if (this.items.length === 0) {
            empty.style.display = 'block';
            footer.style.display = 'none';
            list.innerHTML = '';
            list.appendChild(empty);
            return;
        }
        empty.style.display = 'none';
        footer.style.display = 'block';
        list.innerHTML = '';

        this.items.forEach(item => {
            const div = document.createElement('div');
            div.className = 'cart-item';
            div.innerHTML = `
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
        </div>
        <div class="cart-item-controls">
          <button class="qty-btn" onclick="cart.change('${item.name}', -1)">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" onclick="cart.change('${item.name}', 1)">+</button>
        </div>`;
            list.appendChild(div);
        });

        const service = this.total * 0.10;
        sub.textContent = `$${this.total.toFixed(2)}`;
        svc.textContent = `$${service.toFixed(2)}`;
        tot.textContent = `$${(this.total + service).toFixed(2)}`;
    }
};

// Bind cart buttons
document.getElementById('cartFab').addEventListener('click', () => cart.open());
document.getElementById('cartClose').addEventListener('click', () => cart.close());
document.getElementById('cartOverlay').addEventListener('click', () => cart.close());

document.querySelectorAll('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', e => {
        e.stopPropagation();
        cart.add(btn.dataset.name, btn.dataset.price);
    });
});

// ----------------------------------------------------------------
// 7. PAYMENT MODAL
// ----------------------------------------------------------------
let currentStep = 1;

function goToStep(n) {
    currentStep = n;
    [1, 2, 3].forEach(i => {
        document.getElementById(`payStep${i}`).classList.toggle('hidden', i !== n);
        const dot = document.getElementById(`step${i}Dot`);
        dot.classList.remove('active', 'done');
        if (i < n) dot.classList.add('done');
        if (i === n) dot.classList.add('active');
    });
    if (n === 2) renderOrderSummaryMini();
    if (n === 3) generateOrderId();
}
window.goToStep = goToStep;

function renderOrderSummaryMini() {
    const el = document.getElementById('orderSummaryMini');
    const svc = cart.total * 0.10;
    let html = cart.items.map(i =>
        `<div class="osm-row"><span>${i.name} ×${i.qty}</span><span>$${(i.price * i.qty).toFixed(2)}</span></div>`
    ).join('');
    html += `<div class="osm-row osm-total"><span>Total (incl. 10% service)</span><span>$${(cart.total + svc).toFixed(2)}</span></div>`;
    el.innerHTML = html;
}

function generateOrderId() {
    const id = 'LUM-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    document.getElementById('confOrderId').textContent = id;
    const name = document.getElementById('payName').value || 'Valued Guest';
    const table = document.getElementById('payTable').value || 'Dine-In';
    document.getElementById('confDetail').textContent = `Name: ${name}  |  Preference: ${table}`;
}

document.getElementById('checkoutBtn').addEventListener('click', () => {
    if (cart.items.length === 0) return;
    cart.close();
    document.getElementById('paymentModal').classList.add('active');
    goToStep(1);
});

document.getElementById('paymentClose').addEventListener('click', closePaymentModal);
function closePaymentModal() {
    document.getElementById('paymentModal').classList.remove('active');
}
window.closePaymentModal = closePaymentModal;

// Step 1 → 2
document.getElementById('payNext1').addEventListener('click', () => {
    const name = document.getElementById('payName').value.trim();
    const email = document.getElementById('payEmail').value.trim();
    const table = document.getElementById('payTable').value;
    if (!name || !email || !table) { alert('Please fill all required fields.'); return; }
    goToStep(2);
});

// Step 2 → 3
document.getElementById('payNext2').addEventListener('click', () => {
    const method = document.querySelector('.pay-method-btn.active')?.id;
    if (method === 'methodCard') {
        const num = document.getElementById('cardNum').value.replace(/\s/g, '');
        const exp = document.getElementById('cardExp').value;
        const cvv = document.getElementById('cardCvv').value;
        const name = document.getElementById('cardName').value.trim();
        if (!num || !exp || !cvv || !name) { alert('Please fill all card details.'); return; }
        if (num.length < 16) { alert('Please enter a valid 16-digit card number.'); return; }
    } else if (method === 'methodUPI') {
        if (!document.getElementById('upiId').value.trim()) { alert('Please enter your UPI ID.'); return; }
    } else if (method === 'methodPaypal') {
        if (!document.getElementById('paypalEmail').value.trim()) { alert('Please enter your PayPal email.'); return; }
    }
    // Simulate processing
    const btn = document.getElementById('payNext2');
    btn.textContent = 'Processing…';
    btn.disabled = true;
    setTimeout(() => {
        btn.textContent = 'Pay Now';
        btn.disabled = false;
        cart.items = [];
        cart.render();
        goToStep(3);
    }, 1800);
});

// Payment method selection
function selectPayMethod(type) {
    document.querySelectorAll('.pay-method-btn').forEach(b => b.classList.remove('active'));
    document.getElementById({ card: 'methodCard', upi: 'methodUPI', paypal: 'methodPaypal' }[type]).classList.add('active');
    ['cardForm', 'upiForm', 'paypalForm'].forEach(id => document.getElementById(id).classList.add('hidden'));
    document.getElementById(type + 'Form').classList.remove('hidden');
}
window.selectPayMethod = selectPayMethod;

// Card number formatter
document.getElementById('cardNum').addEventListener('input', e => {
    let v = e.target.value.replace(/\D/g, '').substring(0, 16);
    e.target.value = v.replace(/(.{4})/g, '$1 ').trim();
});
// Expiry formatter
document.getElementById('cardExp').addEventListener('input', e => {
    let v = e.target.value.replace(/\D/g, '').substring(0, 4);
    if (v.length >= 2) v = v.substring(0, 2) + ' / ' + v.substring(2);
    e.target.value = v;
});

// Close modal on outside click
document.getElementById('paymentModal').addEventListener('click', e => {
    if (e.target === document.getElementById('paymentModal')) closePaymentModal();
});

// ----------------------------------------------------------------
// 8. RESERVATION FORM
// ----------------------------------------------------------------
document.getElementById('reservationForm').addEventListener('submit', e => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type=submit]');
    btn.textContent = 'Confirming…';
    btn.disabled = true;
    setTimeout(() => {
        btn.textContent = 'Confirm Reservation ✦';
        btn.disabled = false;
        document.getElementById('resSuccess').style.display = 'block';
        e.target.reset();
        setTimeout(() => { document.getElementById('resSuccess').style.display = 'none'; }, 5000);
    }, 1500);
});

// Min date for reservation
(function () {
    const dateInput = document.getElementById('resDate');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
    }
})();

// ----------------------------------------------------------------
// 9. TESTIMONIALS SLIDER
// ----------------------------------------------------------------
(function initTestimonials() {
    const slides = document.querySelectorAll('.testimonial-slide');
    const dots = document.getElementById('testiDots');
    let current = 0;
    let timer;

    function show(n) {
        slides.forEach((s, i) => s.classList.toggle('active', i === n));
        dots.querySelectorAll('.testi-dot').forEach((d, i) => d.classList.toggle('active', i === n));
        current = n;
    }

    slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'testi-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', `Testimonial ${i + 1}`);
        dot.addEventListener('click', () => { show(i); resetTimer(); });
        dots.appendChild(dot);
    });

    show(0);

    function next() { show((current + 1) % slides.length); }
    function resetTimer() { clearInterval(timer); timer = setInterval(next, 5000); }
    resetTimer();
})();

// ----------------------------------------------------------------
// 10. COPY-PROTECTION SCROLL ANIMATIONS (Intersection Observer)
// ----------------------------------------------------------------
(function initScrollAnimations() {
    const elements = document.querySelectorAll('.feat-card, .menu-card, .contact-item, .stat-item, .about-inner, .testimonial-slide');
    const obs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    elements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        obs.observe(el);
    });
})();

// ----------------------------------------------------------------
// 11. NEWSLETTER
// ----------------------------------------------------------------
document.getElementById('newsBtn').addEventListener('click', () => {
    const email = document.getElementById('newsEmail').value.trim();
    if (!email || !email.includes('@')) { alert('Please enter a valid email address.'); return; }
    document.getElementById('newsBtn').textContent = '✓';
    document.getElementById('newsEmail').value = '';
    setTimeout(() => { document.getElementById('newsBtn').textContent = '→'; }, 3000);
});
