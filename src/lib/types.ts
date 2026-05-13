export type UUID = string;

// ---- Auth ----

export interface AuthSession {
  token: string;
  refreshToken?: string | null;
  expiresAt?: string | null;
  user: {
    id: UUID;
    email: string;
    displayName: string;
    organizationId: UUID;
    organizationName: string;
    roles: string[];
  };
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
}

// ---- Organizations ----

export type OrgStatus = "active" | "inactive" | "trial" | "suspended";
export type SubscriptionTier = "free" | "starter" | "professional" | "enterprise";

export interface Organization {
  id: UUID;
  name: string;
  shortName?: string | null;
  logoUrl?: string | null;
  website?: string | null;
  businessEmail?: string | null;
  phoneNumber?: string | null;
  subscriptionTier?: SubscriptionTier | null;
  industry?: string | null;
  status: OrgStatus;
  address1?: string | null;
  address2?: string | null;
  city?: string | null;
  state?: string | null;
  zipCode?: string | null;
  updatedAt: string;
  sourceLeadRequestId?: number | null;
}

// ---- Leads ----

export type LeadStatus =
  | "new"
  | "contacted"
  | "qualified"
  | "converted"
  | "rejected"
  | "archived";

export interface LeadRequest {
  id: number;
  date: string;
  name: string;
  email: string;
  contactInfo: string;
  status: LeadStatus;
  organizationId?: number | null;
  convertedOrgName?: string | null;
  isPublic: boolean;
  programInterest?: string | null;
}

export interface LeadComment {
  id: number;
  leadRequestId: number;
  author: string;
  body: string;
  createdAt: string;
}

export interface LeadAuditEntry {
  id: number;
  leadRequestId: number;
  action: string;
  actor: string;
  timestamp: string;
  fromValue?: string | null;
  toValue?: string | null;
}

// ---- Licenses ----

export interface License {
  id: number;
  organizationId: number;
  purpose: string;
  allowedActiveAgencies: number;
  allowedActiveUsers: number;
  created: string;
  dueDate: string;
  lockdownOffset: number;
  key: string;
  isActive: boolean;
}

// ---- Features ----

export interface FeatureFlag {
  id: number;
  name: string;
  key: string;
  description?: string | null;
  defaultEnabled?: boolean;
}

export interface OrgFeatureFlag {
  organizationId: number;
  featureId: number;
  featureKey: string;
  enabled: boolean;
}

// ---- HIPAA / Compliance ----

export interface EncryptionStatus {
  atRestAlgorithm: string;
  atRestEnabled: boolean;
  inTransitProtocol: string;
  inTransitEnabled: boolean;
  lastKeyRotation?: string | null;
  nextKeyRotation?: string | null;
}

export interface BaaRecord {
  id: number;
  vendorName: string;
  signedAt: string;
  expiresAt?: string | null;
  status: string;
  documentUrl?: string | null;
}

export interface HipaaStatus {
  complianceScore: number;
  activeRetentionPolicies: number;
  pendingReviews: number;
  recentIncidents: number;
  encryption: EncryptionStatus;
  baas: BaaRecord[];
}

export type AuditAction =
  | "create"
  | "read"
  | "update"
  | "delete"
  | "login"
  | "logout"
  | "export"
  | "other";

export interface AuditLogEntry {
  id: number;
  timestamp: string;
  userId: string;
  userEmail: string;
  action: AuditAction;
  entityType: string;
  entityId: string;
  ipAddress: string;
  payload?: Record<string, unknown> | null;
}

export type RetentionUnit = "days" | "months" | "years";

export interface RetentionPolicy {
  id: number;
  entityType: string;
  retentionPeriod: number;
  retentionUnit: RetentionUnit;
  autoPurgeEnabled: boolean;
  lastPurgeDate?: string | null;
  recordsPurged: number;
}

// ---- Telehealth ----

export type TelehealthStatus =
  | "scheduled"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "no_show";
export type TelehealthSessionType = "consultation" | "follow_up" | "screening" | "therapy";

export interface TelehealthRoom {
  id: number;
  participantId: number;
  participantName: string;
  providerId: number;
  providerName: string;
  scheduledAt: string;
  durationMinutes: number;
  status: TelehealthStatus;
  roomUrl?: string | null;
  sessionType: TelehealthSessionType;
  consentTracked: boolean;
  notes?: string | null;
  createdAt: string;
}

// ---- Webhooks ----

export type WebhookStatus = "active" | "paused" | "failed";

export interface WebhookSubscription {
  id: number;
  url: string;
  events: string[];
  secret?: string | null;
  status: WebhookStatus;
  createdAt: string;
  lastDeliveryAt?: string | null;
  description?: string | null;
}

export interface WebhookDelivery {
  id: number;
  webhookId: number;
  event: string;
  status: "delivered" | "failed" | "pending" | "retrying";
  responseCode?: number | null;
  attempts: number;
  payload: Record<string, unknown>;
  responseBody?: string | null;
  deliveredAt?: string | null;
  createdAt: string;
}

// ---- API Keys ----

export type ApiKeyStatus = "active" | "revoked" | "expired";

export interface ApiKey {
  id: number;
  name: string;
  prefix: string;
  scopes: string[];
  createdAt: string;
  lastUsedAt?: string | null;
  status: ApiKeyStatus;
  createdBy: string;
}

export interface ApiKeyCreated {
  key: ApiKey;
  secret: string;
}

// ---- Operations ----

export interface CacheStats {
  size: number;
  hitRate: number;
  missRate: number;
  evictions: number;
  uptimeSeconds: number;
  keysByPrefix: { prefix: string; count: number }[];
}

export interface RateLimitOverride {
  organizationId: number;
  organizationName: string;
  endpoint: string;
  requestsPerMinute: number;
  burst: number;
  updatedAt: string;
}

export interface AgencyCounter {
  id: number;
  agencyId: number;
  agencyName: string;
  name: string;
  description?: string | null;
  value: number;
  unit?: string | null;
  updatedAt: string;
}

export interface UserExpiration {
  userId: string;
  userEmail: string;
  organizationId: number;
  organizationName: string;
  expiresAt: string;
  daysUntilExpiration: number;
  status: "active" | "expiring_soon" | "expired";
}

// ---- Tools ----

export interface OrgHierarchyNode {
  id: number;
  name: string;
  parentId?: number | null;
  status: string;
  userCount: number;
  agencyCount: number;
  location?: string | null;
  children: OrgHierarchyNode[];
}

export interface FhirPatient {
  id: string;
  resourceType: "Patient";
  active: boolean;
  name: { use?: string; family?: string; given?: string[] }[];
  gender?: string;
  birthDate?: string;
  telecom?: { system?: string; value?: string; use?: string }[];
  address?: {
    line?: string[];
    city?: string;
    state?: string;
    postalCode?: string;
  }[];
  raw?: Record<string, unknown>;
}

// ---- Agencies (org-scoped example) ----

export type AgencyStatus = "active" | "inactive" | "pending";

export interface Agency {
  id: UUID;
  organizationId: UUID;
  name: string;
  shortName?: string | null;
  status: AgencyStatus;
  primaryLocation?: string | null;
  staffCount: number;
  createdAt: string;
  updatedAt: string;
}
