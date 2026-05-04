/**
 * Mercedes-Benz Showroom 2026
 * Main Application Module
 */

// Global instances
let mbViewer = null;
let mbForms = null;
let bgScene, bgCamera, bgRenderer, bgStars;

// ===== STARFIELD BACKGROUND =====
function initStarfield() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;

    bgScene = new THREE.Scene();
    bgCamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    bgCamera.position.z = 50;

    bgRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    bgRenderer.setSize(window.innerWidth, window.innerHeight);
    bgRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    const colors = [];

    for (let i = 0; i < 3000; i++) {
        vertices.push(
            (Math.random() - 0.5) * 200,
            (Math.random() - 0.5) * 200,
            (Math.random() - 0.5) * 200
        );
        const color = new THREE.Color();
        color.setHSL(Math.random() * 0.2 + 0.5, 0.5, Math.random() * 0.5 + 0.5);
        colors.push(color.r, color.g, color.b);
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
        size: 0.5,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        sizeAttenuation: true
    });

    bgStars = new THREE.Points(geometry, material);
    bgScene.add(bgStars);

    animateStarfield();
}

function animateStarfield() {
    if (!bgStars) return;
    requestAnimationFrame(animateStarfield);
    bgStars.rotation.y += 0.0001;
    bgStars.rotation.x += 0.00005;
    bgRenderer.render(bgScene, bgCamera);
}

