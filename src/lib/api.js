const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined" ? "" : "http://localhost:7000");

// In-memory cache for fast instant client navigation (60s TTL)
const clientCache = new Map();
// In-flight request tracker to prevent duplicate simultaneous fetches
const inFlightRequests = new Map();

export function clearClientCache(prefix = "") {
  if (!prefix) {
    clientCache.clear();
  } else {
    for (const key of clientCache.keys()) {
      if (key.includes(prefix)) clientCache.delete(key);
    }
  }
}

// Helper for authenticated & unauthenticated requests
async function request(endpoint, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const url = endpoint.startsWith("http") ? endpoint : `${API_BASE}${endpoint}`;
  const isGet = method === "GET";

  // Check client memory cache for GET requests
  if (isGet && !options.skipCache) {
    const cached = clientCache.get(url);
    if (cached && Date.now() < cached.expireAt) {
      return cached.data;
    }
  }

  // Deduplicate identical in-flight GET requests
  if (isGet && inFlightRequests.has(url)) {
    return inFlightRequests.get(url);
  }

  const headers = {
    ...options.headers,
  };

  // Attach auth token if available in localStorage
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("admin_token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  // If body is not FormData, default to JSON
  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(options.body);
  }

  const fetchPromise = (async () => {
    try {
      const res = await fetch(url, {
        ...options,
        headers,
      });

      const data = await res.json();

      // Cache successful GET responses for 60 seconds
      if (isGet && data && data.success !== false) {
        clientCache.set(url, {
          data,
          expireAt: Date.now() + 60000,
        });
      } else if (!isGet) {
        // Mutation occurred (POST, PUT, DELETE): invalidate cache
        clearClientCache();
      }

      return data;
    } catch (error) {
      console.error(`API Error on [${endpoint}]:`, error);
      return { success: false, error: error.message };
    } finally {
      if (isGet) {
        inFlightRequests.delete(url);
      }
    }
  })();

  if (isGet) {
    inFlightRequests.set(url, fetchPromise);
  }

  return fetchPromise;
}

