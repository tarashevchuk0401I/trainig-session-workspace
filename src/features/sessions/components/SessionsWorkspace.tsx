import { useState } from 'react'
import { CreateSessionForm } from './CreateSessionForm.tsx'
import { SessionsList } from './SessionsList.tsx'
import { SessionsStatusFilter } from './SessionsStatusFilter.tsx'
import { useSessionsWorkspace } from '../hooks/useSessionsWorkspace.ts'
import './SessionsWorkspace.css'

export function SessionsWorkspace() {
  const {
    filteredSessions,
    loadState,
    loadError,
    reload,
    statusFilter,
    setStatusFilter,
    createState,
    createError,
    submitCreate,
  } = useSessionsWorkspace()
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false)

  return (
    <section className="sessions-workspace">
      <h1>Training sessions</h1>
      <SessionsStatusFilter value={statusFilter} onChange={setStatusFilter} />
      <SessionsList loadState={loadState} loadError={loadError} sessions={filteredSessions} onRetry={reload} />
      <button
        type="button"
        className="sessions-workspace__toggle-create"
        onClick={() => setIsCreateFormOpen((open) => !open)}
      >
        {isCreateFormOpen ? 'Cancel' : 'New session'}
      </button>
      {isCreateFormOpen ? (
        <CreateSessionForm
          onSubmit={submitCreate}
          submitting={createState === 'submitting'}
          submitError={createState === 'error' ? createError : null}
        />
      ) : null}
    </section>
  )
}
