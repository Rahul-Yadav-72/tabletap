import { isAxiosError } from 'axios'

export function getErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  if (isAxiosError<{ message?: string }>(err)) {
    if (!err.response) {
      return 'Cannot reach the server. Is the backend running?'
    }
    return err.response.data?.message ?? fallback
  }
  return fallback
}