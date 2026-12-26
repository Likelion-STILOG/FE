import { SERVER_URL, request, tokenStore } from './client.js';
export { ApiError, tokenStore } from './client.js';
const save = (tokens) => { tokenStore.set(tokens); return tokens; };
const post = (path, body, headers) => request(path, { method: 'POST', body, headers });
const publicPost = (path, body) => request(path, { method: 'POST', body, auth: false });
const patch = (path, body) => request(path, { method: 'PATCH', body });
const del = (path) => request(path, { method: 'DELETE' });
const fileForm = (file) => { const f = new FormData(); f.append('file', file); return f; };
export const authApi = {
    checkEmail: (email) => publicPost('/api/auth/check-email', { email }),
    signup: (body) => publicPost('/api/auth/signup', body).then(save),
    login: (email, password) => publicPost('/api/auth/login', { email, password }).then(save),
    async logout() {
        const refreshToken = tokenStore.get()?.refreshToken;
        if (refreshToken)
            await publicPost('/api/auth/logout', { refreshToken });
        tokenStore.clear();
    },
};
export const socialApi = {
    providers: () => request('/api/auth/social/providers', { auth: false }),
    start: (p) => publicPost(`/api/auth/social/${p}/start`),
    async callback(p, body) {
        const result = await publicPost(`/api/auth/social/${p}/callback`, body);
        if (result.tokens)
            save(result.tokens);
        return result;
    },
    signup: (body) => publicPost('/api/auth/social/signup', body).then(save),
};
export const userApi = {
    me: () => request('/api/users/me'),
    update: (body) => patch('/api/users/me', body),
    async withdraw() { await del('/api/users/me'); tokenStore.clear(); },
    changeAvatar: (file) => request('/api/users/me/avatar', { method: 'PUT', body: fileForm(file) }),
    removeAvatar: () => del('/api/users/me/avatar'),
    updateWithAvatar(profile, file, removeAvatar = false) {
        const form = new FormData();
        form.append('profile', new Blob([JSON.stringify(profile)], { type: 'application/json' }));
        if (file)
            form.append('file', file);
        return patch(`/api/users/me/profile?removeAvatar=${removeAvatar}`, form);
    },
    avatarSrc: (avatarUrl) => new URL(avatarUrl, SERVER_URL).href,
};
export const workTypeApi = {
    mine: () => request('/api/work-types'),
    defaults: () => request('/api/work-types/defaults'),
    create: (name) => post('/api/work-types', { name }),
    remove: (id) => del(`/api/work-types/${id}`),
    removeMany: (ids) => post('/api/work-types/batch-delete', { ids }),
};
export const workApi = {
    list: (page = 1, size = 10) => request(`/api/works?page=${page}&size=${size}`),
    recent: () => request('/api/works/recent'),
    detail: (id) => request(`/api/works/${id}`),
    create: (body, key) => post('/api/works', body, { 'Idempotency-Key': key }),
    update: (id, body) => patch(`/api/works/${id}`, body),
    remove: (id) => del(`/api/works/${id}`),
};
export const checkpointApi = {
    list: (workId, page = 1, size = 10) => request(`/api/works/${workId}/checkpoints?page=${page}&size=${size}`),
    detail: (id) => request(`/api/checkpoints/${id}`),
    create: (workId, body, key) => post(`/api/works/${workId}/checkpoints`, body, { 'Idempotency-Key': key }),
    update: (id, body) => patch(`/api/checkpoints/${id}`, body),
};
export const linkApi = {
    list: (workId) => request(`/api/works/${workId}/links`),
    create: (workId, body) => post(`/api/works/${workId}/links`, body),
    update: (id, body) => patch(`/api/links/${id}`, body),
    remove: (id) => del(`/api/links/${id}`),
};
export const fileApi = {
    list: (workId) => request(`/api/works/${workId}/files`),
    upload: (workId, file) => post(`/api/works/${workId}/files`, fileForm(file)),
    download: (id) => request(`/api/files/${id}`, { blob: true }),
    remove: (id) => del(`/api/files/${id}`),
};
