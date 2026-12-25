import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { getCurrentUser } from './feauture/auth/services/auth.services.js'
import { setUser } from './feauture/auth/state/auth.slice.js'
import {routes} from './app.routes.jsx'
import { RouterProvider } from 'react-router'
import './App.css'


function App() {
  const dispatch = useDispatch()

  useEffect(() => {
    let isMounted = true

    getCurrentUser()
      .then(({ user }) => {
        if (isMounted) dispatch(setUser(user))
      })
      .catch((error) => {
        if (!isMounted) return

        if (error.response?.status === 401) {
          dispatch(setUser(null))
          return
        }

        console.error('Unable to restore authentication session', error)
      })

    return () => {
      isMounted = false
    }
  }, [dispatch])

  return (
    <RouterProvider router={routes}/>
  )
}

export default App