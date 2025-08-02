import AsyncStorage from '@react-native-async-storage/async-storage';

// API Configuration
const API_BASE_URL = __DEV__ 
  ? 'http://192.168.29.16:5000/api' 
  : 'https://your-production-api.com/api';

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface AuthResponse {
  user: {
    _id: string;
    phoneNumber: string;
    name?: string;
    email?: string;
    profile?: any;
    kyc?: any;
    wallet?: any;
  };
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}

// API Service Class
class ApiService {
  private baseURL: string;
  private accessToken: string | null = null;

  constructor() {
    this.baseURL = API_BASE_URL;
    this.loadToken();
  }

  // Load token from storage
  private async loadToken() {
    try {
      this.accessToken = await AsyncStorage.getItem('accessToken');
    } catch (error) {
      console.error('Error loading token:', error);
    }
  }

  // Save token to storage
  private async saveToken(token: string) {
    try {
      await AsyncStorage.setItem('accessToken', token);
      this.accessToken = token;
    } catch (error) {
      console.error('Error saving token:', error);
    }
  }

  // Clear token from storage
  private async clearToken() {
    try {
      await AsyncStorage.removeItem('accessToken');
      this.accessToken = null;
    } catch (error) {
      console.error('Error clearing token:', error);
    }
  }

  // Make HTTP request
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.accessToken) {
      headers.Authorization = `Bearer ${this.accessToken}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          // Token expired or invalid
          await this.clearToken();
          throw new Error('Authentication failed');
        }
        throw new Error(data.message || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Authentication Methods
  async sendOTP(phoneNumber: string): Promise<ApiResponse> {
    return this.request('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber }),
    });
  }

  async verifyOTP(phoneNumber: string, otp: string): Promise<ApiResponse<AuthResponse>> {
    const response = await this.request<AuthResponse>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber, otp }),
    });

    if (response.success && response.data?.tokens?.accessToken) {
      await this.saveToken(response.data.tokens.accessToken);
    }

    return response;
  }

  async googleSignIn(idToken: string): Promise<ApiResponse<AuthResponse>> {
    const response = await this.request<AuthResponse>('/auth/google-signin', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    });

    if (response.success && response.data?.tokens?.accessToken) {
      await this.saveToken(response.data.tokens.accessToken);
    }

    return response;
  }

  async refreshToken(): Promise<ApiResponse<AuthResponse>> {
    const response = await this.request<AuthResponse>('/auth/refresh-token', {
      method: 'POST',
    });

    if (response.success && response.data?.tokens?.accessToken) {
      await this.saveToken(response.data.tokens.accessToken);
    }

    return response;
  }

  async logout(): Promise<void> {
    try {
      await this.request('/auth/logout', { method: 'POST' });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      await this.clearToken();
    }
  }

  // User Profile Methods
  async getUserProfile(): Promise<ApiResponse> {
    return this.request('/user/profile');
  }

  async updateUserProfile(profileData: any): Promise<ApiResponse> {
    return this.request('/user/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  // Job Methods
  async getJobs(filters?: any): Promise<ApiResponse> {
    const queryParams = filters ? `?${new URLSearchParams(filters).toString()}` : '';
    return this.request(`/jobs${queryParams}`);
  }

  async searchJobs(query: string, filters?: any): Promise<ApiResponse> {
    const params = { query, ...filters };
    const queryParams = new URLSearchParams(params).toString();
    return this.request(`/jobs/search?${queryParams}`);
  }

  async getJobById(jobId: string): Promise<ApiResponse> {
    return this.request(`/jobs/${jobId}`);
  }

  // Application Methods
  async applyForJob(jobId: string, applicationData: any): Promise<ApiResponse> {
    return this.request('/applications', {
      method: 'POST',
      body: JSON.stringify({ jobId, ...applicationData }),
    });
  }

  async getUserApplications(): Promise<ApiResponse> {
    return this.request('/applications');
  }

  // Transaction Methods
  async getUserTransactions(): Promise<ApiResponse> {
    return this.request('/transactions');
  }

  async requestWithdrawal(amount: number, bankDetails: any): Promise<ApiResponse> {
    return this.request('/transactions/withdraw', {
      method: 'POST',
      body: JSON.stringify({ amount, bankDetails }),
    });
  }

  // Complaint Methods
  async fileComplaint(complaintData: any): Promise<ApiResponse> {
    return this.request('/complaints', {
      method: 'POST',
      body: JSON.stringify(complaintData),
    });
  }

  async getUserComplaints(): Promise<ApiResponse> {
    return this.request('/complaints');
  }

  // KYC Methods
  async getKYCStatus(): Promise<ApiResponse> {
    return this.request('/kyc/status');
  }

  async submitKYCVerification(kycData: any): Promise<ApiResponse> {
    return this.request('/kyc/verify', {
      method: 'POST',
      body: JSON.stringify(kycData),
    });
  }

  // Voice Methods
  async transcribeVoice(audioFile: any): Promise<ApiResponse> {
    const formData = new FormData();
    formData.append('audio', audioFile);

    return this.request('/voice/transcribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      body: formData,
    });
  }

  async synthesizeText(text: string): Promise<ApiResponse> {
    return this.request('/voice/synthesize', {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
  }

  async processVoiceCommand(command: string): Promise<ApiResponse> {
    return this.request('/voice/process', {
      method: 'POST',
      body: JSON.stringify({ command }),
    });
  }

  // Notification Methods
  async getNotifications(): Promise<ApiResponse> {
    return this.request('/notifications');
  }

  async markNotificationAsRead(notificationId: string): Promise<ApiResponse> {
    return this.request(`/notifications/${notificationId}/read`, {
      method: 'PUT',
    });
  }

  async markAllNotificationsAsRead(): Promise<ApiResponse> {
    return this.request('/notifications/read-all', {
      method: 'PUT',
    });
  }

  // Utility Methods
  isAuthenticated(): boolean {
    return !!this.accessToken;
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }
}

// Export singleton instance
export const apiService = new ApiService();
export default apiService; 