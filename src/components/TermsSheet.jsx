import { useEffect, useRef } from 'react'
import { Asset, Button } from './AuthUI'
import { legalDocuments } from '../data/legalDocuments'

function LegalBlock({ block }) {
  if (block.type === 'paragraph') return <p>{block.text}</p>
  if (block.type === 'table') {
    return <table className={'legal-table'+(block.headers[0]==='구분'?' legal-table--items':'')}>
      <thead><tr>{block.headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
      <tbody>{block.rows.map((row,index) => <tr key={index}>{row.map((cell,column) => <td key={column}>{cell}</td>)}</tr>)}</tbody>
    </table>
  }
  const List = block.type === 'numbered' ? 'ol' : 'ul'
  return <List>{block.items.map(item => <li key={item}>{item}</li>)}</List>
}
export default function TermsSheet({ kind, onClose }) {
  const ref = useRef(null)
  const contentRef = useRef(null)
  const document = legalDocuments[kind]
  useEffect(() => { const dialog = ref.current; dialog.showModal(); return () => { if(dialog.open) dialog.close() } }, [])
  useEffect(() => { contentRef.current.scrollTop = 0 }, [kind])
  return <dialog ref={ref} className="terms-sheet" aria-labelledby="terms-title" onCancel={event => {event.preventDefault(); onClose()}} onClick={event => {if(event.target === event.currentTarget) {const r=event.currentTarget.getBoundingClientRect(); if(event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) onClose()}}}>
    <div className="sheet-content">
      <div className="sheet-handle" aria-hidden="true"/>
      <header className="sheet-header"><h2 id="terms-title">{document.title}</h2><button className="icon-button" onClick={onClose} aria-label="닫기"><Asset file="29974735ec05caaa" /></button></header>
      <div ref={contentRef} className="terms-scroll" role="region" aria-label={document.title+' 전문'} tabIndex={0}>
        {document.intro && <p className="legal-intro">{document.intro}</p>}
        <p className="legal-date">{document.effectiveDate}</p>
        {document.sections.map(({title,blocks}) => <section key={title}><h3>{title}</h3>{blocks.map((block,index) => <LegalBlock key={index} block={block}/>)}</section>)}
      </div>
      <Button onClick={onClose}>닫기</Button>
    </div>
  </dialog>
}
