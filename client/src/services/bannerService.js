import { API_BASE_URL, safeJson } from '../config/api';

const API_BASE = `${API_BASE_URL}/api/banners`;

export const DEFAULT_BANNERS = [
  {
    _id: 'default-1',
    title: 'Arduino Nano - Compact Power for IoT & Robotics',
    image: '/images/banners/arduino_nano_banner.jpg',
    mobileImage: '',
    link: '/shop?category=Development+Boards',
    order: 0,
    isActive: true
  },
  {
    _id: 'default-2',
    title: 'Smart IoT & Robotics Kits - Hardware + Tested Code',
    image: '/images/banners/iot_robotics_kits_banner.jpg',
    mobileImage: '',
    link: '/shop?category=IoT+Kits',
    order: 1,
    isActive: true
  }
];

const BANNERS_CACHE_KEY = 'upvolt_cached_banners';

export const getCachedBanners = () => {
  try {
    const raw = localStorage.getItem(BANNERS_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_BANNERS;
};

/**
 * Fetch all active hero banners for public homepage display
 */
export const fetchBanners = async () => {
  try {
    const res = await fetch(API_BASE);
    const data = await safeJson(res);
    if (res.ok && data && data.banners && data.banners.length > 0) {
      try {
        localStorage.setItem(BANNERS_CACHE_KEY, JSON.stringify(data.banners));
      } catch {
        // ignore storage errors
      }
      return {
        banners: data.banners,
        count: data.banners.length,
        source: 'database'
      };
    }
    return { banners: DEFAULT_BANNERS, count: DEFAULT_BANNERS.length, source: 'fallback' };
  } catch (error) {
    console.warn('API fetch banners failed, using fallback:', error.message);
    return { banners: DEFAULT_BANNERS, count: DEFAULT_BANNERS.length, source: 'fallback' };
  }
};

/**
 * Fetch all banners for Admin Dashboard (includes inactive ones)
 */
export const fetchAllBannersAdmin = async (token) => {
  const effectiveToken = token || localStorage.getItem('upvolt_token') || localStorage.getItem('campuscircuit_token');
  const headers = {};
  if (effectiveToken) {
    headers['Authorization'] = `Bearer ${effectiveToken}`;
  }

  const res = await fetch(`${API_BASE}/admin`, { headers });
  const data = await safeJson(res);
  if (!res.ok) {
    throw new Error(data?.message || 'Failed to fetch admin banners');
  }
  return data.banners || [];
};

/**
 * Create a new hero banner (Admin only)
 */
export const createBanner = async (bannerData, token) => {
  const effectiveToken = token || localStorage.getItem('upvolt_token') || localStorage.getItem('campuscircuit_token');
  const headers = { 'Content-Type': 'application/json' };
  if (effectiveToken) {
    headers['Authorization'] = `Bearer ${effectiveToken}`;
  }

  const res = await fetch(API_BASE, {
    method: 'POST',
    headers,
    body: JSON.stringify(bannerData)
  });

  const data = await safeJson(res);
  if (!res.ok || !data.success) {
    throw new Error(data?.message || 'Failed to create banner');
  }
  return data.banner;
};

/**
 * Update an existing hero banner (Admin only)
 */
export const updateBanner = async (id, bannerData, token) => {
  const effectiveToken = token || localStorage.getItem('upvolt_token') || localStorage.getItem('campuscircuit_token');
  const headers = { 'Content-Type': 'application/json' };
  if (effectiveToken) {
    headers['Authorization'] = `Bearer ${effectiveToken}`;
  }

  const res = await fetch(`${API_BASE}/${id}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(bannerData)
  });

  const data = await safeJson(res);
  if (!res.ok || !data.success) {
    throw new Error(data?.message || 'Failed to update banner');
  }
  return data.banner;
};

/**
 * Delete a hero banner (Admin only)
 */
export const deleteBanner = async (id, token) => {
  const effectiveToken = token || localStorage.getItem('upvolt_token') || localStorage.getItem('campuscircuit_token');
  const headers = {};
  if (effectiveToken) {
    headers['Authorization'] = `Bearer ${effectiveToken}`;
  }

  const res = await fetch(`${API_BASE}/${id}`, {
    method: 'DELETE',
    headers
  });

  const data = await safeJson(res);
  if (!res.ok || !data.success) {
    throw new Error(data?.message || 'Failed to delete banner');
  }
  return data;
};

/**
 * Reorder banners (Admin only)
 */
export const reorderBanners = async (items, token) => {
  const effectiveToken = token || localStorage.getItem('upvolt_token') || localStorage.getItem('campuscircuit_token');
  const headers = { 'Content-Type': 'application/json' };
  if (effectiveToken) {
    headers['Authorization'] = `Bearer ${effectiveToken}`;
  }

  const res = await fetch(`${API_BASE}/reorder`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ items })
  });

  const data = await safeJson(res);
  if (!res.ok || !data.success) {
    throw new Error(data?.message || 'Failed to reorder banners');
  }
  return data.banners;
};

