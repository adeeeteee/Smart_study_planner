document.addEventListener("DOMContentLoaded", async () => {
    const noteInput = document.getElementById("noteText");
    const addBtn = document.getElementById("addNoteBtn");
    const notesList = document.getElementById("notesList");

    // Check if user is authenticated
    if (!AuthAPI.isAuthenticated()) {
        window.location.href = 'index.html';
        return;
    }

    async function loadNotes() {
        try {
            const notes = await NoteAPI.getAll();
            notesList.innerHTML = "";
            notes.forEach((note) => {
                const div = document.createElement("div");
                div.className = "note-card";
                div.innerHTML = `
                    <p>${note.content}</p>
                    <button class="delete-note" data-id="${note._id}">Delete</button>
                `;
                notesList.appendChild(div);
            });
        } catch (error) {
            console.error('Error loading notes:', error);
        }
    }

    addBtn.addEventListener("click", async () => {
        const text = noteInput.value.trim();
        if (!text) return;

        try {
            await NoteAPI.create(text);
            noteInput.value = "";
            loadNotes();
        } catch (error) {
            alert('Error adding note: ' + error.message);
        }
    });

    notesList.addEventListener("click", async (e) => {
        if (e.target.classList.contains("delete-note")) {
            const id = e.target.dataset.id;
            
            try {
                await NoteAPI.delete(id);
                loadNotes();
            } catch (error) {
                alert('Error deleting note: ' + error.message);
            }
        }
    });

    loadNotes();
});
