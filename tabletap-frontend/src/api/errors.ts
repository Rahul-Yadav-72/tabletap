import { isAxiosError } from 'axios'

interface ErrorBody {
  message?: string
  error?: { message?: string }
}

export function getErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  if (isAxiosError<ErrorBody>(err)) {
    if (!err.response) {
      return 'Cannot reach the server. Is the backend running?'
    }
    return err.response.data?.message ?? err.response.data?.error?.message ?? fallback
  }
  if (err instanceof Error && err.message) {
    return err.message
  }
  return fallback
}