// ===== CAR SVG GENERATOR =====
function getCarSVG(id, color) {
    const isSUV = ['gla','glb','glc','gle','gls','g-class','eqb','eqe-suv','eqs-suv','maybach-gls','maybach-eqs'].includes(id);
    const isCoupe = ['cle-coupe','cle-cabrio','amggt','sl'].includes(id);

    if (isSUV) {
        return `<svg viewBox="0 0 400 200" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="bodyGrad${id}" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:${color};stop-opacity:1" />
                    <stop offset="50%" style="stop-color:${color};stop-opacity:0.9" />
                    <stop offset="100%" style="stop-color:${color};stop-opacity:0.7" />
                </linearGradient>
                <filter id="glow${id}">
                    <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                    <feMerge>
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                </filter>
            </defs>
            <ellipse cx="200" cy="175" rx="160" ry="15" fill="black" opacity="0.4"/>
            <path d="M40 145 Q40 95 75 85 L115 80 Q140 50 200 45 Q260 50 285 80 L325 85 Q360 95 360 145 L345 165 Q330 175 310 175 L90 175 Q70 175 55 165 Z" 
                  fill="url(#bodyGrad${id})" stroke="rgba(255,255,255,0.2)" stroke-width="1.5" filter="url(#glow${id})"/>
            <path d="M120 82 L280 82 L270 58 Q200 48 130 58 Z" fill="#0d0d0d" opacity="0.85"/>
            <rect x="135" y="88" width="45" height="28" fill="#1a1a1a" opacity="0.6" rx="3"/>
            <rect x="220" y="88" width="45" height="28" fill="#1a1a1a" opacity="0.6" rx="3"/>
            <g>
                <circle cx="95" cy="165" r="28" fill="#0a0a0a" stroke="#333" stroke-width="3"/>
                <circle cx="95" cy="165" r="18" fill="#1a1a1a" stroke="#444" stroke-width="1"/>
                <circle cx="95" cy="165" r="8" fill="#333"/>
            </g>
            <g>
                <circle cx="305" cy="165" r="28" fill="#0a0a0a" stroke="#333" stroke-width="3"/>
                <circle cx="305" cy="165" r="18" fill="#1a1a1a" stroke="#444" stroke-width="1"/>
                <circle cx="305" cy="165" r="8" fill="#333"/>
            </g>
            <path d="M345 125 L365 120 L365 135 L345 140" fill="rgba(200,220,255,0.6)" stroke="rgba(255,255,255,0.3)"/>
            <path d="M55 125 L35 120 L35 135 L55 140" fill="rgba(255,100,100,0.4)"/>
            <rect x="350" y="100" width="12" height="35" fill="#222" stroke="#444" rx="2"/>
            <path d="M140 48 L260 48" stroke="#333" stroke-width="2" stroke-linecap="round"/>
            <rect x="150" y="110" width="20" height="4" fill="#333" rx="2"/>
            <rect x="230" y="110" width="20" height="4" fill="#333" rx="2"/>
        </svg>`;
    } else if (isCoupe) {
        return `<svg viewBox="0 0 400 200" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="bodyGrad${id}" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:${color};stop-opacity:1" />
                    <stop offset="60%" style="stop-color:${color};stop-opacity:0.9" />
                    <stop offset="100%" style="stop-color:${color};stop-opacity:0.8" />
                </linearGradient>
            </defs>
            <ellipse cx="200" cy="175" rx="150" ry="12" fill="black" opacity="0.4"/>
            <path d="M50 150 Q50 100 85 95 L125 90 Q160 50 220 50 Q280 50 310 90 L345 95 Q380 100 380 150 L365 168 Q350 178 330 178 L100 178 Q80 178 65 168 Z" 
                  fill="url(#bodyGrad${id})" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/>
            <path d="M128 92 L308 92 L298 62 Q220 52 138 62 Z" fill="#0d0d0d" opacity="0.85"/>
            <rect x="145" y="98" width="40" height="22" fill="#1a1a1a" opacity="0.6" rx="2"/>
            <rect x="235" y="98" width="40" height="22" fill="#1a1a1a" opacity="0.6" rx="2"/>
            <g>
                <circle cx="105" cy="168" r="24" fill="#0a0a0a" stroke="#333" stroke-width="3"/>
                <circle cx="105" cy="168" r="15" fill="#1a1a1a"/>
                <circle cx="105" cy="168" r="6" fill="#333"/>
            </g>
            <g>
                <circle cx="315" cy="168" r="24" fill="#0a0a0a" stroke="#333" stroke-width="3"/>
                <circle cx="315" cy="168" r="15" fill="#1a1a1a"/>
                <circle cx="315" cy="168" r="6" fill="#333"/>
            </g>
            <path d="M365 130 L382 125 L382 140 L365 145" fill="rgba(200,220,255,0.6)"/>
            <path d="M50 130 L33 125 L33 140 L50 145" fill="rgba(255,100,100,0.4)"/>
            <rect x="370" y="105" width="10" height="30" fill="#222" stroke="#444" rx="2"/>
            <rect x="155" y="115" width="18" height="3" fill="#333" rx="1.5"/>
            <rect x="245" y="115" width="18" height="3" fill="#333" rx="1.5"/>
        </svg>`;
    } else {
        return `<svg viewBox="0 0 400 200" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="bodyGrad${id}" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:${color};stop-opacity:1" />
                    <stop offset="50%" style="stop-color:${color};stop-opacity:0.95" />
                    <stop offset="100%" style="stop-color:${color};stop-opacity:0.8" />
                </linearGradient>
            </defs>
            <ellipse cx="200" cy="178" rx="155" ry="13" fill="black" opacity="0.4"/>
            <path d="M35 152 Q35 105 70 100 L110 95 Q145 55 205 50 Q265 55 295 95 L335 100 Q370 105 370 152 L355 170 Q340 180 320 180 L85 180 Q65 180 50 170 Z" 
                  fill="url(#bodyGrad${id})" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/>
            <path d="M112 97 L292 97 L282 67 Q205 57 122 67 Z" fill="#0d0d0d" opacity="0.85"/>
            <rect x="130" y="102" width="42" height="25" fill="#1a1a1a" opacity="0.6" rx="3"/>
            <rect x="228" y="102" width="42" height="25" fill="#1a1a1a" opacity="0.6" rx="3"/>
            <g>
                <circle cx="95" cy="173" r="26" fill="#0a0a0a" stroke="#333" stroke-width="3"/>
                <circle cx="95" cy="173" r="16" fill="#1a1a1a"/>
                <circle cx="95" cy="173" r="7" fill="#333"/>
            </g>
            <g>
                <circle cx="305" cy="173" r="26" fill="#0a0a0a" stroke="#333" stroke-width="3"/>
                <circle cx="305" cy="173" r="16" fill="#1a1a1a"/>
                <circle cx="305" cy="173" r="7" fill="#333"/>
            </g>
            <path d="M355 132 L375 127 L375 142 L355 147" fill="rgba(200,220,255,0.6)"/>
            <path d="M45 132 L25 127 L25 142 L45 147" fill="rgba(255,100,100,0.4)"/>
            <rect x="360" y="108" width="11" height="32" fill="#222" stroke="#444" rx="2"/>
            <rect x="148" y="118" width="20" height="4" fill="#333" rx="2"/>
            <rect x="238" y="118" width="20" height="4" fill="#333" rx="2"/>
        </svg>`;
    }
}

