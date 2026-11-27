import { request } from './client';

/** Existing file name/path for updates. Never treat preview URLs as MultipartFile. */
function extractStoredFileName(value) {
    if (!value) return '';
    if (typeof value === 'object') {
        value = value.link || value.url || value.path || value.fileName || value.photoLink || '';
    }
    if (typeof value !== 'string') return '';
    const trimmed = value.trim();
    if (!trimmed || trimmed.startsWith('blob:') || trimmed.startsWith('data:')) return '';
    try {
        const path = trimmed.startsWith('http') ? new URL(trimmed).pathname : trimmed;
        const name = path.split('/').filter(Boolean).pop() || '';
        return name.split('?')[0];
    } catch {
        return trimmed.split('/').pop()?.split('?')[0] || '';
    }
}

/**
 * Builds JSON payload for EmployeeDTO
 */
export function buildEmployeePayload(data = {}) {
    if (data instanceof FormData) return data;
    const {
        fullNameUz = '',
        fullNameRu = '',
        fullNameEn = '',
        phoneNumber = '',
        email = '',
        positionTitleUz = '',
        positionTitleRu = '',
        positionTitleEn = '',
        positionId,
        centerId,
        sortOrder = 0,
    } = data;

    const mainName = fullNameUz || data.fullName || '';
    const mainPos = positionTitleUz || data.positionTitle || '';

    const payload = {
        fullNameUz: mainName,
        fullName: mainName,
        fullNameRu,
        fullNameEn,
        positionTitleUz: mainPos,
        positionTitle: mainPos,
        positionTitleRu,
        positionTitleEn,
        sortOrder: Number(sortOrder) || 0,
    };

    if (phoneNumber) payload.phoneNumber = phoneNumber;
    if (email) payload.email = email;

    if (centerId != null && centerId !== '' && String(centerId) !== 'undefined') {
        payload.centerId = Number(centerId) || centerId;
    }
    if (positionId != null && positionId !== '' && String(positionId) !== 'undefined') {
        payload.positionId = Number(positionId) || positionId;
    }

    const photoLink = extractStoredFileName(data.photo || data.photoLink);
    if (photoLink) payload.photoLink = photoLink;

    return payload;
}

/**
 * Employee create/update FormData (Swagger EmployeeDTO + legacy full_name workaround)
 */
export function buildEmployeeFormData(data = {}) {
    if (data instanceof FormData) return data;
    const {
        fullNameUz,
        fullNameRu,
        fullNameEn,
        phoneNumber,
        email,
        positionTitleUz,
        positionTitleRu,
        positionTitleEn,
        positionId,
        centerId,
        photo,
        cv,
        sortOrder = 0,
    } = data;

    const fd = new FormData();
    const mainName = fullNameUz || data.fullName || '';
    const mainPos = positionTitleUz || data.positionTitle || '';

    fd.append('fullNameUz', mainName);
    fd.append('fullName', mainName);
    if (fullNameRu) fd.append('fullNameRu', fullNameRu);
    if (fullNameEn) fd.append('fullNameEn', fullNameEn);
    if (phoneNumber) fd.append('phoneNumber', phoneNumber);
    if (email) fd.append('email', email);

    fd.append('positionTitleUz', mainPos);
    fd.append('positionTitle', mainPos);
    if (positionTitleRu) fd.append('positionTitleRu', positionTitleRu);
    if (positionTitleEn) fd.append('positionTitleEn', positionTitleEn);

    if (positionId != null && positionId !== '' && String(positionId) !== 'undefined') {
        fd.append('positionId', String(positionId));
    }
    if (centerId != null && centerId !== '' && String(centerId) !== 'undefined') {
        fd.append('centerId', String(centerId));
    }

    if (photo instanceof File) {
        fd.append('photo', photo);
    } else {
        const photoLink = extractStoredFileName(photo || data.photoLink);
        if (photoLink) fd.append('photoLink', photoLink);
    }
    if (cv instanceof File) {
        fd.append('cv', cv);
    }

    fd.append('sortOrder', String(sortOrder != null && sortOrder !== '' ? sortOrder : 0));
    return fd;
}

function shouldRetryAsJson(err) {
    const msg = String(err?.message || '');
    return /400|415|Content|multipart|photo|convert|request part|not a valid/i.test(msg);
}

export const employeesAPI = {
    getAll: (lang) => lang ? request(`/api/employees/lang/${lang}`) : request('/api/employees'),
    getLanding: (page = 0, size = 50, lang = 'uz') => request(`/api/landing/employees?page=${page}&size=${size}&lang=${lang}`),
    getLandingById: (id, lang = 'uz') => request(`/api/landing/employees/${id}?lang=${lang}`),
    getLandingByCenter: (centerId, page = 0, size = 100, lang = 'uz') =>
        request(`/api/landing/centers/${centerId}/employees?page=${page}&size=${size}&lang=${lang}`),
    getByCenter: (centerId, lang) => request(`/api/employees/center/${centerId}/lang/${lang}`),
    getById: (id) => request(`/api/employees/${id}`),
    create: async (data) => {
        if (data instanceof FormData) {
            return request('/api/employees', { method: 'POST', body: data });
        }
        const formData = buildEmployeeFormData(data);
        try {
            return await request('/api/employees', { method: 'POST', body: formData });
        } catch (err) {
            if (shouldRetryAsJson(err)) {
                const payload = buildEmployeePayload(data);
                return await request('/api/employees', { method: 'POST', body: payload });
            }
            throw err;
        }
    },
    update: async (id, data) => {
        if (data instanceof FormData) {
            return request(`/api/employees/${id}`, { method: 'PUT', body: data });
        }
        const formData = buildEmployeeFormData(data);
        try {
            return await request(`/api/employees/${id}`, { method: 'PUT', body: formData });
        } catch (err) {
            if (shouldRetryAsJson(err)) {
                const payload = buildEmployeePayload(data);
                return await request(`/api/employees/${id}`, { method: 'PUT', body: payload });
            }
            throw err;
        }
    },
    toggleStatus: (id) => request(`/api/employees/change/status/${id}`, { method: 'PUT' }),
    delete: (id) => request(`/api/employees/${id}`, { method: 'DELETE' }),
};
