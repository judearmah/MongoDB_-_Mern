import { Link, useNavigate, useParams } from 'react-router-dom'
import DataGate from '../components/DataGate'
import ContributionList from '../components/ContributionList'
import GroupCard from '../components/GroupCard'
import PayoutOrder from '../components/PayoutOrder'
import RecordContributionForm from '../components/RecordContributionForm'

function GroupPage({
  groups,
  status,
  error,
  onRetry,
  saving,
  onTogglePaid,
  onAddMember,
  onRemoveMember,
  onRemoveGroup,
  onRecordContribution,
}) {
  const { id } = useParams()
  const navigate = useNavigate()
  const group = groups.find((item) => String(item._id) === id)

  async function removeGroup(target) {
    const removed = await onRemoveGroup(target)
    if (removed) navigate('/groups')
  }

  return (
    <div>
      <Link
        to="/groups"
        className="mb-4 inline-block rounded text-sm font-medium text-emerald-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
      >
        &larr; All groups
      </Link>

      <DataGate status={status} error={error} onRetry={onRetry}>
        {group ? (
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <div className="space-y-6">
              <GroupCard
                key={group._id}
                group={group}
                saving={saving}
                onTogglePaid={onTogglePaid}
                onAddMember={onAddMember}
                onRemoveMember={onRemoveMember}
                onRemoveGroup={removeGroup}
              />
              <PayoutOrder group={group} />
            </div>
            <div className="space-y-6">
              <RecordContributionForm
                key={group._id}
                group={group}
                saving={saving}
                onRecord={onRecordContribution}
              />
              <ContributionList contributions={group.contributions} />
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-lg font-medium text-slate-700">Group not found</p>
            <p className="mt-1 text-slate-500">There is no group with that address.</p>
          </div>
        )}
      </DataGate>
    </div>
  )
}

export default GroupPage
