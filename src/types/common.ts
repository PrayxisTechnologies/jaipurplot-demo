export type UserRole = 'buyer' | 'owner' | 'dealer' | 'builder' | 'admin';

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

export interface DatabaseHealthData {
  status: 'connected' | 'connecting' | 'disconnected' | 'disconnecting' | 'pending';
  readyState: number;
}