// ===== RENDER MODELS =====
function renderModels(filter = 'all') {
    const grid = document.getElementById('modelsGrid');
    if (!grid) return;
    grid.innerHTML = '';

    const models = typeof MB_MODELS !== 'undefined' ? MB_MODELS : [];
    const filtered = filter === 'all' ? models : models.filter(m => m.category.includes(filter));

    filtered.forEach((model, i) => {
        const card = document.createElement('div');
        card.className = 'car-card rounded-2xl reveal';
        card.style.animationDelay = `${i * 0.05}s`;

        // Mouse glow effect
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            card.style.setProperty('--mouse-x', `${x}%`);
            card.style.setProperty('--mouse-y', `${y}%`);
        });

        const color = model.colors[0];
        const isElectric = model.category.includes('electric');

        card.innerHTML = `
            <div class="car-image-container flex items-center justify-center">
                ${getCarSVG(model.id, color)}
            </div>
            <div class="p-6 relative z-10">
                <div class="flex justify-between items-start mb-3">
                    <div>
                        <h3 class="font-orbitron text-lg font-bold text-white">${model.name}</h3>
                        <p class="text-xs text-gray-500 mt-1">${model.engine}</p>
                    </div>
                    <span class="font-orbitron text-sm text-gray-300">${model.price}</span>
                </div>

                <p class="text-gray-400 text-sm mb-4 line-clamp-2">${model.description}</p>

                <div class="grid grid-cols-3 gap-2 mb-4">
                    <div class="bg-white/5 rounded-lg p-2 text-center">
                        <div class="font-orbitron text-lg text-white">${model.power}</div>
                        <div class="text-[10px] text-gray-500 uppercase tracking-wider">л.с.</div>
                    </div>
                    <div class="bg-white/5 rounded-lg p-2 text-center">
                        <div class="font-orbitron text-lg text-white">${model.accel}</div>
                        <div class="text-[10px] text-gray-500 uppercase tracking-wider">0-100</div>
                    </div>
                    <div class="bg-white/5 rounded-lg p-2 text-center">
                        <div class="font-orbitron text-lg text-white">${isElectric ? '⚡' : '⛽'}</div>
                        <div class="text-[10px] text-gray-500 uppercase tracking-wider">${isElectric ? 'EV' : 'ICE'}</div>
                    </div>
                </div>

                <div class="flex gap-2 mb-4">
                    ${model.colors.map((c, idx) => `
                        <div class="color-dot ${idx === 0 ? 'active' : ''}"
                             style="background: ${c}; box-shadow: 0 0 10px ${c}40"
                             onclick="changeCardColor('${model.id}', '${c}', this)"></div>
                    `).join('')}
                </div>

                <div class="flex gap-3">
                    <button onclick="open3DViewer('${model.id}')"
                            class="flex-1 bg-white text-black py-3 rounded-xl font-orbitron text-xs tracking-wider hover:bg-gray-200 transition-all duration-300 flex items-center justify-center gap-2 group">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                        </svg>
                        3D
                    </button>
                    <button onclick="quickPurchase('${model.id}')"
                            class="flex-1 bg-white/10 text-white border border-white/20 py-3 rounded-xl font-orbitron text-xs tracking-wider hover:bg-white/20 transition-all duration-300">
                        ЗАЯВКА
                    </button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });

    // Populate selects
    if (mbForms) mbForms.populateSelects();
}

function changeCardColor(id, color, el) {
    const card = el.closest('.car-card');
    if (!card) return;
    const svg = card.querySelector('svg');
    if (!svg) return;
    const grad = svg.querySelector('linearGradient');
    if (grad) {
        grad.querySelector('stop').style.stopColor = color;
    }
    card.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
    el.classList.add('active');
}

function filterModels(cat) {
    document.querySelectorAll('.filter-chip').forEach(b => b.classList.remove('active'));
    if (event && event.target) event.target.classList.add('active');
    renderModels(cat);
}

// ===== 3D VIEWER =====
function open3DViewer(modelId) {
    const models = typeof MB_MODELS !== 'undefined' ? MB_MODELS : [];
    const model = models.find(m => m.id === modelId);
    if (!model) return;

    document.getElementById('viewerTitle').textContent = model.name;
    document.getElementById('viewerSubtitle').textContent = `${model.price} • ${model.engine}`;
    document.getElementById('viewerModal').classList.add('active');
    document.body.style.overflow = 'hidden';

    // Color buttons
    const colorsDiv = document.getElementById('viewerColors');
    if (colorsDiv) {
        colorsDiv.innerHTML = model.colors.map(c => `
            <div class="w-8 h-8 rounded-full cursor-pointer border-2 border-transparent hover:border-white transition"
                 style="background: ${c}" onclick="update3DColor('${c}')"></div>
        `).join('');
    }

    // Init viewer
    setTimeout(() => {
        mbViewer = new MB3DViewer();
        mbViewer.init(document.getElementById('viewerCanvas'), model);
        document.getElementById('viewerLoading').style.display = 'none';
    }, 100);
}

function update3DColor(color) {
    if (mbViewer) mbViewer.updateColor(color);
}

function resetCamera() {
    if (mbViewer) mbViewer.resetCamera();
}

function toggleAutoRotate() {
    if (!mbViewer) return;
    const active = mbViewer.toggleAutoRotate();
    document.getElementById('rotateBtn').classList.toggle('active', active);
}

function toggleWireframe() {
    if (!mbViewer) return;
    const active = mbViewer.toggleWireframe();
    document.getElementById('wireBtn').classList.toggle('active', active);
}

function toggleLights() {
    if (mbViewer) mbViewer.toggleLights();
}

function toggleExplode() {
    if (mbViewer) mbViewer.toggleExplode();
}

function closeViewer() {
    document.getElementById('viewerModal').classList.remove('active');
    document.body.style.overflow = '';
    if (mbViewer) {
        mbViewer.dispose();
        mbViewer = null;
    }
}

// ===== FORMS =====
function handlePurchase(e) {
    if (mbForms) mbForms.handlePurchase(e);
}

function handleBooking(e) {
    if (mbForms) mbForms.handleBooking(e);
}

function quickPurchase(modelId) {
    if (mbForms) mbForms.quickPurchase(modelId);
}

function openBookingModal(type) {
    if (mbForms) mbForms.openBookingModal(type);
}

function closeBookingModal() {
    if (mbForms) mbForms.closeBookingModal();
}

function showNotification(title, text) {
    if (mbForms) mbForms.showNotification(title, text);
}

function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
}

// ===== COUNTER ANIMATION =====
function animateCounters() {
    document.querySelectorAll('.counter').forEach(counter => {
        const target = +counter.dataset.target;
        const duration = 2000;
        const increment = target / (duration / 16);
        let current = 0;

        const update = () => {
            current += increment;
            if (current < target) {
                counter.textContent = Math.floor(current);
                requestAnimationFrame(update);
            } else {
                counter.textContent = target;
            }
        };
        update();
    });
}

// ===== SCROLL REVEAL =====
function handleScroll() {
    document.querySelectorAll('.reveal').forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.85) {
            el.classList.add('visible');
        }
    });
}

// ===== NAVBAR SCROLL =====
function handleNavScroll() {
    const nav = document.getElementById('navbar');
    if (!nav) return;
    if (window.scrollY > 100) {
        nav.classList.add('scrolled');
    } else {
        nav.classList.remove('scrolled');
    }
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    initStarfield();
    renderModels();

    mbForms = new MBForms();
    mbForms.populateSelects();

    window.addEventListener('scroll', () => {
        handleScroll();
        handleNavScroll();
    });
    handleScroll();

    // Counter observer
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounters();
                observer.disconnect();
            }
        });
    });
    const statsSection = document.querySelector('.counter')?.closest('section');
    if (statsSection) observer.observe(statsSection);
});

// ===== RESIZE =====
window.addEventListener('resize', () => {
    if (mbViewer) {
        mbViewer.resize(window.innerWidth, window.innerHeight);
    }
    if (bgCamera && bgRenderer) {
        bgCamera.aspect = window.innerWidth / window.innerHeight;
        bgCamera.updateProjectionMatrix();
        bgRenderer.setSize(window.innerWidth, window.innerHeight);
    }
});

// ===== KEYBOARD =====
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeViewer();
        closeBookingModal();
    }
});
