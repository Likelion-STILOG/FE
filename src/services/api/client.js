export const SERVER_URL = 'https://be-production-504d09fd.up.railway.app';
// 개발 중에는 Vite 프록시(vite.config.js)를 거쳐요
const BASE_URL = import.meta.env.DEV ? '' : SERVER_URL;
const KEY = 'stilog.tokens';
export const tokenStore = {
    get() {
        const raw = localStorage.getItem(KEY);
        return raw ? JSON.parse(raw) : null;
    },
    set(tokens) { localStorage.setItem(KEY, JSON.stringify(tokens)); },
    clear() { localStorage.removeItem(KEY); },
};
export class ApiError extends Error {
    status;
    code;
    constructor(status, code, message) {
        super(message ?? `요청에 실패했어요 (${status})`);
        this.status = status;
        this.code = code;
    }
}
function send(path, { method = 'GET', body, headers, auth = true }, token) {
    const isForm = body instanceof FormData;
    return fetch(BASE_URL + path, {
        method,
        headers: {
            // FormData는 브라우저가 Content-Type을 알아서 붙여요
            ...(body !== undefined && !isForm ? { 'Content-Type': 'application/json' } : {}),
            ...(auth && token ? { Authorization: `Bearer ${token}` } : {}),
            ...headers,
        },
        body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
    }).catch(() => {
        throw new ApiError(0, 'NETWORK', '서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
    });
}
async function toError(res) {
    const data = await res.json().catch(() => null);
    return new ApiError(res.status, data?.code, data?.message);
}
// 동시에 여러 요청이 401을 받아도 재발급은 한 번만
let refreshing = null;
export function refreshTokens() {
    refreshing ??= (async () => {
        const refreshToken = tokenStore.get()?.refreshToken;
        if (!refreshToken)
            throw new ApiError(401, undefined, '다시 로그인해 주세요');
        const res = await send('/api/auth/refresh', { method: 'POST', body: { refreshToken }, auth: false });
        if (!res.ok) {
            // 서버 장애(5xx)일 때는 로그인 상태를 유지
            if (res.status < 500)
                tokenStore.clear();
            throw await toError(res);
        }
        tokenStore.set(await res.json());
    })().finally(() => { refreshing = null; });
    return refreshing;
}
export async function request(path, options = {}) {
    const usedToken = tokenStore.get()?.accessToken;
    let res = await send(path, options, usedToken);
    if (res.status === 401 && options.auth !== false) {
        // 그사이 다른 요청이 이미 갱신했다면 바로 재시도
        if (tokenStore.get()?.accessToken === usedToken)
            await refreshTokens();
        res = await send(path, options, tokenStore.get()?.accessToken);
    }
    if (!res.ok)
        throw await toError(res);
    if (res.status === 204)
        return undefined;
    return (options.blob ? res.blob() : res.json());
}
