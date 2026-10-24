import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function AdminRoute({ children }) {
  const [isAdmin, setIsAdmin] = useState(null)

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return setIsAdmin(false)

      const { data, error } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', user.id)
        .single()

      // ADD THIS LOG:
      console.log("Admin Check - User ID:", user.id, "| Is Admin:", data?.is_admin, "| Error:", error)

      setIsAdmin(data?.is_admin || false)
    }
    checkAdmin()
  }, [])

  // Show a loading state while we check
  if (isAdmin === null) return <p className="center">Checking permissions...</p>

  // If not an admin, redirect to home
  if (!isAdmin) return <Navigate to="/" replace />

  // If they are an admin, render the Admin page
  return children
}