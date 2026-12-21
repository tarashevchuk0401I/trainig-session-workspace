import type { LoadState } from '../hooks/useSessionsWorkspace.ts'
import type { Session } from '../model/types.ts'
import './SessionsList.css'

interface SessionsListProps {
  loadState: LoadState
  loadError: string | null
  sessions: Session[]
  onRetry: () => void
}

const STATUS_LABELS: Record<Session['status'], string> = {
  scheduled: 'Scheduled',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

function formatStartAt(startAt: string): string {
  const parsed = new Date(startAt)
  if (Number.isNaN(parsed.getTime())) {
    return startAt
  }
  return parsed.toLocaleString()
}

export function SessionsList({ loadState, loadError, sessions, onRetry }: SessionsListProps) {
  if (loadState === 'loading' || loadState === 'idle') {
    return <p className="sessions-list__status">Loading sessions…</p>
  }

  if (loadState === 'error') {
    return (
      <div className="sessions-list__status" role="alert">
        <p>{loadError ?? 'Something went wrong while loading sessions.'}</p>
        <button type="button" onClick={onRetry}>
          Try again
        </button>
      </div>
    )
  }

  if (sessions.length === 0) {
    return <p className="sessions-list__status">No sessions match this filter.</p>
  }

  return (
    <ul className="sessions-list">
      {sessions.map((session) => (
        <li key={session.id} className="sessions-list__item">
          <span className="sessions-list__title">{session.title}</span>
          <span className="sessions-list__status-badge">{STATUS_LABELS[session.status]}</span>
          <span className="sessions-list__start-at">{formatStartAt(session.startAt)}</span>
        </li>
      ))}
    </ul>
  )
}
