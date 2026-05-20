document.addEventListener("DOMContentLoaded", async () => {

    // Check if user is authenticated
    if (!AuthAPI.isAuthenticated()) {
        window.location.href = 'index.html';
        return;
    }

    const form = document.getElementById("subjectForm");
    const list = document.getElementById("subjectList");

    async function loadSubjects() {
        try {
            const subs = await SubjectAPI.getAll();
            renderSubjects(subs);
        } catch (error) {
            console.error('Error loading subjects:', error);
        }
    }

    function renderSubjects(subs) {
        list.innerHTML = "";

        if (subs.length === 0) {
            list.innerHTML = "<p style='text-align:center;opacity:0.6;'>No subjects added yet.</p>";
            return;
        }

        subs.forEach((s) => {
            const percent = Math.floor((s.done / s.total) * 100);

            const div = document.createElement("div");
            div.className = "panel";
            div.style.marginTop = "15px";

            div.innerHTML = `
                <div class="panel-header">
                    <h3>${s.name}</h3>
                </div>

                <p><strong>${s.done}</strong> / ${s.total} chapters completed</p>

                <div class="progress-bar">
                    <div class="progress-fill" style="width:${percent}%"></div>
                </div>

                <p style="margin-top:8px;"><strong>${percent}% Completed</strong></p>

                <button class="btn ghost-btn deleteBtn" data-id="${s._id}">Delete</button>
            `;

            list.appendChild(div);
        });
    }

    // ADD subject
    form.addEventListener("submit", async e => {
        e.preventDefault();

        const name = document.getElementById("subName").value.trim();
        const total = Number(document.getElementById("subTotal").value);
        const done = Number(document.getElementById("subDone").value);

        if (done > total) {
            alert("Completed chapters cannot exceed total chapters");
            return;
        }

        try {
            await SubjectAPI.create({ name, total, done });
            form.reset();
            loadSubjects();
        } catch (error) {
            alert('Error adding subject: ' + error.message);
        }
    });

    // DELETE subject
    list.addEventListener("click", async (e) => {
        if (e.target.classList.contains("deleteBtn")) {
            const id = e.target.dataset.id;

            try {
                await SubjectAPI.delete(id);
                loadSubjects();
            } catch (error) {
                alert('Error deleting subject: ' + error.message);
            }
        }
    });

    loadSubjects();
});
