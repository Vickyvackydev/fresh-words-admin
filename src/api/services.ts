import { api } from "./client";

export interface LoginResponse {
  token: string;
  email: string;
}

export interface DashboardPackageSummary {
  id: string;
  category: string;
  year: number;
  status: "draft" | "published" | "archived" | string;
  file_name: string;
  uploaded_at: string;
  devotionals_count?: number;
  devotionals?: Devotional[];
}

export interface DashboardStats {
  total_feedback: number;
  unread_feedback: number;
  published_packages: number;
  total_devotionals: number;
  total_hymns?: number;
  db_storage_usage: string;
  active_packages?: DashboardPackageSummary[];
  packages?: DashboardPackageSummary[];
  total_active_reads?: number;
  active_reads_percentage_change?: string;
  daily_analytics?: { day: string; reads: number; feedback: number }[];
}

export interface Feedback {
  id: string;
  name: string;
  email: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface FeedbackPaginated {
  data: {
    items: Feedback[];
    total: number;
    page: number;
    limit: number;
  };
}

export interface Settings {
  id?: string;
  church_name: string;
  app_logo_url: string;
  support_email: string;
  privacy_policy_url: string;
  terms_of_service_url: string;
  about_us: string;

  daily_deliverance_enabled: boolean;
  daily_deliverance_time: string;
  daily_deliverance_randomize: boolean;

  holiness_enabled: boolean;
  holiness_time: string;
  holiness_randomize: boolean;

  prayer_enabled: boolean;
  prayer_time: string;
  prayer_randomize: boolean;

  yearly_devotional_enabled: boolean;
  yearly_devotional_time: string;
  yearly_devotional_randomize: boolean;

  daily_quote_text?: string;
  daily_quote_author?: string;

