import { useId, useState, type FormEvent } from 'react'
import { validateStartAt, validateTitle } from '../model/validation.ts'
import type { CreateSessionInput } from '../api/sessionsClient.ts'
import './CreateSessionForm.css'

interface CreateSessionFormProps {
  onSubmit: (input: CreateSessionInput) => Promise<boolean>
  submitting: boolean
  submitError: string | null
}

export function CreateSessionForm({ onSubmit, submitting, submitError }: CreateSessionFormProps) {
  const titleId = useId()
  const startAtId = useId()
  const [title, setTitle] = useState('')
  const [startAt, setStartAt] = useState('')
  const [validationMessage, setValidationMessage] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) {
      return
    }

    const titleError = validateTitle(title)
    if (titleError) {
      setValidationMessage(titleError)
      return
    }

    const startAtError = validateStartAt(startAt)
    if (startAtError) {
      setValidationMessage(startAtError)
      return
    }

    setValidationMessage(null)
    const succeeded = await onSubmit({ title: title.trim(), startAt: new Date(startAt).toISOString() })
    if (succeeded) {
      setTitle('')
      setStartAt('')
    }
  }

  const message = validationMessage ?? submitError

  return (
    <form className="create-session-form" onSubmit={handleSubmit}>
      <h2>Create session</h2>
      <label htmlFor={titleId}>Title</label>
      <input id={titleId} type="text" value={title} onChange={(event) => setTitle(event.target.value)} />
      <label htmlFor={startAtId}>Start date and time</label>
      <input
        id={startAtId}
        type="datetime-local"
        value={startAt}
        onChange={(event) => setStartAt(event.target.value)}
      />
      {message ? (
        <p role="alert" className="create-session-form__message">
          {message}
        </p>
      ) : null}
      <button type="submit" disabled={submitting}>
        {submitting ? 'Creating…' : 'Create session'}
      </button>
    </form>
  )
}
