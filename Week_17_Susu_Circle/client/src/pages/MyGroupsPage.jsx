import { Link } from 'react-router-dom'
import PaginatedGroupsView from '../components/PaginatedGroupsView'
import { useAuth } from '../hooks/useAuth'

function MyGroupsPage({ members, contributions }) {
  const { user } = useAuth()

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Groups</h1>
          <p className="mt-1 text-sm text-slate-600">
            Savings circles created by {user ? user.email : 'your account'}.
          </p>
        </div>
        <Link
          to="/groups/new"
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
        >
          Create group
        </Link>
      </div>

      <PaginatedGroupsView
        endpoint="/groups/mine"
        members={members}
        contributions={contributions}
      />
    </div>
  )
}

export default MyGroupsPage
