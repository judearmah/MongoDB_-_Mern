# Notes App

A small notes app built with React (Vite), React Router and Tailwind CSS. Step 5 of the notes-app exercise: sharing data. The notes live in a Context, so no page passes notes down as props. Next week the notes are saved to a server.

## Routes

| Route | Page |
| --- | --- |
| `/` | All notes, with the new note form, Pin, Edit, Delete and Clear all |
| `/pinned` | Only the pinned notes |
| `/note/:id` | One note in full, with Edit, Pin, Delete and a "Back to notes" link. An unknown id shows "Note not found" |
| `/note/:id/edit` | The edit form, loaded with the note. Saving returns to the note |
| `*` | Page not found |

## The form

A `NoteForm` component is used for both adding and editing. Its fields:

- **Title** (text)
- **Note** (textarea)
- **Category** (select: General, Study, Personal, Ideas)
- **Pin this note** (checkbox)

### Validation rules

| Field | Rule |
| --- | --- |
| Title | Required, at least 3 characters (spaces around it are ignored) |
| Note | Required |
| Category | Must be one of the listed categories |

Errors appear under the field they belong to, and the first invalid field gets focus. After the first submit attempt the errors update as you type. A note is only added or saved when the form is valid.

After adding, the form resets and the new note appears in the list, with a message and a "View note" link.

## How the form is built

- **One values object, one `handleChange`:** every input is controlled and lives in a single `values` object (`src/hooks/useForm.js`). The same `handleChange` handles text, select and checkbox inputs.
- **Validation is a separate plain function:** `validateNote(values)` in `src/utils/validation.js` returns an object of error messages. An empty object means the form is valid.
- **Reusable `Field` component:** `src/components/Field.jsx` renders the label, the control (`input`, `textarea` or `select`) and the error message. The title, note and category fields all use it, and it sets `aria-invalid` and `aria-describedby`.

## Sharing the notes (Context and hooks)

- `NotesProvider` (`src/context/NotesContext.jsx`) holds the notes, `addNote`, `updateNote`, `deleteNote`, `togglePin` and `clearAll`, plus the loading `status`, `error` and `retry`. It wraps the app in `main.jsx`.
- `useNotes()` (`src/hooks/useNotes.js`) reads the context and throws a clear error when used outside the provider.
- `useLocalStorage` (`src/hooks/useLocalStorage.js`) saves the notes and loads them back on start.
- `useFetch` (`src/hooks/useFetch.js`) loads `public/notes.json`. It only runs when nothing is saved in localStorage.
- The Header shows `Notes (N)` and a pinned count using `useNotes()`.

## Project structure

```
public/
  notes.json
src/
  context/     NotesContext.jsx  NotesContextObject.js
  components/  Header  Navbar  DataGate  Field  NoteForm  NoteList  NoteCard
  hooks/       useNotes.js  useLocalStorage.js  useFetch.js  useForm.js
  pages/       NotesPage  PinnedPage  NoteDetail  EditNotePage  NotFound
  utils/       noteData.js  validation.js  categories.js
  App.jsx
  main.jsx
vercel.json
```

## Run it

```bash
npm install
npm run dev
```

To get the starter notes back, clear this site's data in your browser's developer tools (Application, then Local Storage) and refresh.
