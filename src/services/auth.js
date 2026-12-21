// UI preview only until real backend calls are implemented. No authentication,
// account creation, tokens, password storage, or network requests are performed.
// Replace these methods with real API calls; failed calls must reject so the
// corresponding screen does not advance. The preview result is not a session.
const preview = async () => ({ preview: true })
const unavailable = async () => { throw new Error('아직 소셜 로그인 API가 연결되지 않았습니다.') }

export const auth = {
  login: preview,
  signup: preview,
  socialLogin: unavailable,
  saveProfile: preview,
  logout: preview,
  withdraw: preview,
}
