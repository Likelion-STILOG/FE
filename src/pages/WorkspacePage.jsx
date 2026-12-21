import { useEffect, useRef, useState } from 'react'
import { Asset, Button } from '../components/AuthUI'
import { BottomNav } from './WorksPages'

const tabs=[['overview','Overview','복귀 요약'],['workspace','Workspace','작업 공간'],['history','History','체크포인트 기록'],['resources','Resources','링크 저장소']]
const fields=[['progress','Progress | 진행 상황'],['thought','Thought | 생각/메모'],['decision','Unresolved Decisions | 미결 결정'],['next','Next Action | 다음 행동'],['memo','메모']]
const assets={back:'1755b565b8a54b78',pause:'ac1b619d4ee1635a',empty:'c3c7c0d7ef875ab7',close:'05bdd646b9288b98'}
const id=()=>globalThis.crypto?.randomUUID?.()||String(Date.now())
const validUrl=value=>{try{return ['http:','https:'].includes(new URL(value).protocol)}catch{return false}}
function Icon({name,...props}){return <Asset folder="workspace" file={assets[name]} {...props}/>}
function Kind({kind}){return <span className={'ws-kind '+kind.toLowerCase()}>{kind}</span>}
function Empty({small=false}){return <div className={'ws-empty'+(small?' small':'')}>{!small&&<Icon name="empty"/>}<p>아직 체크포인트가 없습니다.<br/>작업을 멈출 때 Pause &amp; Save로<br className={small?'ws-hide-break':''}/> 첫 기록을 남겨 보세요.</p>{small&&<p>이곳에 표시됩니다.</p>}</div>}
function Note({label,value,children}){return <div className="ws-note"><span>{label}</span><div className="ws-note-value"><p className={!value?'muted':''}>{value||'기록 없음'}</p>{children}</div></div>}
function Previous({checkpoints,onSelect,onHistory}){return <section className="ws-previous"><h3>이전 작업 기록</h3><div>{checkpoints.slice(1,3).map(cp=><button key={cp.id} onClick={()=>onSelect(cp.id)}><span>{cp.progress}</span><small>{cp.shortDate}</small></button>)}</div><Button variant="outline" onClick={onHistory}>이전 기록 더 보기</Button></section>}
function Sheet({title,children,onClose}){
  const ref=useRef(null)
  useEffect(()=>{const dialog=ref.current;dialog.showModal();return()=>{if(dialog.open)dialog.close()}},[])
  return <dialog ref={ref} className="ws-sheet" onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===ref.current)onClose()}} aria-label={title}><div className="ws-sheet-content"><div className="ws-grip"/><header><h3>{title}</h3><button className="ws-icon-button" aria-label="닫기" onClick={onClose}><Icon name="close"/></button></header>{children}</div></dialog>
}
function LinkSheet({link,onClose,onSave,onDelete}){
  const [name,setName]=useState(link?.name||''),[url,setUrl]=useState(link?.url||''),[category,setCategory]=useState(link?.category||'')
  const [confirm,setConfirm]=useState(false)
  const ready=name.trim()&&validUrl(url.trim())&&category
  return <Sheet title={confirm?'링크 삭제':link?'링크 수정':'링크 등록'} onClose={onClose}>{confirm?<><p>등록된 링크를 삭제하시겠습니까?</p><div className="ws-sheet-actions"><Button variant="outline" onClick={()=>setConfirm(false)}>취소</Button><Button onClick={()=>onDelete(link.id)}>삭제</Button></div></>:<form className="ws-sheet-form" onSubmit={e=>{e.preventDefault();if(ready)onSave({id:link?.id||id(),name:name.trim(),url:url.trim(),category})}}>
    <label>링크 이름<input value={name} onChange={e=>setName(e.target.value)} placeholder="링크 이름을 입력해 주세요"/></label>
    <label>URL<input value={url} onChange={e=>setUrl(e.target.value)} placeholder="URL을 입력해 주세요" inputMode="url"/></label>
    <fieldset><legend>링크 분류</legend><div className="ws-chips">{['작업','자료'].map(type=><button key={type} type="button" aria-pressed={category===type} className={category===type?'selected':''} onClick={()=>setCategory(type)}>{type}</button>)}</div></fieldset>
    <div className="ws-sheet-actions">{link&&<Button variant="outline" onClick={()=>setConfirm(true)}>삭제</Button>}<Button type="submit" disabled={!ready}>{link?'수정 완료':'등록'}</Button></div>
  </form>}</Sheet>
}
function CheckpointSheet({onClose,onSave}){
  const [draft,setDraft]=useState({kind:'Standard',progress:'',thought:'',decision:'',next:'',memo:''})
  return <Sheet title="Pause & Save" onClose={onClose}><form className="ws-sheet-form" onSubmit={e=>{e.preventDefault();if(!draft.progress.trim())return;const now=new Date();onSave({...draft,id:id(),date:now.toLocaleDateString('sv-SE').replaceAll('-','.')+' '+now.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}),shortDate:now.toLocaleDateString('en-US',{month:'2-digit',day:'2-digit'}).replace('/','.')})}}>
    <fieldset><legend>체크포인트 유형</legend><div className="ws-chips">{['Quick','Standard','Detailed'].map(kind=><button key={kind} type="button" className={draft.kind===kind?'selected':''} aria-pressed={draft.kind===kind} onClick={()=>setDraft({...draft,kind})}>{kind}</button>)}</div></fieldset>
    {fields.map(([key,label])=><label key={key}>{label}<textarea value={draft[key]} onChange={e=>setDraft({...draft,[key]:e.target.value})} rows={2} placeholder="내용을 입력해 주세요" required={key==='progress'}/></label>)}
    <Button type="submit" disabled={!draft.progress.trim()}>저장</Button>
  </form></Sheet>
}
function Pagination({page,pages,setPage}){return <div className="works-pagination" aria-label="체크포인트 페이지"><button aria-label="이전 페이지" disabled={page===1} onClick={()=>setPage(page-1)}><Asset folder="works" file="9cb86e2b4e92dfbe"/></button>{Array.from({length:pages},(_,i)=><button key={i} className={page===i+1?'active':''} aria-current={page===i+1?'page':undefined} onClick={()=>setPage(i+1)}>{i+1}</button>)}<button aria-label="다음 페이지" disabled={page===pages} onClick={()=>setPage(page+1)}><Asset folder="works" file="d7f47a9c9a054ad3"/></button></div>}
export default function WorkspacePage({work,data,update,navigate}){
  const [tab,setTab]=useState('overview'),[selected,setSelected]=useState(null),[page,setPage]=useState(1),[sheet,setSheet]=useState(null),[decision,setDecision]=useState('')
  const tabStrip=useRef(null),scrollArea=useRef(null)
  const {checkpoints,links}=data
  const recent=checkpoints[0],detail=checkpoints.find(cp=>cp.id===selected)
  const pages=Math.max(1,Math.ceil(checkpoints.length/4)),current=Math.min(page,pages)
  const drag=useRef(null), suppressClick=useRef(false)
  useEffect(()=>{
    const strip=tabStrip.current, active=strip?.querySelector('[aria-selected=true]')
    // Keep the selected tab visible without re-centering the entire navigation.
    if(active){
      const left=active.offsetLeft, right=left+active.offsetWidth
      if(left<strip.scrollLeft)strip.scrollLeft=left
      else if(right>strip.scrollLeft+strip.clientWidth)strip.scrollLeft=right-strip.clientWidth+20
    }
    if(scrollArea.current)scrollArea.current.scrollTop=0
  },[tab,selected])
  useEffect(()=>{
    const strip=tabStrip.current
    if(!strip)return
    const wheel=event=>{
      if(event.ctrlKey || Math.abs(event.deltaX)>=Math.abs(event.deltaY) || !event.deltaY)return
      const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?strip.clientWidth:1)
      if((delta<0&&strip.scrollLeft<=0)||(delta>0&&strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-1))return
      event.preventDefault()
      strip.scrollLeft+=delta
    }
    strip.addEventListener('wheel',wheel,{passive:false})
    return ()=>strip.removeEventListener('wheel',wheel)
  },[selected,work])
  function dragStart(event){
    suppressClick.current=false
    // Touch uses native horizontal scrolling; desktop mouse and pen support dragging.
    if(event.pointerType==='touch'||event.button!==0)return
    drag.current={id:event.pointerId,x:event.clientX,left:event.currentTarget.scrollLeft,moved:false}
  }
  function dragMove(event){
    const state=drag.current
    if(!state||state.id!==event.pointerId)return
    const delta=event.clientX-state.x
    if(!state.moved&&Math.abs(delta)<5)return
    if(!state.moved){
      state.moved=true
      suppressClick.current=true
      event.currentTarget.setPointerCapture(event.pointerId)
      event.currentTarget.dataset.dragging='true'
    }
    event.preventDefault()
    event.currentTarget.scrollLeft=state.left-delta
  }
  function dragEnd(event){
    if(drag.current?.id!==event.pointerId)return
    drag.current=null
    delete event.currentTarget.dataset.dragging
    if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId)
  }
  const switchTab=value=>{setSelected(null);setTab(value);setPage(1)}
  const select=cp=>{setSelected(cp);setDecision('')}
  const linkSave=link=>{update({...data,links:links.some(item=>item.id===link.id)?links.map(item=>item.id===link.id?link:item):[...links,link]});setSheet(null)}
  const back=()=>{if(detail)setSelected(null);else navigate('works')}
  const start=<Button onClick={()=>switchTab('workspace')}>바로 작업하러 가기</Button>
  const header=<div className="ws-work-title"><h2>{work?.name}</h2><span>{work?.type}</span></div>
  return <main className="workspace-screen tab-screen">
    <header className="ws-top"><button aria-label="뒤로 가기" className="ws-icon-button" onClick={back}><Icon name="back"/></button><h1>{detail?'Checkpoint Detail':'Work Detail'}</h1></header>
    <div className="ws-surface">
    {!work?<div className="ws-empty"><p>작업을 선택해 주세요.</p><Button onClick={()=>navigate('works')}>My Works로 가기</Button></div>:<>
      {!detail&&<nav className="ws-tabs" ref={tabStrip} onPointerDown={dragStart} onPointerMove={dragMove} onPointerUp={dragEnd} onPointerCancel={dragEnd} onLostPointerCapture={dragEnd} onPointerLeave={event=>{if(!drag.current?.moved)dragEnd(event)}} onClickCapture={event=>{if(suppressClick.current&&event.detail!==0){event.preventDefault();event.stopPropagation();suppressClick.current=false}}} role="tablist" aria-label="워크스페이스 메뉴">{tabs.map(([key,en,ko])=><button key={key} role="tab" aria-selected={tab===key} className={tab===key?'active':''} onClick={()=>switchTab(key)}><span>{en}</span><span>{ko}</span></button>)}</nav>}
      <div className="ws-content" ref={scrollArea}>
      {detail?<>{header}<div className="ws-detail-heading"><strong>체크포인트 | {detail.date}</strong><Kind kind={detail.kind}/></div><div className="ws-detail-notes">{fields.map(([key,label])=><Note key={key} label={label} value={detail[key]}>{key==='decision'&&!detail[key]&&<button className="ws-outline-small" onClick={()=>{setDecision('');setSheet({type:'decision'})}}>작성하기</button>}</Note>)}</div></>:
      <>
        <h2 className="ws-section-title">{({overview:'Resume Overview',workspace:'Workspace',history:'Checkpoint History',resources:'Resources'})[tab]}</h2>{header}
        {tab==='overview'&&<><p className="ws-goal-caption">목표: {work.goal}</p>{recent?<><section className="ws-recent overview"><div className="ws-row"><h3>최근 체크포인트</h3><small>{recent.recentDate||recent.date}</small></div><Note label={fields[0][1]} value={recent.progress}/><Note label={fields[3][1]} value={recent.next}/></section><Previous checkpoints={checkpoints} onSelect={select} onHistory={()=>switchTab('history')}/></>:<Empty/>}</>}
        {tab==='workspace'&&<><section className="ws-goal"><Note label="작업 목표" value={work.goal}/></section>{recent?<section className="ws-recent blue"><div className="ws-row"><h3>최근 체크포인트</h3><Kind kind={recent.kind}/></div><small>{recent.recentDate||recent.date}</small>{fields.slice(0,4).map(([key,label])=><Note key={key} label={label} value={recent[key]}/>)}</section>:<section><h3>최근 체크포인트</h3><Empty small/></section>}
          <section className="ws-links"><h3>작업 공간</h3>{links.filter(l=>l.category==='작업').length?links.filter(l=>l.category==='작업').map(l=><a key={l.id} href={l.url} target="_blank" rel="noreferrer"><span>{l.name}</span><small>열기 ↗</small></a>):<div className="ws-link-empty"><p>등록된 링크가 없어요.<br/>작업에 필요한 외부 링크를 추가해 보세요.</p><button className="ws-outline-small" onClick={()=>setSheet({type:'link'})}>+ 링크 추가</button></div>}</section>
          {recent&&<Previous checkpoints={checkpoints} onSelect={select} onHistory={()=>switchTab('history')}/>}</>}
        {tab==='history'&&(checkpoints.length?<div className="ws-history-list">{checkpoints.slice((current-1)*4,current*4).map(cp=><button key={cp.id} onClick={()=>select(cp.id)}><div className="ws-row"><strong>{cp.date}</strong><Kind kind={cp.kind}/></div><p>Progress | {cp.id==='cp1'&&work.id==='login-api'&&cp.progress.startsWith('토큰 발급 API 연동 완료')?'토큰 발급 API 연동 완료':cp.progress}</p></button>)}</div>:<Empty/>)}
        {tab==='resources'&&<><div className="ws-row ws-resource-heading"><h3>링크 목록</h3><button className="ws-outline-small" onClick={()=>setSheet({type:'link'})}>+ 링크 추가</button></div>{links.length?<div className="ws-resource-list">{links.map(link=><article key={link.id}><span className="ws-category">{link.category}</span><a href={link.url} target="_blank" rel="noreferrer"><strong>{link.name}</strong><small>{link.url}</small></a><button className="ws-outline-small" onClick={()=>setSheet({type:'link',link})}>수정</button></article>)}</div>:<div className="ws-empty"><p>등록된 링크가 없어요.<br/>작업에 필요한 외부 링크를 추가해 보세요.</p></div>}</>}
      </>}
      </div>
      {!detail&&((tab==='overview'||(tab==='history'&&!checkpoints.length))?<div className="ws-action">{start}</div>:tab==='history'?<Pagination page={current} pages={pages} setPage={setPage}/>:tab==='workspace'?<div className="ws-pause-row"><button className="ws-pause" aria-label="Pause & Save" onClick={()=>setSheet({type:'checkpoint'})}><Icon name="pause"/></button></div>:null)}
    </>}
    <BottomNav active="works" navigate={navigate}/>
    </div>
    {sheet?.type==='link'&&<LinkSheet link={sheet.link} onSave={linkSave} onClose={()=>setSheet(null)} onDelete={linkId=>{update({...data,links:links.filter(l=>l.id!==linkId)});setSheet(null)}}/>}
    {sheet?.type==='checkpoint'&&<CheckpointSheet onClose={()=>setSheet(null)} onSave={cp=>{update({...data,checkpoints:[cp,...checkpoints]});setSheet(null)}}/>}
    {sheet?.type==='decision'&&<Sheet title="미결 결정 작성" onClose={()=>setSheet(null)}><form className="ws-sheet-form" onSubmit={e=>{e.preventDefault();update({...data,checkpoints:checkpoints.map(cp=>cp.id===selected?{...cp,decision:decision.trim()}:cp)});setSheet(null)}}><label>미결 결정<textarea value={decision} onChange={e=>setDecision(e.target.value)} rows={4}/></label><Button type="submit" disabled={!decision.trim()}>저장</Button></form></Sheet>}
  </main>
}
