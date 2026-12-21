export type SessionStatus = 'scheduled' | 'completed' | 'cancelled'

export interface Session {
  id: string
  title: string
  status: SessionStatus
  startAt: string
}
