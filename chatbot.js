// Check if user is authenticated
if (!AuthAPI.isAuthenticated()) {
    window.location.href = 'index.html';
}

const chatBox = document.getElementById("chatBox");
const chatMessages = document.getElementById("chatMessages");

document.getElementById("sendBtn").onclick = () => {
    const text = chatBox.value.trim();
    if (!text) return;

    addMessage("You", text);
    chatBox.value = "";

    let reply = "I didn't understand that.";

    if (text.includes("hello")) reply = "Hi! How can I help you study today?";
    if (text.includes("tips")) reply = "Tip: Study in 25-min intervals with 5-min breaks!";
    if (text.includes("motivate")) reply = "You are doing great! Keep going 💪";
    if (text.includes("exam")) reply = "Make a timetable and revise regularly.";

    setTimeout(() => addMessage("Bot", reply), 500);
};

function addMessage(sender, msg) {
    const div = document.createElement("div");
    div.className = "chat-msg " + (sender === "You" ? "user" : "bot");
    div.innerHTML = `<strong>${sender}:</strong> ${msg}`;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}
