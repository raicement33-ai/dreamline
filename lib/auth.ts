// Authentication - no longer used in frontend-only mode
// Keeping file for reference but not importing anywhere

export function adminEmails() {
  return (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
}

export const auth = null
