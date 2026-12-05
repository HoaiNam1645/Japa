import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Anmelden · JAPA Restaurant',
  robots: { index: false, follow: false },
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main
      className="storefront-auth-bg relative flex min-h-dvh flex-col items-center justify-start px-3 pb-8 pt-5 sm:justify-center sm:px-4 sm:py-12"
    >
      {children}
    </main>
  )
}
