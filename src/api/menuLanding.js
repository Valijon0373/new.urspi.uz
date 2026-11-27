import { request } from './client';

/**
 * Public Landing API for Menu hierarchy:
 * Menu -> Category -> SubCategory -> Info -> Material (year)
 * Completely backed by the REST API (/api/landing/**).
 */

const normalizeLang = (lang = 'uz') => {
  if (!lang) return 'uz';
  const short = String(lang).split('-')[0].toLowerCase();
  return ['uz', 'ru', 'en'].includes(short) ? short : 'uz';
};

const unwrapData = (res) => (res && typeof res === 'object' && 'data' in res ? res.data : res);

const unwrapList = (res) => {
  const data = unwrapData(res);
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  return [];
};

const sortByOrder = (list) =>
  [...list].sort((a, b) => (Number(a?.sortOrder) || 0) - (Number(b?.sortOrder) || 0));

// Lightweight in-memory cache for Navbar hierarchy per language (never stored in localStorage)
const hierarchyCache = new Map();
const hierarchyPending = new Map();

export const clearMenuLandingCache = () => {
  hierarchyCache.clear();
  hierarchyPending.clear();
};

export const menuLandingAPI = {
  /**
   * 2.1 Menular ro'yxati
   */
  getMenus: async (lang = 'uz') => {
    const l = normalizeLang(lang);
    const res = await request(`/api/landing/menus?lang=${l}`, { skipAuth: true });
    return sortByOrder(unwrapList(res));
  },

  /**
   * Find single menu from /api/landing/menus
   */
  getMenuById: async (menuId, lang = 'uz') => {
    const menus = await menuLandingAPI.getMenus(lang);
    return menus.find((m) => String(m.id) === String(menuId)) || null;
  },

  /**
   * 2.2 Category lar ro'yxati
   */
  getCategories: async (menuId, lang = 'uz') => {
    const l = normalizeLang(lang);
    const res = await request(`/api/landing/menus/${encodeURIComponent(menuId)}/categories?lang=${l}`, { skipAuth: true });
    return sortByOrder(unwrapList(res));
  },

  /**
   * Find single category (with parent menu metadata) across landing menus
   */
  getCategoryById: async (categoryId, lang = 'uz') => {
    const hierarchy = await menuLandingAPI.getMenuHierarchy(lang);
    for (const menu of hierarchy) {
      const found = (menu.categories || []).find((c) => String(c.id) === String(categoryId));
      if (found) {
        return {
          ...found,
          menuId: found.menuId ?? menu.id,
          menuName: menu.name,
        };
      }
    }
    return null;
  },

  /**
   * 2.3 SubCategory lar ro'yxati
   */
  getSubCategories: async (categoryId, lang = 'uz') => {
    const l = normalizeLang(lang);
    const res = await request(`/api/landing/categories/${encodeURIComponent(categoryId)}/subcategories?lang=${l}`, { skipAuth: true });
    return sortByOrder(unwrapList(res));
  },

  /**
   * 2.3 SubCategory detail
   */
  getSubCategoryById: async (id, lang = 'uz') => {
    const l = normalizeLang(lang);
    const res = await request(`/api/landing/subcategories/${encodeURIComponent(id)}?lang=${l}`, { skipAuth: true });
    return unwrapData(res) || null;
  },

  /**
   * Full Menu -> Category -> SubCategory tree for Navbar
   */
  getMenuHierarchy: async (lang = 'uz', { forceRefresh = false } = {}) => {
    const l = normalizeLang(lang);
    if (!forceRefresh && hierarchyCache.has(l)) {
      return hierarchyCache.get(l);
    }
    if (!forceRefresh && hierarchyPending.has(l)) {
      return hierarchyPending.get(l);
    }

    const fetchPromise = (async () => {
      const menus = await menuLandingAPI.getMenus(l);
      const tree = await Promise.all(
        menus.map(async (menu) => {
          let categories = [];
          try {
            categories = await menuLandingAPI.getCategories(menu.id, l);
          } catch (e) {
            categories = [];
          }

          const categoriesWithSubs = await Promise.all(
            categories.map(async (cat) => {
              let subCategories = [];
              try {
                subCategories = await menuLandingAPI.getSubCategories(cat.id, l);
              } catch (e) {
                subCategories = [];
              }
              return {
                ...cat,
                menuId: cat.menuId ?? menu.id,
                menuName: menu.name,
                subCategories,
              };
            })
          );

          return {
            ...menu,
            categories: categoriesWithSubs,
          };
        })
      );

      hierarchyCache.set(l, tree);
      return tree;
    })().finally(() => {
      hierarchyPending.delete(l);
    });

    hierarchyPending.set(l, fetchPromise);
    return fetchPromise;
  },

  /**
   * 2.4 Infos (jadval yoki yangilik feed)
   */
  getSubCategoryInfos: async (subCategoryId, { page = 0, size = 20, lang = 'uz' } = {}) => {
    const l = normalizeLang(lang);
    const res = await request(
      `/api/landing/subcategories/${encodeURIComponent(subCategoryId)}/infos?lang=${l}&page=${page}&size=${size}`,
      { skipAuth: true }
    );
    const data = unwrapData(res) || {};
    const infos = Array.isArray(data.infos) ? data.infos : (Array.isArray(data) ? data : []);
    return {
      subCategory: data.subCategory || null,
      contentType: data.contentType || data.subCategory?.contentType || 'TABLE',
      linkPath: data.linkPath || data.subCategory?.linkPath || null,
      linkTargetType: data.linkTargetType || data.subCategory?.linkTargetType || null,
      fileLink: data.fileLink || data.subCategory?.fileLink || null,
      tableColumns: data.subCategory?.tableColumns || data.tableColumns || '["№", "Sahifa nomi", "Ko\'rish"]',
      infos,
      totalElements: data.totalElements ?? infos.length,
      totalPages: data.totalPages ?? 1,
      number: data.number ?? page,
      size: data.size ?? size,
    };
  },

  /**
   * 2.5 Info detail + yillar
   */
  getInfoDetail: async (id, lang = 'uz') => {
    const l = normalizeLang(lang);
    const res = await request(`/api/landing/infos/${encodeURIComponent(id)}?lang=${l}`, { skipAuth: true });
    const data = unwrapData(res);
    if (!data) return null;
    return {
      id: data.id,
      subCategoryId: data.subCategoryId,
      title: data.title || '',
      content: data.content || null,
      photoLink: data.photoLink || null,
      fileLink: data.fileLink || null,
      fileName: data.fileName || null,
      publishedAt: data.publishedAt || null,
      createdAt: data.createdAt || null,
      sortOrder: data.sortOrder ?? 0,
      years: Array.isArray(data.years) ? data.years : [],
    };
  },

  /**
   * 2.6 Materiallar (yil kesimi)
   */
  getInfoMaterials: async (infoId, { year, page = 0, size = 20, lang = 'uz' } = {}) => {
    const l = normalizeLang(lang);
    let url = `/api/landing/infos/${encodeURIComponent(infoId)}/materials?lang=${l}&page=${page}&size=${size}`;
    if (year !== undefined && year !== null && String(year).trim() !== '') {
      url += `&year=${encodeURIComponent(year)}`;
    }
    const res = await request(url, { skipAuth: true });
    const data = unwrapData(res) || {};
    const content = Array.isArray(data.content) ? data.content : (Array.isArray(data) ? data : []);
    return {
      content,
      page: data.page ?? data.number ?? page,
      size: data.size ?? size,
      totalElements: data.totalElements ?? content.length,
      totalPages: data.totalPages ?? 1,
      first: data.first ?? (page === 0),
      last: data.last ?? true,
    };
  },
};
