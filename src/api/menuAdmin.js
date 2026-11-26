import { request } from './client';

/**
 * Admin API for Menus, Categories, SubCategories, Infos, and Materials
 * Requires authentication token and relevant permissions:
 * MENU_*, MENU_CATEGORY_*, MENU_SUBCATEGORY_*, MENU_INFO_*, MENU_MATERIAL_*
 */

export const menuAdminAPI = {
  // ── Menus ──
  getMenus: () => request('/api/menus'),
  getMenuById: (id) => request(`/api/menus/${id}`),
  createMenu: (data) => request('/api/menus', { method: 'POST', body: data }),
  updateMenu: (id, data) => request(`/api/menus/${id}`, { method: 'PUT', body: data }),
  toggleMenuStatus: (id) => request(`/api/menus/change/status/${id}`, { method: 'PUT' }),
  deleteMenu: (id) => request(`/api/menus/${id}`, { method: 'DELETE' }),

  // ── Menu Categories ──
  getCategories: (menuId) => {
    const hasId = menuId !== undefined && menuId !== null && String(menuId).trim() !== '';
    return request(hasId ? `/api/menu-categories?menuId=${encodeURIComponent(menuId)}` : '/api/menu-categories');
  },
  getCategoryById: (id) => request(`/api/menu-categories/${id}`),
  createCategory: (data) => request('/api/menu-categories', { method: 'POST', body: data }),
  updateCategory: (id, data) => request(`/api/menu-categories/${id}`, { method: 'PUT', body: data }),
  toggleCategoryStatus: (id) => request(`/api/menu-categories/change/status/${id}`, { method: 'PUT' }),
  deleteCategory: (id) => request(`/api/menu-categories/${id}`, { method: 'DELETE' }),

  // ── Menu SubCategories ──
  getSubCategories: (categoryId) => {
    const hasId = categoryId !== undefined && categoryId !== null && String(categoryId).trim() !== '';
    return request(hasId ? `/api/menu-subcategories?categoryId=${encodeURIComponent(categoryId)}` : '/api/menu-subcategories');
  },
  getSubCategoryById: (id) => request(`/api/menu-subcategories/${id}`),
  createSubCategory: (data) => request('/api/menu-subcategories', { method: 'POST', body: data }),
  updateSubCategory: (id, data) => request(`/api/menu-subcategories/${id}`, { method: 'PUT', body: data }),
  toggleSubCategoryStatus: (id) => request(`/api/menu-subcategories/change/status/${id}`, { method: 'PUT' }),
  deleteSubCategory: (id) => request(`/api/menu-subcategories/${id}`, { method: 'DELETE' }),

  // ── Menu Infos (multipart/form-data) ──
  getInfos: (subCategoryId) => {
    const hasId = subCategoryId !== undefined && subCategoryId !== null && String(subCategoryId).trim() !== '';
    return request(hasId ? `/api/menu-infos?subCategoryId=${encodeURIComponent(subCategoryId)}` : '/api/menu-infos');
  },
  getInfoById: (id) => request(`/api/menu-infos/${id}`),
  createInfo: (formData) => request('/api/menu-infos', { method: 'POST', body: formData }),
  updateInfo: (id, formData) => request(`/api/menu-infos/${id}`, { method: 'PUT', body: formData }),
  toggleInfoStatus: (id) => request(`/api/menu-infos/change/status/${id}`, { method: 'PUT' }),
  deleteInfo: (id) => request(`/api/menu-infos/${id}`, { method: 'DELETE' }),

  // ── Menu Materials (multipart/form-data) ──
  getMaterials: (infoId, year) => {
    const params = [];
    if (infoId !== undefined && infoId !== null && String(infoId).trim() !== '') {
      params.push(`infoId=${encodeURIComponent(infoId)}`);
    }
    if (year !== undefined && year !== null && String(year).trim() !== '') {
      params.push(`year=${encodeURIComponent(year)}`);
    }
    const q = params.length > 0 ? `?${params.join('&')}` : '';
    return request(`/api/menu-materials${q}`);
  },
  getMaterialById: (id) => request(`/api/menu-materials/${id}`),
  createMaterial: (formData) => request('/api/menu-materials', { method: 'POST', body: formData }),
  updateMaterial: (id, formData) => request(`/api/menu-materials/${id}`, { method: 'PUT', body: formData }),
  toggleMaterialStatus: (id) => request(`/api/menu-materials/change/status/${id}`, { method: 'PUT' }),
  deleteMaterial: (id) => request(`/api/menu-materials/${id}`, { method: 'DELETE' }),
};
