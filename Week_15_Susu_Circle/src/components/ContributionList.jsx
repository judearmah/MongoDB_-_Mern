import { formatDate } from '../utils/dates'
import { formatAmount } from '../utils/totals'

function ContributionList({ contributions }) {
  // Newest first. Sorting a copy keeps the saved array untouched.
  const sorted = [...contributions].sort((a, b) =>
    a.date < b.date ? 1 : a.date > b.date ? -1 : String(b._id).localeCompare(String(a._id)),
  )

  return (
    <section
      aria-labelledby="history-title"
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2 id="history-title" className="text-xl font-semibold text-slate-900">
        Contribution history
      </h2>
      {sorted.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">No contributions recorded yet.</p>
      ) : (
        <ul className="mt-3 divide-y divide-slate-100">
          {sorted.map((contribution) => (
            <li key={contribution._id} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span className="min-w-0 break-words text-slate-700">
                {contribution.memberName}
                <span className="block text-xs text-slate-500">{formatDate(contribution.date)}</span>
              </span>
              <span className="shrink-0 font-semibold text-emerald-700">
                {formatAmount(contribution.amount)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default ContributionList