// ====================== AUTH APIs ======================
export const api = {
  // Auth
  adminLogin: (email, password) =>
    request("/v1/api/auth/login", {
      method: "POST",
      body: { email, password },
    }),

  adminRegister: (data) =>
    request("/v1/api/auth/register", {
      method: "POST",
      body: data,
    }),

  getMe: () =>
    request("/v1/api/auth/me", {
      method: "GET",
    }),

  userLogin: (email, password) =>
    request("/v1/api/auth/user-login", {
      method: "POST",
      body: { email, password },
    }),

  userRegister: (data) =>
    request("/v1/api/auth/user-register", {
      method: "POST",
      body: data,
    }),

  // ====================== CATEGORIES ======================
  getCategories: () => request("/v1/api/get-category"),
  getCategoryBySlug: (slug) => request(`/v1/api/get-category/${slug}`),
  getCategoryById: (id) => request(`/v1/api/get-category/id/${id}`),
  createCategory: (data) =>
    request("/v1/api/create-category", {
      method: "POST",
      body: data,
    }),
  updateCategory: (id, data) =>
    request(`/v1/api/update-category/${id}`, {
      method: "PUT",
      body: data,
    }),
  deleteCategory: (id) =>
    request(`/v1/api/delete-category/${id}`, {
      method: "DELETE",
    }),

  // ====================== PACKAGES ======================
  getPackages: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/v1/api/get-packeges${query ? `?${query}` : ""}`);
  },
  getPackageBySlug: (slug) => request(`/v1/api/get-packeges/${slug}`),
  getPackageById: (id) => request(`/v1/api/get-packeges/id/${id}`),
  createPackage: (data) =>
    request("/v1/api/create-packeges", {
      method: "POST",
      body: data,
    }),
  updatePackage: (id, data) =>
    request(`/v1/api/update-packeges/${id}`, {
      method: "PUT",
      body: data,
    }),
  deletePackage: (id) =>
    request(`/v1/api/delete-packeges/${id}`, {
      method: "DELETE",
    }),

  // ====================== DESTINATIONS ======================
  getDestinations: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/v1/api/get-destination${query ? `?${query}` : ""}`);
  },
  getDestinationBySlug: (slug) => request(`/v1/api/get-destination/${slug}`),
  getDestinationById: (id) => request(`/v1/api/get-destination/id/${id}`),
  createDestination: (data) =>
    request("/v1/api/create-destination", {
      method: "POST",
      body: data,
    }),
  updateDestination: (id, data) =>
    request(`/v1/api/update-destination/${id}`, {
      method: "PUT",
      body: data,
    }),
  deleteDestination: (id) =>
    request(`/v1/api/delete-destination/${id}`, {
      method: "DELETE",
    }),

  // ====================== BLOGS ======================
  getBlogs: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/v1/api/get-blog${query ? `?${query}` : ""}`);
  },
  getBlogBySlug: (slug) => request(`/v1/api/get-blog/${slug}`),
  getBlogById: (id) => request(`/v1/api/get-blog/id/${id}`),
  createBlog: (data) =>
    request("/v1/api/create-blog", {
      method: "POST",
      body: data,
    }),
  updateBlog: (id, data) =>
    request(`/v1/api/update-blog/${id}`, {
      method: "PUT",
      body: data,
    }),
  deleteBlog: (id) =>
    request(`/v1/api/delete-blog/${id}`, {
      method: "DELETE",
    }),

  // ====================== PAGES ======================
  getPages: () => request("/v1/api/get-Page"),
  getPageBySlug: (slug) => request(`/v1/api/get-Page/${slug}`),
  getPageById: (id) => request(`/v1/api/get-Page/id/${id}`),
  createPage: (data) =>
    request("/v1/api/create-Page", {
      method: "POST",
      body: data,
    }),
  updatePage: (id, data) =>
    request(`/v1/api/update-Page/${id}`, {
      method: "PUT",
      body: data,
    }),
  deletePage: (id) =>
    request(`/v1/api/delete-Page/${id}`, {
      method: "DELETE",
    }),

  // ====================== ENQUIRIES ======================
  getEnquiries: () => request("/v1/api/get-enquiry"),
  createEnquiry: (data) =>
    request("/v1/api/create-enquiry", {
      method: "POST",
      body: data,
    }),
  updateEnquiry: (id, data) =>
    request(`/v1/api/update-enquiry/${id}`, {
      method: "PUT",
      body: data,
    }),
  deleteEnquiry: (id) =>
    request(`/v1/api/delete-enquiry/${id}`, {
      method: "DELETE",
    }),

  // ====================== FAQs ======================
  getFaqs: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/v1/api/get-faq${query ? `?${query}` : ""}`);
  },
  createFaq: (data) =>
    request("/v1/api/create-faq", {
      method: "POST",
      body: data,
    }),
  updateFaq: (id, data) =>
    request(`/v1/api/update-faq/${id}`, {
      method: "PUT",
      body: data,
    }),
  deleteFaq: (id) =>
    request(`/v1/api/delete-faq/${id}`, {
      method: "DELETE",
    }),

  // ====================== SITE SETTINGS / FOOTER ======================
  getSettings: () => request("/v1/api/get-settings"),
  updateSettings: (data) =>
    request("/v1/api/update-settings", {
      method: "PUT",
      body: data,
    }),

  // ====================== EMAILS ======================
  sendContactEmail: (data) =>
    request("/contact/send-email", {
      method: "POST",
      body: data,
    }),
  sendEnquiryEmail: (data) =>
    request("/enquiry/send-email", {
      method: "POST",
      body: data,
    }),

  // ====================== UPLOAD ======================
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return request("/api/upload", {
      method: "POST",
      body: formData,
    });
  },
};
