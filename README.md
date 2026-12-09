# Taskly - Interactive To-Do List with LocalStorage

InternCircle Project 02, Fullstack Web Development.
A to-do app built with HTML5, CSS3 and vanilla JavaScript. Tasks can be added, completed, deleted, filtered and cleared, and they are still there after the page is reloaded.

## Features
- Add a task with the Add button or the Enter key
- Empty and spaces-only tasks are rejected with a message
- Mark a task done (custom checkbox) or undo it, and delete a task
- All / Active / Done filters
- Remaining-task counter ("3 tasks left") plus total, active, done and a progress bar
- Clear completed button
- Tasks saved in the browser with localStorage and restored on reload
- Corrupted or invalid saved data never breaks the app
- Responsive layout for phone, tablet and desktop, with keyboard focus styles

## Files
| File | Purpose |
|---|---|
| index.html | The page structure: form, filters, empty list, counter, side summary |
| style.css | All design: layout (Grid, Flexbox), colours, custom checkbox, responsive rules |
| app.js | All behaviour: tasks array, render(), events, save/load with localStorage |
| README.md | This file |

## Run it
1. Open the `interactive-todo-list` folder in VS Code (File > Open Folder).
2. Install the Live Server extension (Extensions icon, search "Live Server").
3. Right-click `index.html` and choose "Open with Live Server".

## Check your saved data
Press F12 > Application tab > Local Storage > your address > key `tasks`.

## Publish with GitHub Pages
1. Create a public GitHub repository and upload the files (index.html at the top level).
2. Settings > Pages > Deploy from a branch > `main` > `/ (root)` > Save.
3. Open the link GitHub shows and test it.

## How data is saved and loaded
All tasks are kept in one JavaScript array named `tasks`. After every change `saveTasks()` converts the array to text with `JSON.stringify()` and stores it in localStorage under the key `tasks`. When the page opens, `loadTasks()` reads that text and converts it back with `JSON.parse()` inside a try/catch. If the data is missing, not valid JSON, not an array, or contains broken items, the app starts with an empty or cleaned list instead of crashing.
