import axios from 'axios';
import { apiClient } from '@/services/apiClient';
import type { PropertyListingFormValues } from '@/features/listing-wizard/listingFormTypes';
import type { ApiResponse } from '@/types/common';
import type { LocationDiscoveryItem, PlottingProject, ProjectPlotUnit, ProjectPlotUnitStatus } from '@/types/project';
import type { ListingModerationStatus, PropertyListing } from '@/types/property';
import type { AuthenticatedUser } from '@/types/user';

export function extractApiErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; errors?: Array<{ path?: string; message?: string }> }
      | undefined;
    if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
      const first = data.errors[0];
      if (first?.message) {
        return first.path ? `${first.path}: ${first.message}` : first.message;
      }
    }
    if (data?.message) return data.message;
    if (error.message) return error.message;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export interface UploadedMediaResponse {
  _id?: string;
  id?: string;
  objectKey: string;
  publicUrl: string | null;
  mimeType: string;
  sizeBytes: number;
  kind: 'image' | 'video' | 'document';
  visibility: 'public' | 'private';
}

export const authLiveApi = {
  async sendOtp(mobile: string, purpose: 'register' | 'login' | 'reset_password') {
    const res = await apiClient.post<
      ApiResponse<{ expiresInSeconds: number; provider: string; devOtpPreview?: string }>
    >('/auth/otp/send', { mobile, purpose });
    return res.data.data!;
  },

  async verifyOtp(mobile: string, purpose: 'register' | 'login' | 'reset_password', code: string) {
    const res = await apiClient.post<ApiResponse<{ verified: boolean; verificationToken: string }>>(
      '/auth/otp/verify',
      { mobile, purpose, code },
    );
    return res.data.data!;
  },
};

export const mediaLiveApi = {
  async uploadFile(
    file: File,
    entityType: 'property' | 'project' | 'legal_doc' | 'kyc' | 'avatar',
    folder = 'uploads',
  ): Promise<UploadedMediaResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('entityType', entityType);
    formData.append('folder', folder);

    const res = await apiClient.post<ApiResponse<{ asset: UploadedMediaResponse }>>(
      '/media/upload',
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      },
    );
    return res.data.data!.asset;
  },

  async getSignedUrl(assetId: string): Promise<string> {
    const res = await apiClient.get<ApiResponse<{ url: string }>>(`/media/${assetId}/signed-url`);
    return res.data.data!.url;
  },
};

