// Check if user is authenticated
if (!AuthAPI.isAuthenticated()) {
    window.location.href = 'index.html';
}

let seconds = 1500; // 25 min
let interval = null;

function updateDisplay() {
    const m = String(Math.floor(seconds / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    document.getElementById("timerDisplay").textContent = `${m}:${s}`;
}

document.getElementById("startBtn").onclick = () => {
    if (interval) return;
    interval = setInterval(() => {
        seconds--;
        updateDisplay();
        if (seconds === 0) {
            clearInterval(interval);
            interval = null;
            alert("Time's up! Take a break 🎉");
        }
    }, 1000);
};

document.getElementById("resetBtn").onclick = () => {
    clearInterval(interval);
    interval = null;
    seconds = 1500;
    updateDisplay();
};

updateDisplay();
