import { Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import NotesPage from './pages/NotesPage'
import PinnedPage from './pages/PinnedPage'
import NoteDetail from './pages/NoteDetail'
import EditNotePage from './pages/EditNotePage'
import LoginPage from './pages/LoginPage'
import TeamPage from './pages/TeamPage'
import NotFound from './pages/NotFound'

function App() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8 md:px-6 md:py-10">
        <Routes>
          <Route path="/" element={<NotesPage />} />
          <Route path="/pinned" element={<PinnedPage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/note/:id" element={<NoteDetail />} />
          <Route path="/note/:id/edit" element={<EditNotePage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
