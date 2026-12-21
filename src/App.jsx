import { useCallback, useEffect, useState } from 'react'
import SplashPage from './pages/SplashPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import OnboardingPage from './pages/OnboardingPage'
import { Button } from './components/AuthUI'
import './App.css'
import './Onboarding.css'

const routes = ['login','signup','intro','profile','occupation','welcome','home','new-task']
const blankProfile = { nickname:'', avatar:'', job:'' }
function currentPage() {
  const route = location.hash.slice(2)
  return routes.includes(route) ? route : 'splash'
}

function Destination({ page, onHome, onLogout }) {
  return <main className="screen destination"><h1>{page==='home'?'홈':'첫 작업 등록'}</h1><p>UI 미리보기 · 해당 화면 및 API는 아직 연결되지 않았습니다.</p>{page==='new-task' ? <Button variant="outline" onClick={onHome}>홈으로 가기</Button> : <Button variant="outline" onClick={onLogout}>로그인 화면으로 돌아가기</Button>}</main>
}

export default function App() {
  const [page, setPage] = useState(currentPage)
  const [profile, setProfile] = useState(blankProfile)
  useEffect(() => {
    const update = () => {setPage(currentPage()); window.scrollTo(0,0)}
    window.addEventListener('hashchange',update)
    return () => window.removeEventListener('hashchange',update)
  }, [])
  const navigate = useCallback(route => {location.hash=`/${route}`}, [])
  const login = useCallback(() => {location.replace('#/login')}, [])
  function onRegistered() {setProfile({...blankProfile}); navigate('intro')}
  function onLoggedIn() {setProfile({...blankProfile}); navigate('home')}
  function update(data) {setProfile(prev => ({...prev,...data}))}
  let content
  if(page==='splash') content=<SplashPage onContinue={login} />
  else if(page==='login') content=<LoginPage onSignup={() => navigate('signup')} onLoggedIn={onLoggedIn} />
  else if(page==='signup') content=<SignupPage onBack={login} onRegistered={onRegistered} />
  else if(page==='home'||page==='new-task') content=<Destination page={page} onHome={() => navigate('home')} onLogout={login} />
  else content=<OnboardingPage step={page} profile={profile} update={update} navigate={navigate} />
  return <div className="app-shell">{content}</div>
}
