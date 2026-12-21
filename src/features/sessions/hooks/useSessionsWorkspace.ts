import { useCallback, useEffect, useRef, useState } from 'react'
import { createSession, listSessions } from '../api/sessionsClient.ts'
import type { CreateSessionInput } from '../api/sessionsClient.ts'
import type { Session, SessionStatus } from '../model/types.ts'

export type StatusFilter = 'all' | SessionStatus
export type LoadState = 'idle' | 'loading' | 'error' | 'success'
export type CreateState = 'idle' | 'submitting' | 'error'

export function useSessionsWorkspace() {
  const [sessions, setSessions] = useState<Session[]>([])
  const [loadState, setLoadState] = useState<LoadState>('loading')
  const [loadError, setLoadError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [createState, setCreateState] = useState<CreateState>('idle')
  const [createError, setCreateError] = useState<string | null>(null)
  const submittingRef = useRef(false)

  const load = useCallback(() => {
    listSessions()
      .then((loaded) => {
        setSessions(loaded)
        setLoadState('success')
      })
      .catch((error: unknown) => {
        setLoadError(error instanceof Error ? error.message : 'Failed to load sessions.')
        setLoadState('error')
      })
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const reload = useCallback(() => {
    setLoadState('loading')
    setLoadError(null)
    load()
  }, [load])

  const submitCreate = useCallback(async (input: CreateSessionInput): Promise<boolean> => {
    if (submittingRef.current) {
      return false
    }
    submittingRef.current = true
    setCreateState('submitting')
    setCreateError(null)
    try {
      const created = await createSession(input)
      setSessions((current) => [...current, created])
      setCreateState('idle')
      return true
    } catch (error) {
      setCreateError(error instanceof Error ? error.message : 'Failed to create session.')
      setCreateState('error')
      return false
    } finally {
      submittingRef.current = false
    }
  }, [])

  const filteredSessions =
    statusFilter === 'all' ? sessions : sessions.filter((session) => session.status === statusFilter)

  return {
    filteredSessions,
    loadState,
    loadError,
    reload,
    statusFilter,
    setStatusFilter,
    createState,
    createError,
    submitCreate,
  }
}
