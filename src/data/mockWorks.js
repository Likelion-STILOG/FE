// UI fixture only. Replace the data source with the backend work API later.
export const mockWorks = [
  { id: 'login-api', name: '로그인 API 리팩토링', type: '기능 개발', goal: '인증 모듈을 토큰 기반으로 전환', checkpoint: '오늘 14:20', recentCheckpoint: '어제 14:30', next: '토큰 재발급 테스트 작성', color: '#fac5c3', links: [{ name: 'GitHub 저장소', url: 'https://github.com/' }] },
  { id: 'payment', name: '결제 오류 재현 및 수정', type: '버그 수정', goal: '중복 결제 이슈 원인 파악', checkpoint: '어제 18:05', next: '결제 테스트 케이스 확인', color: '#b9f8cf', links: [] },
  { id: 'design-pr', name: '신규 디자인 시스템 PR', type: '코드 리뷰', goal: '컴포넌트 PR 리뷰 완료', checkpoint: '11월 24일 10:40', next: '리뷰 피드백 반영', color: '#bedbff', links: [] },
  { id: 'onboarding', name: '온보딩 개선 조사', type: '기술 조사', goal: '이탈 구간 분석', checkpoint: '11월 22일 16:10', next: '사용자 흐름 정리', color: '#fac5c3', links: [] },
  { id: 'blog', name: '개인 블로그 개편', type: '개인 프로젝트', goal: '글 목록 페이지 완성', checkpoint: '11월 20일 21:30', next: '상세 페이지 구현', color: '#bedbff', links: [] },
  ...[
    ['API 응답 구조 정리', '기술 조사', '응답 필드 비교'],
    ['모바일 레이아웃 개선', '기능 개발', '반응형 화면 점검'],
    ['알림 기능 테스트', '버그 수정', '알림 수신 확인'],
    ['컴포넌트 문서 작성', '문서화', '공통 컴포넌트 정리'],
    ['프로젝트 회고', '회의 준비', '개선 사항 기록'],
    ['검색 기능 개선', '기능 개발', '검색 결과 정렬'],
    ['환경 변수 설정', '개인 프로젝트', '개발 환경 정리'],
    ['접근성 검토', '코드 리뷰', '키보드 탐색 확인'],
    ['배포 프로세스 조사', '기술 조사', '빌드 설정 검토'],
    ['프로필 UI 수정', '버그 수정', '이미지 표시 개선'],
  ].map(([name, type, goal], i) => ({ id: 'sample-' + i, name, type, goal, checkpoint: '11월 ' + (19 - i) + '일 10:00', next: '다음 작업 정리', color: ['#fac5c3', '#bedbff', '#b9f8cf'][i % 3], links: [] })),
]
export const defaultCustomTypes = ['문서화', '회의 준비']
// Built-in categories grouped by the occupation chosen in the profile.
export const workTypeGroups = [
  { job: '학생', label: '학생 작업', types: ['과제', '공부', '팀 프로젝트', '공모전'] },
  { job: '개발자', label: '개발자 작업', types: ['기능 개발', '버그 수정', '코드 리뷰', '기술 조사', '개인 프로젝트'] },
  { job: '디자이너', label: '디자이너 작업', types: ['시안 제작', '레퍼런스 리서치', '프로토타입', '포트폴리오 제작'] },
  { job: '마케터', label: '마케터 작업', types: ['캠페인 기획', '콘텐츠 제작', '성과 분석', '시장 조사'] },
  { job: '교육자', label: '교육자 작업', types: ['수업 준비', '교안 제작', '평가·채점', '연구', '개인 공부'] },
  { job: '그 외', label: '기타 작업', types: ['프로젝트', '학습', '문서 작성', '기획·조사'] },
]
export const workTypes = workTypeGroups.flatMap(group => group.types)
export function recentWorks(works) {
  // The reference deck orders design PR before payment, unlike the list.
  const known = ['login-api', 'design-pr', 'payment']
  return [...works.filter(work => !mockWorks.some(sample => sample.id === work.id)), ...known.map(id => works.find(work => work.id === id)).filter(Boolean), ...works.filter(work => mockWorks.some(sample => sample.id === work.id) && !known.includes(work.id))].slice(0, 3)
}
