let currentUsername = "";

const setup = document.getElementById("setup");
const session = document.getElementById("session");
const endScreen = document.getElementById("end");

const timerEl = document.getElementById("timer");
const violationsEl = document.getElementById("violations");
const lectureFrame = document.getElementById("lectureFrame");

const musicEl = document.getElementById("focusMusic");
const musicToggle = document.getElementById("musicToggle");

let timeLeft = 0;
let interval = null;
let violations = 0;
let sessionActive = false;

const MAX_VIOLATIONS = 3;
let lastViolationTime = 0;
const COOLDOWN = 3000;

document.addEventListener("visibilitychange", () => {
    if (sessionActive && document.hidden) {
        registerViolation();
    }
});

function registerViolation() {
    const now = Date.now();
    if (now - lastViolationTime < COOLDOWN) return;
    lastViolationTime = now;

    violations++;
    violationsEl.innerText = `Violations: ${violations}`;

    if (violations >= MAX_VIOLATIONS) {
        failSession();
    }
}

function failSession() {
    clearInterval(interval);
    musicEl.pause();
    alert("SESSION FAILED");
    location.reload();
}

function startSession() {
    currentUsername = document.getElementById("username").value.trim();
    const minutes = parseInt(document.getElementById("duration").value);
    const url = document.getElementById("lectureUrl").value.trim();

    if (!currentUsername || !minutes || !url) {
        alert("Fill all fields");
        return;
    }

    setup.classList.add("hidden");
    session.classList.remove("hidden");

    sessionActive = true;

    lectureFrame.src = convertToEmbed(url);

    if (musicToggle.checked) {
        musicEl.play().catch(() => {});
    }

    timeLeft = minutes * 60;
    timerEl.innerText = format(timeLeft);

    interval = setInterval(() => {
        timeLeft--;
        timerEl.innerText = format(timeLeft);

        if (timeLeft <= 0) {
            clearInterval(interval);
            musicEl.pause();

            fetch("/save_score", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    username: currentUsername,
                    points: minutes * 10
                })
            });

            session.classList.add("hidden");
            endScreen.classList.remove("hidden");
        }
    }, 1000);
}

function format(sec) {
    return `${Math.floor(sec / 60)}:${(sec % 60).toString().padStart(2, "0")}`;
}

function convertToEmbed(url) {
    if (url.includes("youtube.com/watch")) {
        const id = new URL(url).searchParams.get("v");
        return `https://www.youtube.com/embed/${id}?autoplay=1`;
    }
    if (url.includes("youtu.be")) {
        const id = url.split("youtu.be/")[1];
        return `https://www.youtube.com/embed/${id}?autoplay=1`;
    }
    return url;
}

