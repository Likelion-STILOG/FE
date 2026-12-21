import { mockWorks } from './mockWorks'

const sampleCheckpoints = [
  {id:'cp1',date:'2024.11.26 14:20',shortDate:'11.26',recentDate:'2026. 12. 01. (화) 16:13',kind:'Standard',progress:'토큰 발급 API 연동 완료, 재발급 로직 구현 중',thought:'만료 시간을 짧게 가져가는 게 안전해 보임',decision:'',next:'토큰 재발급 로직 테스트 작성',memo:'리프레시 토큰은 HttpOnly 쿠키로 보관하는 방안도 검토해 볼 것.'},
  {id:'cp2',date:'2024.11.25 18:05',shortDate:'11.25',kind:'Quick',progress:'리프레시 토큰 구조 설계'},
  {id:'cp3',date:'2024.11.24 10:40',shortDate:'11.24',kind:'Detailed',progress:'기존 세션 로직 분석 정리'},
  {id:'cp4',date:'2024.11.22 16:10',shortDate:'11.22',kind:'Quick',progress:'요구사항 정리'},
  {id:'cp5',date:'2024.11.21 13:00',shortDate:'11.21',kind:'Standard',progress:'인증 API 요구사항 확인'},
  {id:'cp6',date:'2024.11.20 11:00',shortDate:'11.20',kind:'Quick',progress:'작업 환경 설정'},
]
const sampleLinks=[
  {id:'r1',name:'GitHub 저장소',url:'https://github.com/stilog/auth',category:'작업'},
  {id:'r2',name:'인증 설계 문서',url:'https://notion.so/stilog/auth-design',category:'작업'},
  {id:'r3',name:'API 명세서',url:'https://example.com/api-spec',category:'자료'},
]
export function createMockWorkspace(){
  return Object.fromEntries(mockWorks.map(work=>[work.id,{
    checkpoints:work.id==='login-api'?sampleCheckpoints.map(cp=>({...cp})):[
      {id:'cp1',date:work.checkpoint,shortDate:work.checkpoint.split(' ')[0],kind:'Standard',progress:work.goal,thought:'',decision:'',next:work.next,memo:''},
      {id:'cp2',date:'2024.11.19 10:00',shortDate:'11.19',kind:'Quick',progress:'작업 방향 정리'},
    ],
    links:work.id==='login-api'?sampleLinks.map(link=>({...link})):[
      {id:'r1',name:'작업 문서',url:'https://example.com/work-notes',category:'작업'},
    ],
  }]))
}
