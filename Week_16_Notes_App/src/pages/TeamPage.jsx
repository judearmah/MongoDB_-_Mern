import { useEffect, useState } from 'react'
import teamApi, { TEAM_TOKEN_STORAGE_KEY } from '../teamApi'

function TeamPage() {
  const [token, setToken] = useState(() => localStorage.getItem(TEAM_TOKEN_STORAGE_KEY) || '')
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [isAuthenticating, setIsAuthenticating] = useState(false)

  const [departments, setDepartments] = useState([])
  const [selectedDepartment, setSelectedDepartment] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const [peopleData, setPeopleData] = useState({ people: [], page: 1, pages: 1, total: 0 })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const timerId = setTimeout(() => {
      if (searchInput.trim() !== search) {
        setSearch(searchInput.trim())
        setPage(1)
      }
    }, 250)
    return () => clearTimeout(timerId)
  }, [searchInput, search])

  useEffect(() => {
    if (!token) return undefined
    let cancelled = false

    teamApi
      .get('/departments')
      .then(({ data }) => {
        if (!cancelled && Array.isArray(data)) {
          setDepartments(data)
        }
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [token])

  useEffect(() => {
    if (!token) return undefined
    let cancelled = false

    async function loadPeople() {
      setIsLoading(true)
      setError('')
      try {
        const result = selectedDepartment
          ? await teamApi.get(`/departments/${selectedDepartment}/people`).then(({ data }) => {
              const list = Array.isArray(data) ? data : []
              const filtered = search
                ? list.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
                : list
              return { people: filtered, page: 1, pages: 1, total: filtered.length }
            })
          : await (() => {
              const params = new URLSearchParams()
              params.set('page', String(page))
              if (search) params.set('search', search)
              return teamApi.get(`/people?${params.toString()}`).then(({ data }) => data)
            })()

        if (!cancelled) {
          setPeopleData({
            people: result.people ?? [],
            page: result.page ?? 1,
            pages: result.pages ?? 1,
            total: result.total ?? 0,
          })
        }
      } catch (caught) {
        if (cancelled) return
        if (caught.response?.status === 401) {
          localStorage.removeItem(TEAM_TOKEN_STORAGE_KEY)
          setToken('')
          setAuthError('Session expired. Please log in again.')
        } else if (caught.response) {
          setError(caught.response.data?.error || `Server error (${caught.response.status}).`)
        } else {
          setError('Could not reach team-directory-api on port 4001.')
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    loadPeople()

    return () => {
      cancelled = true
    }
  }, [token, selectedDepartment, search, page])

  async function handleAuthSubmit(event) {
    event.preventDefault()
    setAuthError('')
    setIsAuthenticating(true)
    try {
      if (mode === 'register') {
        await teamApi.post('/auth/register', { email, password })
      }
      const { data } = await teamApi.post('/auth/login', { email, password })
      localStorage.setItem(TEAM_TOKEN_STORAGE_KEY, data.token)
      setToken(data.token)
    } catch (caught) {
      setAuthError(
        caught.response?.data?.error ||
          (caught.request ? 'Could not reach team-directory-api on port 4001.' : 'Authentication failed.'),
      )
    } finally {
      setIsAuthenticating(false)
    }
  }

  function handleLogout() {
    localStorage.removeItem(TEAM_TOKEN_STORAGE_KEY)
    setToken('')
    setPeopleData({ people: [], page: 1, pages: 1, total: 0 })
  }

  if (!token) {
    return (
      <section className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">
          {mode === 'register' ? 'Create Team Directory account' : 'Team Directory Login'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Sign in to team-directory-api (port 4001) to view people and departments.
        </p>

        {authError && (
          <div role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
            {authError}
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="team-email" className="block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              id="team-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@team.local"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          <div>
            <label htmlFor="team-password" className="block text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              id="team-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          <button
            type="submit"
            disabled={isAuthenticating}
            className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {isAuthenticating ? 'Please wait...' : mode === 'register' ? 'Register' : 'Log in'}
          </button>
        </form>

        <div className="mt-4 text-center text-sm text-slate-600">
          {mode === 'register' ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'register' ? 'login' : 'register')
              setAuthError('')
            }}
            className="font-semibold text-indigo-600 hover:text-indigo-700"
          >
            {mode === 'register' ? 'Log in' : 'Register'}
          </button>
        </div>
      </section>
    )
  }

  const pageNumbers = Array.from({ length: Math.max(1, peopleData.pages) }, (_, idx) => idx + 1)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Team Directory</h1>
          <p className="text-sm text-slate-600">{peopleData.total} people found</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-700"
        >
          Sign out of Team API
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="search-people" className="sr-only">
          Search people by name
        </label>
        <input
          id="search-people"
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search people by name..."
          className="w-full max-w-xs rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
        />

        <label htmlFor="filter-department" className="sr-only">
          Filter by department
        </label>
        <select
          id="filter-department"
          value={selectedDepartment}
          onChange={(e) => {
            setSelectedDepartment(e.target.value)
            setPage(1)
          }}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
        >
          <option value="">All departments</option>
          {departments.map((dept) => (
            <option key={dept._id} value={dept._id}>
              {dept.name} ({dept.location})
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      {isLoading ? (
        <p className="text-sm text-slate-500">Loading team members...</p>
      ) : peopleData.people.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-lg font-medium text-slate-700">No people found</p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {peopleData.people.map((person) => (
            <li key={person._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-lg font-semibold text-slate-900">{person.name}</h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    person.available ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {person.available ? 'Available' : 'Unavailable'}
                </span>
              </div>
              {person.role && <p className="mt-1 text-sm text-slate-600">{person.role}</p>}
              {person.email && <p className="mt-1 text-xs text-slate-500">{person.email}</p>}
              {person.department?.name && (
                <p className="mt-3 inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                  {person.department.name}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      {!selectedDepartment && peopleData.pages > 1 && (
        <nav aria-label="Team pagination" className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <p className="text-sm text-slate-600">
            Page {peopleData.page} of {peopleData.pages} ({peopleData.total} total)
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={peopleData.page <= 1}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            {pageNumbers.map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setPage(num)}
                aria-current={num === peopleData.page ? 'page' : undefined}
                className={`rounded-md border px-3 py-1.5 text-sm font-medium ${
                  num === peopleData.page
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-indigo-400 hover:text-indigo-700'
                }`}
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(peopleData.pages, p + 1))}
              disabled={peopleData.page >= peopleData.pages}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </nav>
      )}
    </div>
  )
}

export default TeamPage
