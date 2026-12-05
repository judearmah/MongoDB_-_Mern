import { Link } from 'react-router-dom'
import DataGate from '../components/DataGate'
import GroupList from '../components/GroupList'

function GroupsPage({ groups, status, error, onRetry, user }) {
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">All groups</h1>
        {user ? (
          <Link
            to="/groups/new"
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            Create group
          </Link>
        ) : (
          <Link
            to="/login"
            className="rounded-md border border-emerald-600 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            Log in to create a group
          </Link>
        )}
      </div>
      <DataGate status={status} error={error} onRetry={onRetry}>
        <GroupList groups={groups} />
        <p className="mt-8 border-t border-slate-200 pt-4 text-sm text-slate-500">
          Your changes are saved on the server (db.json).
        </p>
      </DataGate>
    </div>
  )
}

export default GroupsPage
