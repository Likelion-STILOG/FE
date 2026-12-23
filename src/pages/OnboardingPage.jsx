import { useEffect, useRef, useState } from 'react'
import { Asset, Button, Field } from '../components/AuthUI'
import ProfileCrop from '../components/ProfileCrop'
import { auth } from '../services/auth'

const slides = [
  { asset:'0fae825b5c26d72b', title:'Checkpoint', lines:['작업을 멈추는 순간,','지금 상태를 한 번에 기록해 두는 저장 지점이에요.'] },
  { asset:'76f291a2cecbe742', title:'Pause & Save', lines:['멈추는 것에서 끝내지 마세요.','작업 맥락과 떠오른 생각을 간단히 기록하세요.'] },
  { asset:'895f70b61b210616', title:'Resume Overview', lines:['작업에 복귀했을 때,','STILOG를 통한 작업 맥락의 연결을 경험해 보세요.'] },
]
const jobs = ['학생','개발자','디자이너','마케터','교육자','그 외']
function Progress({ step }) {
  return <div className="onboarding-progress"><div className="progress-segments" role="progressbar" aria-label="온보딩 진행 단계" aria-valuemin={1} aria-valuemax={4} aria-valuenow={step}>{[1,2,3,4].map(number => <span key={number} className={number <= step ? 'filled' : ''} />)}</div><p>{step} / 4</p></div>
}
function Heading({ title, description }) {
  return <header className="onboarding-heading"><h1>{title}</h1>{description && <p>{description}</p>}</header>
}
function Intro({ onNext }) {
  const [slide, setSlide] = useState(0)
  const [firstEntry, setFirstEntry] = useState(true)
  const touch = useRef(null)
  function go(next) {
    if(next < 0 || next >= slides.length || next === slide) return
    setFirstEntry(false)
    setSlide(next)
  }
  return <main className={'onboarding-screen' + (firstEntry ? ' intro-fade' : '')} onAnimationEnd={event => {if(event.target === event.currentTarget) setFirstEntry(false)}}>
    <Progress step={1} />
    <div className="onboarding-body">
      <div className="intro-content">
        <Heading title={<>STILOG에 오신 것을<br/>환영합니다</>} />
        <div className="intro-slide" style={{'--slide-index': slide}}>
          <div className="carousel-image-row" onTouchStart={event => {touch.current = event.touches[0].clientX}} onTouchEnd={event => {if(touch.current === null) return; const dx=event.changedTouches[0].clientX-touch.current; if(Math.abs(dx)>45) go(slide+(dx<0?1:-1)); touch.current=null}} onTouchCancel={() => {touch.current=null}}>
            <button type="button" className="carousel-arrow" disabled={slide === 0} onClick={() => go(slide-1)} aria-label="이전 소개"><Asset folder="onboarding" file="80119b530e3a832f" /></button>
            <div className="carousel-art"><div className="carousel-track">{slides.map((item,index) => <div className="carousel-art-item" key={item.title} aria-hidden={index!==slide}><Asset folder="onboarding" file={item.asset} /></div>)}</div></div>
            <button type="button" className="carousel-arrow" disabled={slide === 2} onClick={() => go(slide+1)} aria-label="다음 소개"><Asset folder="onboarding" file="f802a14fde05f98b" /></button>
          </div>
          <div className="intro-description-window" aria-live="polite"><div className="carousel-track">{slides.map((item,index) => <div className="intro-description" key={item.title} aria-hidden={index!==slide}><h2>{item.title}</h2><p>{item.lines[0]}<br/>{item.lines[1]}</p></div>)}</div></div>
          <div className="carousel-dots" aria-label="소개 페이지">{slides.map((item,index) => <button key={item.title} type="button" aria-label={`소개 ${index+1}`} aria-current={index===slide?'true':undefined} onClick={() => go(index)} className={index===slide?'active':''} />)}</div>
        </div>
      </div>
      <div className="onboarding-buttons">{slide === 2 && <Button onClick={onNext}>STILOG 시작하기</Button>}<button className="onboarding-skip" onClick={onNext}>소개 건너뛰기</button></div>
    </div>
  </main>
}
function Profile({ profile, update, onNext }) {
  const input = useRef(null)
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => () => { if (file) URL.revokeObjectURL(file) }, [file])
  function select(event) {
    const chosen = event.target.files?.[0]
    event.target.value = ''
    if(!chosen) return
    if(chosen.type && !chosen.type.startsWith('image/')) {setError('이미지 파일을 선택해 주세요.'); return}
    setError(''); setFile(URL.createObjectURL(chosen))
  }
  return <main className="onboarding-screen"><Progress step={2} /><div className="onboarding-body"><div className="setup-content">
    <Heading title="당신에 대해 알려 주세요" description="STILOG에서 사용할 프로필을 생성하세요." />
    <div className="profile-fields">
      <input ref={input} type="file" accept="image/*" hidden onChange={select} />
      <button type="button" className="profile-photo" onClick={() => input.current.click()} aria-label="프로필 사진 선택">{profile.avatar ? <img src={profile.avatar} alt="프로필 사진" /> : '사진'}</button>
      <Field id="nickname" label="닉네임" placeholder="닉네임을 입력해 주세요" value={profile.nickname} onChange={event => update({nickname:event.target.value})} autoComplete="nickname" />
      {error && <p className="notice" role="alert">{error}</p>}
    </div>
  </div><Button disabled={!profile.nickname.trim()} onClick={onNext}>다음</Button></div>
  {file && <ProfileCrop url={file} onCancel={() => setFile(null)} onConfirm={avatar => {update({avatar}); setFile(null)}} />}
  </main>
}
function Occupation({ profile, update, onNext }) {
  return <main className="onboarding-screen"><Progress step={3} /><div className="onboarding-body"><div className="setup-content">
    <Heading title="어떤 일을 하시나요?" description="현재 상태와 가장 가까운 것을 선택해 주세요." />
    <div className="occupation-grid" role="group" aria-label="직군 선택">{jobs.map(job => <label key={job} className={'occupation-option'+(profile.job===job?' selected':'')}><input type="radio" name="occupation" value={job} checked={profile.job===job} onChange={() => update({job})} /><span>{job}</span></label>)}</div>
  </div><Button disabled={!profile.job} onClick={onNext}>다음</Button></div></main>
}
function Welcome({ profile, onFinish }) {
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  async function finish(destination) {
    if(pending) return
    setPending(true); setMessage('')
    try { await auth.saveProfile(profile); onFinish(destination) }
    catch(error) {setMessage(error.message || '다시 시도해 주세요.')}
    finally {setPending(false)}
  }
  return <main className="onboarding-screen"><Progress step={4} /><div className="onboarding-body"><div className="welcome-content"><h1>환영합니다{profile.nickname.trim() ? `, ${profile.nickname.trim()} 님` : ''}!</h1><p>지금 바로 첫 작업을 등록하고<br/>첫 체크포인트를 남겨 보세요!</p>{message && <p className="notice" role="status">{message}</p>}</div><div className="onboarding-buttons"><Button disabled={pending} onClick={() => finish('new-task')}>다음</Button><Button variant="outline" className="onboarding-outline" disabled={pending} onClick={() => finish('home')}>홈으로 가기</Button></div></div></main>
}
export default function OnboardingPage({ step, profile, update, navigate }) {
  if(step==='intro') return <Intro onNext={() => navigate('profile')} />
  if(step==='profile') return <Profile profile={profile} update={update} onNext={() => navigate('occupation')} />
  if(step==='occupation') return <Occupation profile={profile} update={update} onNext={() => navigate('welcome')} />
  return <Welcome profile={profile} onFinish={navigate} />
}
