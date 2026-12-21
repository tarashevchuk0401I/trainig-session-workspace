const MIN_TITLE_LENGTH = 3
const MAX_TITLE_LENGTH = 80

export function validateTitle(raw: string): string | null {
  const trimmed = raw.trim()
  if (trimmed.length < MIN_TITLE_LENGTH || trimmed.length > MAX_TITLE_LENGTH) {
    return `Title must be between ${MIN_TITLE_LENGTH} and ${MAX_TITLE_LENGTH} characters.`
  }
  return null
}

export function validateStartAt(raw: string): string | null {
  if (!raw) {
    return 'Start date and time is required.'
  }
  const parsed = new Date(raw)
  if (Number.isNaN(parsed.getTime())) {
    return 'Start date and time must be a valid date.'
  }
  if (parsed.getTime() <= Date.now()) {
    return 'Start date and time must be in the future.'
  }
  return null
}
