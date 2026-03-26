const TOKEN_KEY = 'curator_token'
const USER_KEY = 'curator_user'

export const saveAuth = (token: string, user: { name: string; email: string }) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  }
}

export const getToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(TOKEN_KEY)
  }
  return null
}

export const getUser = (): { name: string; email: string } | null => {
  if (typeof window !== 'undefined') {
    const u = localStorage.getItem(USER_KEY)
    return u ? JSON.parse(u) : null
  }
  return null
}

export const saveUser = (user: { name: string; email: string }) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  }
}

export const clearAuth = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }
}

export const isAuthenticated = (): boolean => !!getToken()
