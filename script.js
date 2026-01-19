console.log("script çalıştı ✅");

const heartWrap = document.getElementById("heartWrap");
const ball = document.getElementById("ball");
const treeWrap = document.getElementById("treeWrap");
const branches = Array.from(document.querySelectorAll(".branch"));
const leafHearts = document.getElementById("leafHearts");
const textPanel = document.getElementById("textPanel");
const typeArea = document.getElementById("typeArea");

const giftWrap = document.getElementById("giftWrap");
const giftBtn = document.getElementById("giftBtn");
const overlay = document.getElementById("surpriseOverlay");
const overlayHearts = document.getElementById("overlayHearts");

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

let started = false;

// iPhone/mobil tespiti
const isMobile = window.matchMedia("(max-width: 600px)").matches;

// başlangıçta overlay kapalı kalsın
overlay.classList.add("hidden");

function prepBranches() {
    branches.forEach(p => {
        const len = p.getTotalLength();
        p.style.strokeDasharray = `${len}`;
        p.style.strokeDashoffset = `${len}`;
    });
}

function animateDrawPath(path, duration = 900, delay = 0) {
    return path.animate(
        [
            { strokeDashoffset: path.style.strokeDasharray },
            { strokeDashoffset: "0" }
        ],
        { duration, delay, easing: "cubic-bezier(.2,.9,.2,1)", fill: "forwards" }
    ).finished;
}

function setBallAtHeartCenter() {
    const rect = heartWrap.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    ball.style.left = `${cx}px`;
    ball.style.top = `${cy}px`;
}

async function heartToBall() {
    setBallAtHeartCenter();

    heartWrap.animate(
        [{ transform: "translate(-50%,-50%) scale(1)" }, { transform: "translate(-50%,-50%) scale(0.85)" }],
        { duration: 180, easing: "ease-out" }
    );

    ball.style.opacity = "1";
    ball.animate(
        [{ transform: "translate(-50%,-50%) scale(0)" }, { transform: "translate(-50%,-50%) scale(1)" }],
        { duration: 220, easing: "cubic-bezier(.2,.9,.2,1)", fill: "forwards" }
    );

    await sleep(160);
    heartWrap.style.opacity = "0";
    heartWrap.style.pointerEvents = "none";
    await sleep(120);
}

async function dropBall() {
    const stageH = window.innerHeight;
    const groundY = stageH - 60;

    const startRect = ball.getBoundingClientRect();
    const startY = startRect.top + startRect.height / 2;

    await ball.animate(
        [
            { transform: "translate(-50%,-50%) translateY(0) scale(1)" },
            { transform: `translate(-50%,-50%) translateY(${groundY - startY}px) scale(1)` }
        ],
        { duration: 950, easing: "cubic-bezier(.1,.7,.2,1)", fill: "forwards" }
    ).finished;

    await ball.animate(
        [
            { transform: `translate(-50%,-50%) translateY(${groundY - startY}px) scale(1,1)` },
            { transform: `translate(-50%,-50%) translateY(${groundY - startY}px) scale(1.25,.75)` },
            { transform: `translate(-50%,-50%) translateY(${groundY - startY}px) scale(.95,1.05)` },
            { transform: `translate(-50%,-50%) translateY(${groundY - startY}px) scale(1,1)` }
        ],
        { duration: 260, easing: "ease-out", fill: "forwards" }
    ).finished;

    await ball.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        { duration: 250, easing: "ease-out", fill: "forwards" }
    ).finished;
}

async function growTree() {
    treeWrap.style.opacity = "1";

    await treeWrap.animate(
        [
            { opacity: 0, transform: "translate(-50%,0) scale(0.98)" },
            { opacity: 1, transform: "translate(-50%,0) scale(1)" }
        ],
        { duration: 420, easing: "ease-out", fill: "forwards" }
    ).finished;

    const trunk = document.querySelector(".trunk");
    await animateDrawPath(trunk, 1000, 0);

    const otherBranches = branches.filter(b => !b.classList.contains("trunk"));
    const tasks = otherBranches.map((b, idx) => animateDrawPath(b, 760, idx * 120));
    await Promise.all(tasks);
}

/**
 * Kalp taç oluşturma (mobilde sayı düşer)
 */
function makeBigHeartCanopy() {
    leafHearts.innerHTML = "";

    // taç kalbin merkezi (yüzdelik) — istersen buradan oynarsın
    const centerX = 50;
    const centerY = 34; // biraz yukarı
    const scale = isMobile ? 0.50 : 0.58;

    // mobilde daha az kalp = daha akıcı
    const COUNT = isMobile ? 140 : 260;

    const colors = ["#ff2b2b", "#ff5aa5", "#ff7a00", "#ffd000", "#7cff4a", "#47d7ff", "#7b61ff", "#ff4df3"];

    function heartPoint(t) {
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        return { x, y };
    }

    for (let i = 0; i < COUNT; i++) {
        const t = Math.random() * Math.PI * 2;
        const p = heartPoint(t);
        const k = Math.sqrt(Math.random()); // içini doldurmak için

        const x = p.x * k;
        const y = p.y * k;

        const xPct = centerX + (x * scale);
        const yPct = centerY - (y * scale);

        const el = document.createElement("div");
        el.className = "leaf";
        el.textContent = "❤";

        const size = (isMobile ? 12 : 14) + Math.random() * (isMobile ? 12 : 16);
        el.style.fontSize = `${size}px`;
        el.style.color = colors[Math.floor(Math.random() * colors.length)];
        el.style.left = `${xPct}%`;
        el.style.top = `${yPct}%`;

        leafHearts.appendChild(el);
    }
}

