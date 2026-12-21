import { useEffect, useRef } from 'react'
import { Asset, Button } from './AuthUI'

const articles = [
  ['제1조 (목적)', '본 약관은 STILOG(이하 “서비스”)가 제공하는 작업 체크포인트 기록 및 복귀 지원 서비스의 이용 조건과 절차를 규정합니다. (임시 문구)'],
  ['제2조 (정의)', '“Checkpoint(체크포인트)”란 작업을 멈추는 시점의 상태를 기록한 단위를 말합니다. (임시 문구)'],
  ['제3조 (개인정보 처리)', '서비스는 회원가입 및 서비스 제공을 위해 이름, 이메일 등 최소한의 정보를 수집합니다. (임시 문구)'],
  ['제4조 (회원의 의무)', '회원은 타인의 정보를 도용하거나 서비스 운영을 방해해서는 안 됩니다. (임시 문구)'],
]
export default function TermsSheet({ kind, onClose }) {
  const ref = useRef(null)
  useEffect(() => { const dialog = ref.current; dialog.showModal(); return () => { if(dialog.open) dialog.close() } }, [])
  return <dialog ref={ref} className="terms-sheet" aria-labelledby="terms-title" onCancel={event => {event.preventDefault(); onClose()}} onClick={event => {if(event.target === event.currentTarget) {const r=event.currentTarget.getBoundingClientRect(); if(event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) onClose()}}}>
    <div className="sheet-content"><div className="sheet-handle" aria-hidden="true"/><header className="sheet-header"><h2 id="terms-title">{kind === 'terms' ? '서비스 이용약관' : '개인정보 처리방침'}</h2><button className="icon-button" onClick={onClose} aria-label="닫기"><Asset file="29974735ec05caaa" /></button></header><div className="terms-scroll" tabIndex={0}>{kind === 'terms' ? articles.map(([title, body]) => <section key={title}><h3>{title}</h3><p>{body}</p></section>) : <p>개인정보 처리방침은 준비 중입니다.</p>}</div><Button onClick={onClose}>닫기</Button></div>
  </dialog>
}
