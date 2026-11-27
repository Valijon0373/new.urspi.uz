import { request } from './client';

export const SEASON_STORAGE_KEY = 'app-season';
export const VALID_SEASONS = ['bahor', 'yoz', 'kuz', 'qish'];

/**
 * Normalize season string to allowed lowercase value or null (disabled).
 */
export const normalizeSeason = (value) => {
    if (value === null || value === undefined) return null;
    const normalized = String(value).trim().toLowerCase();
    if (!normalized) return null;
    return VALID_SEASONS.includes(normalized) ? normalized : null;
};

/**
 * Read cached season from localStorage safely.
 */
export const getCachedSeason = () => {
    try {
        return normalizeSeason(localStorage.getItem(SEASON_STORAGE_KEY));
    } catch {
        return null;
    }
};

/**
 * Sync season value into localStorage cache and notify active listeners.
 */
export const syncSeasonCache = (season, { dispatch = true } = {}) => {
    const normalized = normalizeSeason(season);
    try {
        if (normalized) {
            localStorage.setItem(SEASON_STORAGE_KEY, normalized);
        } else {
            localStorage.removeItem(SEASON_STORAGE_KEY);
        }
    } catch {
        // Ignore storage errors (e.g. private browsing restrictions)
    }

    if (dispatch && typeof window !== 'undefined') {
        window.dispatchEvent(
            new CustomEvent('season-change', {
                detail: { season: normalized },
            })
        );
    }

    return normalized;
};

/**
 * Extract normalized season response from ApiResponse wrapper or flat JSON.
 */
const parseSeasonResponse = (response) => {
    const payload =
        response && typeof response === 'object' && 'data' in response
            ? response.data
            : response;

    const rawSeason =
        payload && typeof payload === 'object' ? payload.season : payload;

    return {
        season: normalizeSeason(rawSeason),
        updatedAt: payload && typeof payload === 'object' ? (payload.updatedAt ?? null) : null,
        message: response && typeof response === 'object' ? (response.message ?? '') : '',
    };
};

export const settingsAPI = {
    /**
     * Public endpoint (no JWT required) — GET /api/landing/season
     */
    getPublicSeason: async () => {
        const res = await request('/api/landing/season', {
            skipAuth: true,
            skipLoading: true,
        });
        return parseSeasonResponse(res);
    },

    /**
     * Admin endpoint (JWT required) — GET /api/settings/season
     */
    getSeason: async () => {
        const res = await request('/api/settings/season', {
            skipLoading: true,
        });
        return parseSeasonResponse(res);
    },

    /**
     * Admin endpoint (JWT required) — PUT /api/settings/season
     * Pass one of 'bahor' | 'yoz' | 'kuz' | 'qish' or null to disable.
     */
    updateSeason: async (season) => {
        const normalized = normalizeSeason(season);
        const res = await request('/api/settings/season', {
            method: 'PUT',
            body: { season: normalized },
            skipLoading: true,
        });
        return parseSeasonResponse(res);
    },
};
