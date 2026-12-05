import { useState } from 'react'
import { Link } from 'react-router-dom'
import Field from './Field'
import MemberRow from './MemberRow'
import { formatDate } from '../utils/dates'
import { calculateTotals, formatAmount } from '../utils/totals'
import { FREQUENCIES, validateGroup } from '../utils/validation'

function GroupCard({
  group,
  user,
  saving,
  onTogglePaid,
  onAddMember,
  onRemoveMember,
  onEditGroup,
  onRemoveGroup,
}) {
  const { _id, name, amount, frequency, startDate, members, ownerId } = group
  const [newName, setNewName] = useState('')
  const [editing, setEditing] = useState(false)
  const [editValues, setEditValues] = useState({
    name,
    amount: String(amount),
    frequency,
    startDate: startDate ? String(startDate).slice(0, 10) : '',
  })
  const [editErrors, setEditErrors] = useState({})

  const ownerEmail = typeof ownerId === 'object' && ownerId !== null ? ownerId.email : null
  const rawOwnerId = typeof ownerId === 'object' && ownerId !== null ? ownerId._id : ownerId
  const isOwner = Boolean(user && rawOwnerId && String(rawOwnerId) === String(user._id))

  const { totalCollected, totalDue, pot, percentPaid, progressText } = calculateTotals(group)

  async function handleSubmit(event) {
    event.preventDefault()
    const trimmed = newName.trim()
    if (trimmed === '') return
    // Clear the box only when the server accepted the new member.
    const added = await onAddMember(_id, trimmed)
    if (added) setNewName('')
  }

  function startEditing() {
    setEditValues({
      name,
      amount: String(amount),
      frequency,
      startDate: startDate ? String(startDate).slice(0, 10) : '',
    })
    setEditErrors({})
    setEditing(true)
  }

  function handleEditChange(event) {
    const { name: fieldName, value } = event.target
    setEditValues((current) => ({ ...current, [fieldName]: value }))
    setEditErrors((current) => ({ ...current, [fieldName]: '' }))
  }

  async function handleEditSubmit(event) {
    event.preventDefault()
    const validationErrors = validateGroup(editValues)
    if (Object.keys(validationErrors).length > 0) {
      setEditErrors(validationErrors)
      return
    }

    const updated = await onEditGroup(_id, {
      name: editValues.name.trim(),
      amount: Number(editValues.amount),
      frequency: editValues.frequency,
      startDate: editValues.startDate,
    })
    if (updated) {
      setEditing(false)
    }
  }

  function handleRemoveGroup() {
    if (window.confirm(`Delete "${name}" and all of its members and contributions?`)) {
      onRemoveGroup(group)
    }
  }

  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">{name}</h2>
      {ownerEmail && (
        <p className="mt-1 text-sm text-slate-500">
          Owner: <span className="font-medium text-slate-700">{ownerEmail}</span>
          {isOwner && (
            <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
              You
            </span>
          )}
        </p>
      )}

      {editing ? (
        <form onSubmit={handleEditSubmit} noValidate className="mt-4 space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
            Edit group
          </h3>
          <Field
            id={`edit-group-name-${_id}`}
            name="name"
            label="Group name"
            type="text"
            value={editValues.name}
            onChange={handleEditChange}
            error={editErrors.name}
          />
          <Field
            id={`edit-group-amount-${_id}`}
            name="amount"
            label="Contribution amount (GH₵)"
            type="number"
            inputMode="decimal"
            step="0.01"
            value={editValues.amount}
            onChange={handleEditChange}
            error={editErrors.amount}
          />
          <Field
            id={`edit-group-frequency-${_id}`}
            name="frequency"
            label="How often"
            as="select"
            value={editValues.frequency}
            onChange={handleEditChange}
            error={editErrors.frequency}
          >
            {FREQUENCIES.map((option) => (
              <option key={option} value={option}>
                {option.charAt(0).toUpperCase() + option.slice(1)}
              </option>
            ))}
          </Field>
          <Field
            id={`edit-group-start-${_id}`}
            name="startDate"
            label="Start date"
            type="date"
            value={editValues.startDate}
            onChange={handleEditChange}
            error={editErrors.startDate}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save changes'}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => setEditing(false)}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
          {startDate && (
            <div className="col-span-2">
              <dt className="text-slate-500">Started</dt>
              <dd className="font-semibold text-slate-900">{formatDate(startDate)}</dd>
            </div>
          )}
          <div>
            <dt className="text-slate-500">Contribution</dt>
            <dd className="font-semibold text-slate-900">
              {formatAmount(amount)} {frequency}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Pot per round</dt>
            <dd className="font-semibold text-slate-900">{formatAmount(pot)}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Total collected</dt>
            <dd className="font-semibold text-emerald-700">{formatAmount(totalCollected)}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Still due</dt>
            <dd className="font-semibold text-amber-700">{formatAmount(totalDue)}</dd>
          </div>
        </dl>
      )}

      <div className="mt-5">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">This round</span>
          <span className="font-medium text-slate-700">{progressText}</span>
        </div>
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-label={`${name} contributions paid`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percentPaid}
        >
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${percentPaid}%` }}
          />
        </div>
      </div>

      <h3 className="mt-6 text-sm font-semibold uppercase tracking-wide text-slate-500">
        Members ({members.length})
      </h3>

      {members.length === 0 ? (
        <p className="mt-2 text-sm text-slate-500">No members yet. Add the first one below.</p>
      ) : (
        <ul className="mt-2 divide-y divide-slate-100">
          {members.map((member) => (
            <MemberRow
              key={member._id}
              member={member}
              canManage={Boolean(user)}
              disabled={saving}
              onTogglePaid={() => onTogglePaid(member)}
              onRemove={() => onRemoveMember(member)}
            />
          ))}
        </ul>
      )}

      {user ? (
        <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
          <label htmlFor={`add-member-${_id}`} className="sr-only">
            New member name for {name}
          </label>
          <input
            id={`add-member-${_id}`}
            type="text"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            placeholder="New member name"
            maxLength={40}
            className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm hover:border-emerald-500 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            disabled={saving}
            className="shrink-0 rounded-md bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Add member
          </button>
        </form>
      ) : (
        <p className="mt-4 text-sm text-slate-500">
          <Link to="/login" className="font-semibold text-emerald-700 hover:underline">
            Log in
          </Link>{' '}
          to add or manage members.
        </p>
      )}

      {isOwner && (
        <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {!editing && (
            <button
              type="button"
              onClick={startEditing}
              disabled={saving}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Edit group
            </button>
          )}
          <button
            type="button"
            onClick={handleRemoveGroup}
            disabled={saving}
            className="rounded-md border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Delete group
          </button>
        </div>
      )}
    </article>
  )
}

export default GroupCard
