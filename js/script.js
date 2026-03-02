// Initialize AOS
AOS.init({ duration: 800, easing: 'ease-out-cubic', once: true });

// =====================
// PARTICLE BACKGROUND
// =====================
const canvas = document.getElementById('particles-canvas');
const ctx = canvas.getContext('2d');
let W = canvas.width = window.innerWidth;
let H = canvas.height = window.innerHeight;

const PARTICLE_COUNT = 80;
const particles = [];

class Particle {
    constructor() { this.reset(); }
    reset() {
        this.x = Math.random() * W;
        this.y = Math.random() * H;
        this.r = Math.random() * 1.5 + 0.4;
        this.speedX = (Math.random() - 0.5) * 0.3;
        this.speedY = (Math.random() - 0.5) * 0.3;
        this.alpha = Math.random() * 0.5 + 0.1;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 212, 255, ${this.alpha})`;
        ctx.fill();
    }
}

for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

function drawLine(p1, p2) {
    const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
    if (dist < 100) {
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = `rgba(0, 212, 255, ${0.08 * (1 - dist / 100)})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    for (let i = 0; i < particles.length; i++)
        for (let j = i + 1; j < particles.length; j++)
            drawLine(particles[i], particles[j]);
    requestAnimationFrame(animateParticles);
}
animateParticles();

window.addEventListener('resize', () => {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
});

// =====================
// TYPING EFFECT
// =====================
const typingEl = document.getElementById('typing-text');
const roles = ['Software Developer', 'AI Enthusiast', 'CSE Student', 'Problem Solver', 'ML Engineer'];
let rIdx = 0, cIdx = 0, deleting = false;

function type() {
    const current = roles[rIdx];
    if (deleting) {
        typingEl.textContent = current.substring(0, cIdx - 1);
        cIdx--;
    } else {
        typingEl.textContent = current.substring(0, cIdx + 1);
        cIdx++;
    }

    let speed = deleting ? 50 : 100;
    if (!deleting && cIdx === current.length) { speed = 2200; deleting = true; }
    else if (deleting && cIdx === 0) { deleting = false; rIdx = (rIdx + 1) % roles.length; speed = 400; }

    setTimeout(type, speed);
}
type();

// =====================
// NAVBAR SCROLL & ACTIVE LINK
// =====================
const navbar = document.getElementById('navbar');
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
    // Scrolled class
    navbar.classList.toggle('scrolled', window.scrollY > 60);

    // Back to top
    btt.classList.toggle('show', window.scrollY > 400);

    // Active nav link
    let current = '';
    sections.forEach(s => {
        if (window.scrollY >= s.offsetTop - 120) current = s.getAttribute('id');
    });
    navLinks.forEach(l => {
        l.classList.remove('active');
        if (l.getAttribute('href') === '#' + current) l.classList.add('active');
    });
});

// =====================
// MOBILE MENU
// =====================
const menuBtn = document.getElementById('menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
menuBtn.addEventListener('click', () => mobileMenu.classList.toggle('open'));
document.querySelectorAll('.mob-link').forEach(l => {
    l.addEventListener('click', () => mobileMenu.classList.remove('open'));
});

// =====================
// SKILL PROGRESS BARS (Scroll Triggered)
// =====================
const progressBars = document.querySelectorAll('.progress');
const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const bar = entry.target;
            const targetW = bar.getAttribute('data-w') + '%';
            bar.style.width = targetW;
            skillObserver.unobserve(bar);
        }
    });
}, { threshold: 0.4 });

progressBars.forEach(bar => skillObserver.observe(bar));

// =====================
// BACK TO TOP
// =====================
const btt = document.getElementById('back-to-top');
btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// =====================
// CONTACT FORM
// =====================
const form = document.getElementById('contact-form');
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const originalBtnHTML = btn.innerHTML;

    // Loading State
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    btn.disabled = true;

    const formData = new FormData(form);
    const object = Object.fromEntries(formData);
    const json = JSON.stringify(object);

    try {
        const response = await fetch(form.action, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: json
        });

        const result = await response.json();

        if (response.status === 200) {
            btn.innerHTML = '<i class="fas fa-check"></i> Message Sent!';
            btn.style.background = '#00c864';
            form.reset();
        } else {
            console.error(result);
            btn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Error!';
            btn.style.background = '#ff4d4d';
        }
    } catch (error) {
        console.error(error);
        btn.innerHTML = '<i class="fas fa-wifi"></i> Network Error';
        btn.style.background = '#ff4d4d';
    } finally {
        setTimeout(() => {
            btn.innerHTML = originalBtnHTML;
            btn.style.background = '';
            btn.disabled = false;
        }, 5000);
    }
});
