import type { StatusFilter } from '../hooks/useSessionsWorkspace.ts'
import './SessionsStatusFilter.css'

const STATUS_OPTIONS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

function isStatusFilter(value: string): value is StatusFilter {
  return STATUS_OPTIONS.some((option) => option.value === value)
}

interface SessionsStatusFilterProps {
  value: StatusFilter
  onChange: (value: StatusFilter) => void
}

export function SessionsStatusFilter({ value, onChange }: SessionsStatusFilterProps) {
  return (
    <div className="sessions-status-filter">
      <label htmlFor="sessions-status-filter-select">Filter by status</label>
      <select
        id="sessions-status-filter-select"
        value={value}
        onChange={(event) => {
          const next = event.target.value
          if (isStatusFilter(next)) {
            onChange(next)
          }
        }}
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
