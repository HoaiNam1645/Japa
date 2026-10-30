import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Anmelden · JAPA Restaurant',
  robots: { index: false, follow: false },
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main
      className="storefront-auth-bg relative min-h-dvh flex flex-col items-center justify-center px-3 py-6 sm:px-4 sm:py-12"
    >
      {children}
    </main>
  )
}
