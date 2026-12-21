import { useEffect, useRef, useState } from 'react'
import { Asset, Button } from './AuthUI'

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
const fit = (width, height, zoom) => ({
  w: width / Math.min(width, height) * zoom,
  h: height / Math.min(width, height) * zoom,
})

// Coordinates are in fractions of the square viewport, so the preview and
// exported image stay aligned regardless of screen size.
function constrain(position, dimensions) {
  return {
    x: clamp(position.x, -(dimensions.w - 1) / 2, (dimensions.w - 1) / 2),
    y: clamp(position.y, -(dimensions.h - 1) / 2, (dimensions.h - 1) / 2),
  }
}

export default function ProfileCrop({ url, onCancel, onConfirm }) {
  const dialog = useRef(null)
  const frame = useRef(null)
  const photo = useRef(null)
  const drag = useRef(null)
  const [size, setSize] = useState(null)
  const [zoom, setZoom] = useState(1)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [error, setError] = useState('')

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => { if (element.open) element.close() }
  }, [])
  const dimensions = size ? fit(size.width, size.height, zoom) : { w: 1, h: 1 }

  function move(event) {
    if (!drag.current || !frame.current) return
    const side = frame.current.getBoundingClientRect().width
    setPosition(constrain({
      x: drag.current.position.x + (event.clientX - drag.current.x) / side,
      y: drag.current.position.y + (event.clientY - drag.current.y) / side,
    }, dimensions))
  }
  function changeZoom(next) {
    setZoom(next)
    setPosition(prev => constrain(prev, fit(size.width, size.height, next)))
  }
  function confirm() {
    if (!size || !photo.current) return
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 512
    const context = canvas.getContext('2d')
    if (!context) { setError('사진을 편집할 수 없습니다.'); return }
    context.fillStyle = '#fff'
    context.fillRect(0, 0, 512, 512)
    context.drawImage(photo.current,
      (0.5 + position.x - dimensions.w / 2) * 512,
      (0.5 + position.y - dimensions.h / 2) * 512,
      dimensions.w * 512, dimensions.h * 512)
    onConfirm(canvas.toDataURL('image/jpeg', 0.9))
  }
  return <dialog className="crop-dialog" ref={dialog} aria-labelledby="crop-title" onCancel={event => { event.preventDefault(); onCancel() }}>
    <div className="crop-content">
      <header className="crop-header"><h2 id="crop-title">프로필 사진</h2><button className="icon-button" aria-label="취소" onClick={onCancel}><Asset file="29974735ec05caaa" /></button></header>
      <div className="crop-frame" ref={frame} tabIndex={0} aria-label="사진 위치 조절: 방향키로 이동"
        onPointerDown={event => { if (!size) return; event.currentTarget.setPointerCapture(event.pointerId); drag.current = { x:event.clientX, y:event.clientY, position:{...position} } }}
        onPointerMove={move} onPointerUp={() => {drag.current = null}} onPointerCancel={() => {drag.current = null}} onLostPointerCapture={() => {drag.current = null}}
        onKeyDown={event => { const delta = {ArrowLeft:[-.03,0],ArrowRight:[.03,0],ArrowUp:[0,-.03],ArrowDown:[0,.03]}[event.key]; if (delta) {event.preventDefault(); setPosition(prev => constrain({x:prev.x+delta[0],y:prev.y+delta[1]}, dimensions))} }}>
        {url && <img ref={photo} src={url} alt="선택한 프로필 사진" draggable={false} onLoad={event => setSize({width:event.target.naturalWidth,height:event.target.naturalHeight})} onError={() => setError('지원하지 않는 이미지입니다. 다른 사진을 선택해 주세요.')} style={{ width:`${dimensions.w*100}%`, height:`${dimensions.h*100}%`, left:`${(0.5+position.x)*100}%`, top:`${(0.5+position.y)*100}%`, visibility:size ? 'visible':'hidden' }} />}
      </div>
      <p className="crop-hint">사진을 드래그해 위치를 맞춰 주세요.</p>
      <label className="crop-zoom"><span>확대</span><input type="range" min="1" max="3" step="0.01" value={zoom} disabled={!size} onChange={event => changeZoom(Number(event.target.value))} /></label>
      {error && <p className="notice" role="alert">{error}</p>}
      <Button disabled={!size || !!error} onClick={confirm}>설정하기</Button>
    </div>
  </dialog>
}
