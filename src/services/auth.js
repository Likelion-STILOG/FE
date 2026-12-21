// Replace these UI-only adapters with backend calls when the API contract is ready.
// They intentionally do not store credentials, fabricate tokens, or claim success.
const unavailable = async () => { throw new Error('아직 API가 연결되지 않았습니다.') }
export const auth = { login: unavailable, signup: unavailable, socialLogin: unavailable }
