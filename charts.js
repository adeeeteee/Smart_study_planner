document.addEventListener("DOMContentLoaded", async () => {
    // Check if user is authenticated
    if (!AuthAPI.isAuthenticated()) {
        window.location.href = 'index.html';
        return;
    }

    try {
        const tasks = await TaskAPI.getAll();

        const completed = tasks.filter(t => t.status === "completed").length;
        const pending = tasks.length - completed;

        new Chart(document.getElementById("statusChart"), {
            type: "pie",
            data: {
                labels: ["Completed", "Pending"],
                datasets: [{
                    data: [completed, pending]
                }]
            }
        });
    } catch (error) {
        console.error('Error loading chart data:', error);
    }
});