  latest_app_version?: string;
  min_required_version?: string;
  force_update?: boolean;
  update_title?: string;
  update_message?: string;
  play_store_url?: string;
  app_store_url?: string;
}

export interface Devotional {
  id: string;
  package_id: string;
  category: string;
  title: string;
  scripture_quote: string;
  scripture_reference: string;
  body: string;
  prayer: string;
  reflection: string;
  action_points: string; // JSON string
  default_day: number;
  created_at: string;
}

export interface ValidationIssue {
  day_of_year: number;
  date_text: string;
  severity: "error" | "warning";
  message: string;
}

export interface UploadResponse {
  package_id: string;
  total_parsed: number;
  is_valid: boolean;
  issues: ValidationIssue[];
}

export interface Package {
  id: string;
  category: string;
  year: number;
  status: "draft" | "published" | "archived";
  file_name: string;
  uploaded_at: string;
  devotionals?: Devotional[];
}

export interface Hymn {
  id: string;
  number: number;
  title: string;
  chorus?: string;
  verses: string | string[];
  category?: string;
  author?: string;
  key?: string;
  created_at?: string;
  updated_at?: string;
}

export interface HymnsPaginated {
  items: Hymn[];
  total: number;
  page: number;
  limit: number;
  total_pages?: number;
}

export const adminService = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await api.post("/auth/login", { email, password });
    return response.data.data;
  },

  getDashboardStats: async (): Promise<DashboardStats> => {
    const response = await api.get("/admin/dashboard");
    return response.data.data;
  },

  getFeedback: async (
    page: number,
    limit: number,
  ): Promise<FeedbackPaginated> => {
    const response = await api.get("/admin/feedback", {
      params: { page, limit },
    });
    return response.data;
  },

  markFeedbackRead: async (id: string): Promise<Feedback> => {
    const response = await api.put(`/admin/feedback/${id}/read`);
    return response.data.data;
  },

  deleteFeedback: async (id: string): Promise<void> => {
    await api.delete(`/admin/feedback/${id}`);
  },

  getSettings: async (): Promise<Settings> => {
    const response = await api.get("/admin/settings");
    return response.data.data;
  },

  updateSettings: async (settings: Partial<Settings>): Promise<Settings> => {
    const response = await api.put("/admin/settings", settings);
    return response.data.data;
  },

  uploadPackage: async (
    category: string,
    year: number,
    file: File,
    packageId?: string,
    onProgress?: (percent: number) => void,
    signal?: AbortSignal
  ): Promise<any> => {
    const formData = new FormData();
    formData.append("category", category);
    formData.append("year", year.toString());
    formData.append("file", file);
    if (packageId) {
      formData.append("package_id", packageId);
    }

    const response = await api.post("/admin/packages/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total && onProgress) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percent);
        }
      },
      signal,
    });
    return response.data.data;
  },

  publishPackage: async (packageId: string): Promise<Package> => {
    const response = await api.post("/admin/packages/publish", {
      package_id: packageId,
    });
    return response.data.data;
  },

  unpublishPackage: async (packageId: string): Promise<Package> => {
    const response = await api.post("/admin/packages/unpublish", {
      package_id: packageId,
    });
    return response.data.data;
  },

  rollbackPackage: async (packageId: string): Promise<Package> => {
    const response = await api.post("/admin/packages/rollback", {
      package_id: packageId,
    });
    return response.data.data;
  },

  getPackageHistory: async (category: string): Promise<Package[]> => {
    const response = await api.get("/admin/packages/history", {
      params: { category },
    });
    return response.data.data;
  },

  deletePackage: async (packageId: string): Promise<any> => {
    const response = await api.delete(`/admin/packages/${packageId}`);
    return response.data.data;
  },

  updateDevotional: async (
    devotionalId: string,
    data: {
      title: string;
      scripture_reference?: string;
      scripture_quote?: string;
      body: string;
      prayer?: string;
      reflection?: string;
    }
  ): Promise<any> => {
    const response = await api.put(`/admin/devotionals/${devotionalId}`, data);
    return response.data.data;
  },

  createDevotional: async (data: {
    category: string;
    package_id?: string;
    default_day: number;
    title: string;
    scripture_reference: string;
    scripture_quote: string;
    body: string;
    prayer?: string;
    reflection?: string;
    action_points?: string;
  }): Promise<any> => {
    const response = await api.post("/admin/devotionals", data);
    return response.data.data;
  },

  deleteDevotional: async (devotionalId: string): Promise<any> => {
    const response = await api.delete(`/admin/devotionals/${devotionalId}`);
    return response.data.data;
  },

  // Hymn management
  getHymns: async (
    page = 1,
    limit = 1000,
    q = "",
    category = "",
    book = "english"
  ): Promise<HymnsPaginated> => {
    const response = await api.get("/admin/hymns", {
      params: { page, limit, q, category, book },
    });
    return response.data.data;
  },

  createHymn: async (data: Partial<Hymn>, book = "english"): Promise<Hymn> => {
    const response = await api.post(`/admin/hymns?book=${book}`, data);
    return response.data.data;
  },

  updateHymn: async (id: string, data: Partial<Hymn>, book = "english"): Promise<Hymn> => {
    const response = await api.put(`/admin/hymns/${id}?book=${book}`, data);
    return response.data.data;
  },

  deleteHymn: async (id: string, book = "english"): Promise<any> => {
    const response = await api.delete(`/admin/hymns/${id}?book=${book}`);
    return response.data.data;
  },

  bulkUploadHymns: async (fileOrData: File | any[], lang: string = "en", book: string = "english"): Promise<any> => {
    const targetBook = lang === "yo" || book === "yoruba" ? "yoruba" : "english";
    if (fileOrData instanceof File) {
      const formData = new FormData();
      formData.append("file", fileOrData);
      formData.append("lang", lang);
      formData.append("book", targetBook);
      const response = await api.post(`/admin/hymns/bulk?lang=${lang}&book=${targetBook}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data.data;
    } else {
      const response = await api.post(`/admin/hymns/bulk?lang=${lang}&book=${targetBook}`, fileOrData);
      return response.data.data;
    }
  },

  getHymnTranslation: async (id: string, lang = "yo"): Promise<{
    content_id: string;
    language: string;
    title: string;
    chorus: string;
    verses: string[];
  }> => {
    const response = await api.get(`/admin/hymns/${id}/translation?lang=${lang}`);
    return response.data.data;
  },

  saveHymnTranslation: async (id: string, data: {
    language?: string;
    title: string;
    chorus: string;
    verses: string[];
  }): Promise<any> => {
    const response = await api.put(`/admin/hymns/${id}/translation?lang=${data.language || "yo"}`, data);
    return response.data.data;
  },

  getDevotionalTranslation: async (id: string, lang = "yo"): Promise<{
    content_id: string;
    language: string;
    title: string;
    scripture_quote: string;
    scripture_reference: string;
    body: string;
    prayer: string;
    reflection: string;
  }> => {
    const response = await api.get(`/admin/devotionals/${id}/translation?lang=${lang}`);
    return response.data.data;
  },

  saveDevotionalTranslation: async (id: string, data: {
    language?: string;
    title: string;
    scripture_quote: string;
    scripture_reference: string;
    body: string;
    prayer: string;
    reflection: string;
  }): Promise<any> => {
    const response = await api.put(`/admin/devotionals/${id}/translation?lang=${data.language || "yo"}`, data);
    return response.data.data;
  },

  generateDevotionalAIDraft: async (id: string, lang = "yo"): Promise<{
    title: string;
    scripture_quote: string;
    scripture_reference: string;
    body: string;
    prayer: string;
    reflection: string;
  }> => {
    const response = await api.post(`/admin/devotionals/${id}/translation/ai-draft?lang=${lang}`);
    return response.data.data;
  },
};