function mapFormToBackendPayload(
  values: PropertyListingFormValues,
  saveAsDraft: boolean,
) {
  return {
    saveAsDraft,
    projectId: values.projectId,
    projectSlug: values.projectId,
    title: values.title.trim(),
    listingType: values.listingType,
    plotCategory: values.plotCategory,
    ownershipType: values.ownershipType,
    description: values.description.trim(),
    plotArea: Number(values.plotArea) || 100,
    areaUnit: values.areaUnit,
    frontageFt: Number(values.frontageFt) || 30,
    depthFt: Number(values.depthFt) || 60,
    facing: values.facing,
    isCornerPlot: values.isCornerPlot,
    roadWidthFt: Number(values.roadWidthFt) || 40,
    roadAccess: values.roadAccess,
    availabilityStatus: values.availabilityStatus,
    country: values.country.trim() || 'India',
    state: values.state.trim() || 'Rajasthan',
    city: values.city.trim() || 'Jaipur',
    locality: values.locality.trim(),
    projectColonyName: values.projectColonyName.trim() || undefined,
    fullAddress: values.fullAddress.trim(),
    pincode: values.pincode.trim() || '302017',
    nearbyLandmark: values.nearbyLandmark.trim(),
    coordinates: values.coordinates,
    locationConfirmed: values.locationConfirmed,
    totalPriceInr: Number(values.totalPriceInr) || 0,
    negotiable: values.negotiable,
    bookingAmountInr: values.bookingAmountInr ? Number(values.bookingAmountInr) : undefined,
    additionalChargesInr: values.additionalChargesInr ? Number(values.additionalChargesInr) : undefined,
    stampDutyInfo: values.stampDutyInfo.trim() || undefined,
    maintenanceCharges: values.maintenanceCharges.trim() || undefined,
    reraApplicable: values.reraApplicable,
    reraNumber: values.reraNumber.trim(),
    reraProjectStatus: values.reraProjectStatus,
    approvingAuthority: values.approvingAuthority.trim() || 'Jaipur Development Authority (JDA)',
    legalDocuments: values.legalDocuments.map((d) => ({
      id: d.id,
      docType: d.docType,
      fileName: d.fileName,
      fileSizeBytes: d.fileSizeBytes,
      fileType: d.fileType || 'application/pdf',
      uploadedAt: d.uploadedAt,
    })),
    plotFeatures: values.plotFeatures,
    nearbyFacilities: values.nearbyFacilities,
    customAmenities: values.customAmenities,
    mediaImages: values.mediaImages.map((m) => ({
      id: m.id,
      url: m.url,
      name: m.name,
      isCover: m.isCover,
    })),
    mediaVideos: values.mediaVideos.map((v) => ({
      id: v.id,
      source: v.source,
      url: v.url,
      title: v.title,
      embedUrl: v.embedUrl,
    })),
    seoTitle: values.seoTitle.trim(),
    metaDescription: values.metaDescription.trim(),
    slug: values.slug.trim(),
    focusKeywords: values.focusKeywords,
    nearbyLocationKeywords: values.nearbyLocationKeywords,
    highlights: values.highlights,
    sellingPoints: values.sellingPoints,
    marketingDescription: values.marketingDescription.trim(),
    latchAllowed: values.latchAllowed,
  };
}

export const propertyLiveApi = {
  async fetchFeatured(limit = 6): Promise<PropertyListing[]> {
    const res = await apiClient.get<ApiResponse<{ items: PropertyListing[] }>>('/properties/featured', {
      params: { limit },
    });
    return res.data.data?.items ?? [];
  },

  async fetchRecent(limit = 6): Promise<PropertyListing[]> {
    const res = await apiClient.get<ApiResponse<{ items: PropertyListing[] }>>('/properties/recent', {
      params: { limit },
    });
    return res.data.data?.items ?? [];
  },

  async fetchRelated(slug: string, limit = 3): Promise<PropertyListing[]> {
    const res = await apiClient.get<ApiResponse<{ items: PropertyListing[] }>>(
      `/properties/${encodeURIComponent(slug)}/related`,
      { params: { limit } },
    );
    return res.data.data?.items ?? [];
  },

  async fetchLocations(): Promise<LocationDiscoveryItem[]> {
    const res = await apiClient.get<ApiResponse<{ items: LocationDiscoveryItem[] }>>('/properties/locations');
    return res.data.data?.items ?? [];
  },

  async fetchMyProperties(): Promise<PropertyListing[]> {
    const res = await apiClient.get<ApiResponse<{ items: PropertyListing[] }>>('/properties/my');
    return res.data.data?.items ?? [];
  },

  async createProperty(values: PropertyListingFormValues, saveAsDraft: boolean): Promise<PropertyListing> {
    const res = await apiClient.post<ApiResponse<{ item: PropertyListing }>>(
      '/properties',
      mapFormToBackendPayload(values, saveAsDraft),
    );
    return res.data.data!.item;
  },

  async updateProperty(
    id: string,
    values: PropertyListingFormValues,
    saveAsDraft: boolean,
  ): Promise<PropertyListing> {
    const res = await apiClient.patch<ApiResponse<{ item: PropertyListing }>>(
      `/properties/${id}`,
      mapFormToBackendPayload(values, saveAsDraft),
    );
    return res.data.data!.item;
  },

  async toggleLatchAllowed(id: string, latchAllowed: boolean): Promise<PropertyListing> {
    const res = await apiClient.patch<ApiResponse<{ item: PropertyListing }>>(
      `/properties/${id}/status`,
      { latchAllowed },
    );
    return res.data.data!.item;
  },
};

