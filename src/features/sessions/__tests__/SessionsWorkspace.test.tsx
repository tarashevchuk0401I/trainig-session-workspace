import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SessionsWorkspace } from '../components/SessionsWorkspace.tsx'
import type { Session } from '../model/types.ts'

const { listSessions, createSession } = vi.hoisted(() => ({
  listSessions: vi.fn(),
  createSession: vi.fn(),
}))

vi.mock('../api/sessionsClient.ts', () => ({
  listSessions,
  createSession,
}))

const seedSessions: Session[] = [
  {
    id: 'seed-scheduled',
    title: 'Morning Standup Training',
    status: 'scheduled',
    startAt: '2027-03-01T09:00:00.000Z',
  },
  {
    id: 'seed-completed',
    title: 'Retro Workshop',
    status: 'completed',
    startAt: '2026-01-10T09:00:00.000Z',
  },
]

beforeEach(() => {
  listSessions.mockReset()
  createSession.mockReset()
  listSessions.mockResolvedValue(seedSessions)
})

describe('SessionsWorkspace', () => {
  it('shows a loading state and then the loaded sessions with title, status, and start date', async () => {
    render(<SessionsWorkspace />)

    expect(screen.getByText(/loading sessions/i)).toBeInTheDocument()

    const scheduledTitle = await screen.findByText('Morning Standup Training')
    const listItem = scheduledTitle.closest('li')
    expect(listItem).not.toBeNull()
    expect(within(listItem as HTMLElement).getByText('Scheduled')).toBeInTheDocument()
    expect(within(listItem as HTMLElement).getByText(/2027/)).toBeInTheDocument()

    expect(screen.getByText('Retro Workshop')).toBeInTheDocument()
  })

  it('narrows the list to the selected status and restores it on All', async () => {
    const user = userEvent.setup()
    render(<SessionsWorkspace />)

    await screen.findByText('Morning Standup Training')

    await user.selectOptions(screen.getByLabelText(/filter by status/i), 'completed')

    expect(screen.queryByText('Morning Standup Training')).not.toBeInTheDocument()
    expect(screen.getByText('Retro Workshop')).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText(/filter by status/i), 'all')

    expect(screen.getByText('Morning Standup Training')).toBeInTheDocument()
    expect(screen.getByText('Retro Workshop')).toBeInTheDocument()
  })

  it('creates a session and shows it in the list without leaving the submit control stuck disabled', async () => {
    const user = userEvent.setup()
    const created: Session = {
      id: 'new-session',
      title: 'New Trainer Session',
      status: 'scheduled',
      startAt: '2030-01-01T10:00:00.000Z',
    }
    createSession.mockResolvedValue(created)

    render(<SessionsWorkspace />)
    await screen.findByText('Morning Standup Training')

    await user.click(screen.getByRole('button', { name: /new session/i }))

    await user.type(screen.getByLabelText(/^title$/i), 'New Trainer Session')
    fireEvent.change(screen.getByLabelText(/start date and time/i), {
      target: { value: '2030-01-01T10:00' },
    })

    const submitButton = screen.getByRole('button', { name: /create session/i })
    await user.click(submitButton)

    expect(await screen.findByText('New Trainer Session')).toBeInTheDocument()
    expect(createSession).toHaveBeenCalledTimes(1)
    expect(submitButton).not.toBeDisabled()
  })
})
