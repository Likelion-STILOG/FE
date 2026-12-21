import { useEffect } from 'react'
import { Asset } from '../components/AuthUI'

const pieces = [
  ['dd8a11e0c3119fc3', 8.86,45.83], ['79c081c10acb2436', 15.56,22.07],
  ['fc9a664ee524dba6',8.86,25], ['743528b0e4e81902',38.23,35.03,true],
  ['05f08e675c391c95',47.74,35.42,true], ['15eddca86d168cb2',57.92,35.42],
  ['642fce915da1c1e4',57.5,24.56], ['b73a270cc5021e3c',62.19,35.42,true],
  ['06050a6f084ea04a',70.22,35.03,true], ['439c0019c75e0275',81.45,35.03,true],
]
export default function SplashPage({ onContinue }) {
  useEffect(() => {
    const timer = setTimeout(onContinue, 1600)
    return () => clearTimeout(timer)
  }, [onContinue])
  return <main className="splash"><button className="splash-lockup" onClick={onContinue} aria-label="STILOG 시작하기"><div className="splash-logo" aria-hidden="true">{pieces.map(([file,x,y,flip]) => <Asset key={file} file={file} style={{left:`${x}%`,top:`${y}%`, transform:flip ? 'rotate(180deg) scaleX(-1)' : undefined}} />)}</div><p>Keep Your Work Continued.</p></button></main>
}