export const projectLiveApi = {
  async fetchPublicProjects(): Promise<PlottingProject[]> {
    const res = await apiClient.get<ApiResponse<{ items: PlottingProject[] }>>('/projects');
    return res.data.data?.items ?? [];
  },

  async fetchMyProjects(): Promise<PlottingProject[]> {
    const res = await apiClient.get<ApiResponse<{ items: PlottingProject[] }>>('/projects/my');
    return res.data.data?.items ?? [];
  },

  async createProject(payload: {
    name: string;
    locality: string;
    city?: string;
    reraNumber?: string;
    description?: string;
  }): Promise<PlottingProject> {
    const res = await apiClient.post<ApiResponse<{ project: PlottingProject }>>('/projects', payload);
    return res.data.data!.project;
  },

  async addPlotUnit(
    projectId: string,
    payload: {
      plotNumber: string;
      block?: string;
      areaSqYd: number;
      dimensions?: string;
      priceInr: number;
      priceDisplay?: string;
    },
  ): Promise<{ unit: ProjectPlotUnit }> {
    const res = await apiClient.post<ApiResponse<{ unit: ProjectPlotUnit }>>(
      `/plot-inventory/project/${projectId}`,
      payload,
    );
    return res.data.data!;
  },

  async updatePlotUnitStatus(unitId: string, status: ProjectPlotUnitStatus): Promise<void> {
    await apiClient.patch(`/plot-inventory/${unitId}`, { status });
  },
};

export const leadLiveApi = {
  async submitEnquiry(payload: {
    propertyId?: string;
    projectId?: string;
    plotUnitNumber?: string;
    buyerName: string;
    buyerPhone: string;
    buyerEmail?: string;
    budgetDisplay?: string;
    message?: string;
    consentGranted?: boolean;
  }) {
    const res = await apiClient.post<ApiResponse<{ enquiryId: string }>>('/leads/enquiries', payload);
    return res.data.data!;
  },

  async fetchBuyerEnquiries() {
    const res = await apiClient.get<ApiResponse<{ items: unknown[] }>>('/leads/buyer/enquiries');
    return res.data.data?.items ?? [];
  },

  async fetchSellerLeads() {
    const res = await apiClient.get<ApiResponse<{ items: unknown[] }>>('/leads/seller');
    return res.data.data?.items ?? [];
  },

  async unlockLeadContact(leadId: string) {
    const res = await apiClient.post<
      ApiResponse<{ lead: unknown; remainingCredits: number }>
    >(`/leads/${leadId}/unlock-contact`);
    return res.data.data!;
  },

  async updateLeadPipeline(
    leadId: string,
    patch: { stage?: string; assignedToName?: string; note?: string },
  ) {
    const res = await apiClient.patch<ApiResponse<{ lead: unknown }>>(
      `/leads/${leadId}/pipeline`,
      patch,
    );
    return res.data.data!.lead;
  },

  async fetchSiteVisits() {
    const res = await apiClient.get<ApiResponse<{ items: unknown[] }>>('/leads/site-visits');
    return res.data.data?.items ?? [];
  },

  async requestSiteVisit(payload: {
    propertyId?: string;
    projectId?: string;
    plotNumber?: string;
    visitDate: string;
    slot: string;
    notes?: string;
  }) {
    const res = await apiClient.post<ApiResponse<{ siteVisit: unknown }>>(
      '/leads/site-visits',
      payload,
    );
    return res.data.data!.siteVisit;
  },

  async updateSiteVisitStatus(visitId: string, status: string) {
    const res = await apiClient.patch<ApiResponse<{ siteVisit: unknown }>>(
      `/leads/site-visits/${visitId}`,
      { status },
    );
    return res.data.data!.siteVisit;
  },
};

