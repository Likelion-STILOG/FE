import { useCallback, useEffect, useState } from 'react'
import { StatusBar } from './components/AuthUI'
import SplashPage from './pages/SplashPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import './App.css'

function currentPage() {
  if(location.hash === '#/signup') return 'signup'
  if(location.hash === '#/login') return 'login'
  return 'splash'
}
export default function App() {
  const [page, setPage] = useState(currentPage)
  useEffect(() => { const update = () => {setPage(currentPage()); window.scrollTo(0,0)}; window.addEventListener('hashchange',update); return () => window.removeEventListener('hashchange',update) }, [])
  const login = useCallback(() => {location.replace('#/login')}, [])
  const signup = () => {location.hash = '/signup'}
  return <div className="app-shell"><StatusBar />{page === 'splash' ? <SplashPage onContinue={login} /> : page === 'login' ? <LoginPage onSignup={signup} /> : <SignupPage onBack={login} />}</div>
}
