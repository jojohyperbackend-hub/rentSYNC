import { signIn, signOut, useSession } from 'next-auth/react'

const DUMMY_ACCOUNTS = [
  { username: 'owner', password: 'owner123', role: 'owner' },
  { username: 'tenant', password: 'tenant123', role: 'tenant' },
]

export function useAuth() {
  const { data: session, status } = useSession()

  const login = async (username: string, password: string) => {
    const account = DUMMY_ACCOUNTS.find(
      (a) => a.username === username && a.password === password
    )

    if (!account) return { error: 'Username atau password salah' }

    const result = await signIn('credentials', {
      username,
      password,
      redirect: false,
    })

    if (result?.error) return { error: 'Login gagal' }

    return { success: true, role: account.role }
  }

  const logout = async () => {
    await signOut({ callbackUrl: '/login' })
  }

  return {
    session,
    status,
    role: session?.user?.role ?? null,
    isOwner: session?.user?.role === 'owner',
    isTenant: session?.user?.role === 'tenant',
    isLoading: status === 'loading',
    login,
    logout,
  }
}