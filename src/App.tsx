import { useEffect, useState } from 'react'
import { Layout } from './components/Layout'
import type { RouteKey } from './components/Layout'
import { DashboardPage } from './pages/DashboardPage'
import { InsightsPage } from './pages/InsightsPage'
import { TransactionsPage } from './pages/TransactionsPage'
import { useAppStore } from './store/useAppStore'

export default function App() {
  const [route, setRoute] = useState<RouteKey>('dashboard')
  const darkMode = useAppStore((s) => s.darkMode)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  return (
    <Layout route={route} onRouteChange={setRoute}>
      {route === 'dashboard' ? (
        <DashboardPage />
      ) : route === 'transactions' ? (
        <TransactionsPage />
      ) : (
        <InsightsPage />
      )}
    </Layout>
  )
}