export const latchingLiveApi = {
  async fetchEligible() {
    const res = await apiClient.get<ApiResponse<{ items: PropertyListing[] }>>('/latching/eligible');
    return res.data.data?.items ?? [];
  },
  async requestLatch(propertyId: string, commissionNote?: string) {
    const res = await apiClient.post('/latching/requests', { propertyId, commissionNote });
    return res.data.data;
  },
  async fetchIncomingRequests() {
    const res = await apiClient.get<ApiResponse<{ items: unknown[] }>>('/latching/requests/incoming');
    return res.data.data?.items ?? [];
  },
  async respondRequest(requestId: string, action: 'Approved' | 'Rejected' | 'Revoked') {
    await apiClient.patch(`/latching/requests/${requestId}`, { action });
  },
  async fetchDealerCopies() {
    const res = await apiClient.get<ApiResponse<{ items: unknown[] }>>('/latching/copies');
    return res.data.data?.items ?? [];
  },
  async updateDealerCopy(
    copyId: string,
    patch: { customDealerTitle?: string; dealerAskingInr?: number },
  ) {
    await apiClient.patch(`/latching/copies/${copyId}`, patch);
  },
  async deleteDealerCopy(copyId: string) {
    await apiClient.delete(`/latching/copies/${copyId}`);
  },
};

export const notificationsLiveApi = {
  async fetchAll() {
    const res = await apiClient.get<ApiResponse<{ items: unknown[]; unreadCount: number }>>(
      '/notifications',
    );
    return res.data.data ?? { items: [], unreadCount: 0 };
  },
  async markAllRead() {
    await apiClient.patch('/notifications/read-all');
  },
};

export const adminLiveApi = {
  async fetchAnalytics() {
    const res = await apiClient.get<
      ApiResponse<{
        totalUsers: number;
        activeUsers: number;
        totalListings: number;
        pendingApprovals: number;
        totalProjects: number;
        totalLeads: number;
        activeSubscriptions: number;
        platformRevenueInr: number;
      }>
    >('/admin/analytics');
    return res.data.data!;
  },
  async fetchUsers() {
    const res = await apiClient.get<ApiResponse<{ items: AuthenticatedUser[] }>>('/admin/users');
    return res.data.data?.items ?? [];
  },
  async updateUserStatus(userId: string, status: 'Active' | 'Suspended') {
    await apiClient.patch(`/admin/users/${userId}/status`, { status });
  },
  async fetchPropertyQueue() {
    const res = await apiClient.get<ApiResponse<{ items: PropertyListing[] }>>(
      '/admin/properties/queue',
    );
    return res.data.data?.items ?? [];
  },
  async moderateProperty(propertyId: string, moderationStatus: ListingModerationStatus) {
    const res = await apiClient.patch<ApiResponse<{ item: PropertyListing }>>(
      `/admin/properties/${propertyId}/moderate`,
      { moderationStatus },
    );
    return res.data.data!.item;
  },
  async fetchProjects() {
    const res = await apiClient.get<ApiResponse<{ items: PlottingProject[] }>>('/admin/projects');
    return res.data.data?.items ?? [];
  },
  async fetchLocations() {
    const res = await apiClient.get<ApiResponse<{ items: Array<{ name: string }> }>>(
      '/admin/locations',
    );
    return res.data.data?.items ?? [];
  },
  async upsertLocation(name: string) {
    await apiClient.post('/admin/locations', { name, city: 'Jaipur' });
  },
  async fetchComplaints() {
    const res = await apiClient.get<ApiResponse<{ items: unknown[] }>>('/admin/complaints');
    return res.data.data?.items ?? [];
  },
  async resolveComplaint(id: string, status: 'Completed') {
    await apiClient.patch(`/admin/complaints/${id}`, { status });
  },
  async fetchAuditLogs() {
    const res = await apiClient.get<ApiResponse<{ items: unknown[] }>>('/admin/audit-logs');
    return res.data.data?.items ?? [];
  },
  async createPlan(payload: {
    code: string;
    name: string;
    targetRole: 'OWNER' | 'DEALER' | 'BUILDER';
    priceInr: number;
    durationDays: number;
    leadCredits: number;
  }) {
    const res = await apiClient.post('/admin/plans', payload);
    return res.data.data;
  },
};
