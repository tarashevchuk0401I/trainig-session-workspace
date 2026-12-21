import type { Session } from '../model/types.ts'

export interface CreateSessionInput {
  title: string
  startAt: string
}

const SIMULATED_DELAY_MS = 300

let sessions: Session[] = [
  {
    id: 'seed-scheduled',
    title: 'Onboarding Workshop',
    status: 'scheduled',
    startAt: '2027-01-15T10:00:00.000Z',
  },
  {
    id: 'seed-completed',
    title: 'React Fundamentals',
    status: 'completed',
    startAt: '2025-11-02T09:00:00.000Z',
  },
  {
    id: 'seed-cancelled',
    title: 'Advanced TypeScript',
    status: 'cancelled',
    startAt: '2025-12-01T13:00:00.000Z',
  },
]

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function createId(): string {
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export async function listSessions(): Promise<Session[]> {
  await delay(SIMULATED_DELAY_MS)
  return [...sessions]
}

export async function createSession(input: CreateSessionInput): Promise<Session> {
  await delay(SIMULATED_DELAY_MS)
  const session: Session = {
    id: createId(),
    title: input.title,
    status: 'scheduled',
    startAt: input.startAt,
  }
  sessions = [...sessions, session]
  return session
}
