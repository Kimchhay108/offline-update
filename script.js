class NotesApp {
    constructor() {
        this.notes = [];
        this.activeIndex = null; 
        this.init();
    }

    init() {
        this.attachEvents();
		this.loadNotes();
        this.renderNotes();

		if (this.activeIndex !== null) {
       		this.loadNote(this.activeIndex);
   		 }
    }

    attachEvents() {
        // Add note button
        document.getElementById("addNoteBtn").addEventListener("click", () => {
            this.addNote();
        });

        // Save note button
        document.getElementById("saveBtn").addEventListener("click", () => {
            this.saveNote();
        });
    }

    //  Add new note 
    addNote() {
        const newNote = {
				title: "Untitled Note",
				content: "",
				date: new Date().toLocaleString('en-US', {
				month: 'short',
				day: 'numeric',
				year: 'numeric',
				hour: '2-digit',
				minute: '2-digit',
				hour12: true
			})
        };

        this.notes.unshift(newNote);
        this.activeIndex = 0;
		this.saveNotes();
        this.renderNotes();
        this.loadNote(this.activeIndex);
    }

	
    //  Save note after editing 
    saveNote() {
		if (this.activeIndex === null) return;

		const title = document.querySelector("input[placeholder='Title']").value;
		const content = document.querySelector("textarea").value;

		this.notes[this.activeIndex].title = title || "Untitled Note";
		this.notes[this.activeIndex].content = content;
		this.notes[this.activeIndex].date = new Date().toLocaleString('en-US', {
																					month: 'short',
																					day: 'numeric',
																					year: 'numeric',
																					hour: '2-digit',
																					minute: '2-digit',
																					hour12: true
																				})
		this.saveNotes();
		this.renderNotes();

		// Update last update display
		const dateElement = document.getElementById("noteLastUpdate");
		if (dateElement) {
			dateElement.textContent = `Last Update: ${this.notes[this.activeIndex].date}`;
		}
	}
	//	This will save everytime you CRUD
	saveNotes() {
		localStorage.setItem('notes', JSON.stringify(this.notes));
	}

    //  Load note into Title + Content area 
    loadNote(index) {

		this.activeIndex = index;
		const note = this.notes[index];

		document.querySelector("input[placeholder='Title']").value = note.title;
		document.querySelector("textarea").value = note.content;

		const dateElement = document.getElementById("noteLastUpdate");
		if (dateElement) {
			dateElement.textContent = `Last Update: ${note.date}`;
		}

		this.renderNotes();
	}

	//	Check if LocalStorage has saved notes and load them.
	loadNotes() {
		const savedNotes = localStorage.getItem('notes');
		if (savedNotes) {
			this.notes = JSON.parse(savedNotes);
			if (this.notes.length > 0) this.activeIndex = 0; // first note active
		}
	}

    //  Render left-side notes list 
    renderNotes() {
        const list = document.querySelector(".sidebar-notes");
        list.innerHTML = "";

        this.notes.forEach((note, index) => {
            const div = document.createElement("div");
            div.className = "p-2 mb-3 rounded-3 note-box" + (this.activeIndex === index ? " active" : "");

            div.innerHTML = `
                <div class="d-flex justify-content-between align-items-center">
                    <p class="mb-1">
						${note.title.length > 30 ? note.title.slice(0, 20) + "..." : note.title || ""}
					</p>
                    <i class="fa-solid fa-trash icon-hover"></i>
                </div>
                <p class="mb-1 text-muted">
					${note.content.length > 30 ? note.content.slice(0, 30) + "..." : note.content || "No content"}
				</p>

                <p class="text-muted" style="font-size: 12px;">${note.date}</p>
            `;

            // Clicking note loads it
            div.addEventListener("click", () => this.loadNote(index));

            // Clicking trash deletes it
            div.querySelector(".fa-trash").addEventListener("click", (e) => {
                e.stopPropagation();
                this.notes.splice(index, 1);

                if (this.notes.length > 0) {
					this.activeIndex = 0;
					this.loadNote(this.activeIndex);
				} else {
					this.activeIndex = null;
					// clear input fields if no notes left
					document.querySelector("input[placeholder='Title']").value = "";
					document.querySelector("textarea").value = "";
					const dateElement = document.getElementById("noteLastUpdate");
					if (dateElement) dateElement.textContent = "";
				}
				this.saveNotes();
                this.renderNotes();
            });

            list.appendChild(div);
        });
    }
}

// Initialize app
document.addEventListener("DOMContentLoaded", () => {
    new NotesApp();
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('service-worker.js')
      .then(reg => console.log('Service Worker registered:', reg.scope))
      .catch(err => console.log('Service Worker registration failed:', err));
  });
}
