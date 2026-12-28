import { userApi, authApi, socialApi } from './api'
const jobCodes = { '학생': 'STUDENT', '개발자': 'DEVELOPER', '디자이너': 'DESIGNER', '마케터': 'MARKETER', '교육자': 'EDUCATOR', '그 외': 'ETC' }
const jobNames = Object.fromEntries(Object.entries(jobCodes).map(([name, code]) => [code, name]))

export function toProfile(user) {
  return {
    name: user.name,
    email: user.email,
    nickname: user.nickname || '',
    job: jobNames[user.job] || '',
    avatar: user.avatarUrl ? userApi.avatarSrc(user.avatarUrl) : '',
  }
}

// ProfileCrop이 만든 data URL을 업로드할 파일로 변환
async function toFile(dataUrl) {
  const blob = await (await fetch(dataUrl)).blob()
  return new File([blob], 'avatar.jpg', { type: blob.type })
}

export const auth = {
  async login({ email, password }) {
    await authApi.login(email, password)
    return { user: await userApi.me() }
  },
  signup: authApi.signup,
  async socialLogin(provider) {
    if (!['kakao', 'naver'].includes(provider)) throw new Error('아직 지원하지 않는 로그인 방식이에요.')
    const { authorizationUrl, verifier } = await socialApi.start(provider.toUpperCase())
    sessionStorage.setItem(`stilog.${provider}.verifier`, verifier)
    location.assign(authorizationUrl)
  },
  async saveProfile({ nickname, job, avatar }) {
    const file = avatar?.startsWith('data:') ? await toFile(avatar) : undefined
    return userApi.updateWithAvatar({ nickname: nickname.trim(), job: jobCodes[job] }, file, !avatar)
  },
  logout: authApi.logout,
  withdraw: userApi.withdraw,
}