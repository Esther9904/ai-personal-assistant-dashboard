import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import AuthForm from './components/AuthForm'
import Notes from './components/Notes'
import Tasks from './components/Tasks'

function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [tasksRefreshKey, setTasksRefreshKey] = useState(0)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  

  if (loading) return <p>Loading....</p>
  if (!session) return <AuthForm />

  return (
    <div>
      <h1>AI Personal Assistant Dashboard</h1>
      <p>Signed in as {session.user.email}</p>
      <button onClick={() => supabase.auth.signOut()}>Sign Out</button>
      <Notes onTasksAdded={() => setTasksRefreshKey((k) => k + 1)} />
      <Tasks refreshKey={tasksRefreshKey} />
    </div>
  )
}

export default App