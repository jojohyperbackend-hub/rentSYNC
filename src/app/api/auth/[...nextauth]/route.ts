import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'

const DUMMY_ACCOUNTS = [
  { username: 'owner', password: 'owner123', role: 'owner' },
  { username: 'tenant', password: 'tenant123', role: 'tenant' },
]

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const account = DUMMY_ACCOUNTS.find(
          (a) =>
            a.username === credentials?.username &&
            a.password === credentials?.password
        )

        if (!account) return null

        return {
          id: account.username,
          name: account.username,
          role: account.role,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.role = (user as any).role
      return token
    },
    async session({ session, token }) {
      if (session.user) (session.user as any).role = token.role
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET,
})

export { handler as GET, handler as POST }