/**
 * ÖNEMLİ: Donmayı bitiren kısım.
 * Tek tek await ile beklemek yerine hepsini delay ile başlatıyoruz.
 */
function popInLeaves() {
    const leaves = Array.from(document.querySelectorAll(".leaf"));
    const step = isMobile ? 14 : 10;
    const dur = isMobile ? 300 : 420;

    let lastEnd = 0;

    leaves.forEach((el, i) => {
        const delay = i * step;
        lastEnd = Math.max(lastEnd, delay + dur);

        el.animate(
            [
                { transform: "translate(-50%,-50%) scale(0)", opacity: 0 },
                { transform: "translate(-50%,-50%) scale(1.18)", opacity: 1 },
                { transform: "translate(-50%,-50%) scale(1)", opacity: 1 }
            ],
            { duration: dur, delay, easing: "cubic-bezier(.2,.9,.2,1)", fill: "forwards" }
        );
    });

    return new Promise(res => setTimeout(res, lastEnd + 40));
}

async function moveTreeRightAndShrink() {
    await treeWrap.animate(
        [
            { transform: "translate(-50%,0) scale(1)", opacity: 1 },
            { transform: isMobile ? "translate(-50%,0) scale(0.92)" : "translate(10%,0) scale(0.86)", opacity: 1 }
        ],
        { duration: 800, easing: "cubic-bezier(.2,.9,.2,1)", fill: "forwards" }
    ).finished;
}

async function typewriter(lines) {
    typeArea.innerHTML = "";
    textPanel.style.opacity = "1";
    textPanel.style.pointerEvents = "auto";

    textPanel.animate(
        [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 520, easing: "ease-out", fill: "forwards" }
    );

    const cursor = document.createElement("span");
    cursor.className = "cursor";
    cursor.textContent = "|";
    typeArea.appendChild(cursor);

    const writeChar = async (ch) => {
        cursor.insertAdjacentText("beforebegin", ch);
        await sleep((isMobile ? 18 : 26) + Math.random() * (isMobile ? 14 : 22));
    };

    for (const line of lines) {
        for (const ch of line) await writeChar(ch);
        await writeChar("\n");
        await sleep(220);
    }

    // yazı bitince sürpriz görünür
    giftWrap.classList.remove("hidden");
}

function spawnOverlayHearts() {
    overlayHearts.innerHTML = "";
    const colors = ["#ff2b2b", "#ff5aa5", "#ffd000", "#47d7ff", "#7b61ff"];
    const count = isMobile ? 16 : 22;

    for (let i = 0; i < count; i++) {
        const s = document.createElement("span");
        s.textContent = "💗";
        s.style.left = `${10 + Math.random() * 80}%`;
        s.style.top = `${60 + Math.random() * 30}%`;
        s.style.color = colors[Math.floor(Math.random() * colors.length)];
        s.style.animationDelay = `${Math.random() * 1.2}s`;
        s.style.fontSize = `${14 + Math.random() * 10}px`;
        overlayHearts.appendChild(s);
    }
}

async function startSequence() {
    if (started) return;
    started = true;

    prepBranches();
    await heartToBall();
    await dropBall();

    await growTree();

    makeBigHeartCanopy();
    await popInLeaves();

    await moveTreeRightAndShrink();

    await typewriter([
        "Güzelimm 🤍",
        "Bugün senin günün…",
        "İyi ki hayatıma denk",
        "geldin, iyi ki varsınn ✨",
        "Sen gülünce dünyam",
        "güzelleşiyor :)",
        "",
        "Doğum günün kutlu",
        "olsunn nice senelere 🎂💖"
    ]);
}

// mobil tıklama garantisi
heartWrap.onclick = startSequence;
heartWrap.addEventListener("click", startSequence);
heartWrap.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    startSequence();
}, { passive: false });

// sürpriz butonu
giftBtn.addEventListener("click", () => {
    spawnOverlayHearts();
    overlay.classList.remove("hidden");
    overlay.setAttribute("aria-hidden", "false");
});

// overlay kapatma (boş yere tıkla)
overlay.addEventListener("click", (e) => {
    if (e.target === overlay) {
        overlay.classList.add("hidden");
        overlay.setAttribute("aria-hidden", "true");
    }
});

// resize: tıklamadan önce topun konumu doğru kalsın
window.addEventListener("resize", () => {
    if (!started) setBallAtHeartCenter();
});

// ilk pozisyon
prepBranches();
setBallAtHeartCenter();