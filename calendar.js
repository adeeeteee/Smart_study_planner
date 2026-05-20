document.addEventListener("DOMContentLoaded", async () => {
    // Check if user is authenticated
    if (!AuthAPI.isAuthenticated()) {
        window.location.href = 'index.html';
        return;
    }

    const calendarEl = document.getElementById("calendar");
    const taskListEl = document.getElementById("calendarTaskList");

    const today = new Date();
    const month = today.getMonth();
    const year = today.getFullYear();

    let allTasks = [];

    // Load tasks from MongoDB
    try {
        allTasks = await TaskAPI.getAll();
    } catch (error) {
        console.error('Error loading tasks:', error);
    }

    function renderCalendar() {
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        let html = `<div class='calendar-grid'>`;

        // Empty spaces before first day
        for (let i = 0; i < firstDay; i++) html += `<div></div>`;

        for (let day = 1; day <= daysInMonth; day++) {
            html += `<div class="calendar-day" data-day="${day}">${day}</div>`;
        }

        html += `</div>`;
        calendarEl.innerHTML = html;
    }

    function loadTasksForDay(day) {
        const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;

        const filtered = allTasks.filter(t => t.dueDate === dateStr);

        taskListEl.innerHTML = "";
        if (filtered.length === 0) {
            taskListEl.innerHTML = "<li>No tasks.</li>";
            return;
        }

        filtered.forEach(t => {
            const li = document.createElement("li");
            li.textContent = t.title;
            taskListEl.appendChild(li);
        });
    }

    calendarEl.addEventListener("click", (e) => {
        if (e.target.classList.contains("calendar-day")) {
            loadTasksForDay(e.target.dataset.day);
        }
    });

    renderCalendar();
});
