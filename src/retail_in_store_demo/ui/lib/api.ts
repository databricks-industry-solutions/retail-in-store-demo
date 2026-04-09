import { useQuery, useSuspenseQuery, useMutation } from "@tanstack/react-query";
import type { UseQueryOptions, UseSuspenseQueryOptions, UseMutationOptions } from "@tanstack/react-query";

export interface AdviceArticleOut {
  content: string;
  id: string;
  theme_id: string;
  title: string;
}

export interface BrandOut {
  id: string;
  logo_url: string | null;
  name: string;
}

export interface ComplexValue {
  display?: string | null;
  primary?: boolean | null;
  ref?: string | null;
  type?: string | null;
  value?: string | null;
}

export interface CustomerActivityOut {
  activity_type: string;
  created_at: string;
  id: string;
}

export interface CustomerIn {
  avatar_url?: string | null;
  city: string;
  first_name: string;
  last_name: string;
  loyalty_points?: number;
  loyalty_tier?: string;
  postcode: string;
}

export interface CustomerNotesUpdate {
  notes: string | null;
}

export interface CustomerOut {
  avatar_url: string | null;
  city: string;
  first_name: string;
  id: string;
  last_name: string;
  loyalty_points: number;
  loyalty_tier: string;
  notes: string | null;
  phone_number?: string | null;
  postcode: string;
  sentiment_score: number;
}

export interface CustomerSearchOut {
  avatar_url: string | null;
  city: string;
  first_name: string;
  id: string;
  last_name: string;
  loyalty_points: number;
  loyalty_tier: string;
  phone_number?: string | null;
  postcode: string;
}

export interface EmployeeOut {
  avatar_url: string | null;
  badges_count: number;
  first_name: string;
  id: string;
  points: number;
  rank_level: number;
}

export interface GenieFeedbackIn {
  conversation_id: string;
  message_id: string;
  rating: "POSITIVE" | "NEGATIVE" | "NONE";
}

export interface GenieQueryIn {
  conversation_id?: string | null;
  query: string;
}

export interface GenieQueryOut {
  columns?: string[] | null;
  conversation_id?: string | null;
  error?: string | null;
  follow_up_question?: string | null;
  message_id?: string | null;
  rows?: (string | null)[][] | null;
  sql_description?: string | null;
  sql_query?: string | null;
  status?: string;
  text_response?: string | null;
}

export interface HTTPValidationError {
  detail?: ValidationError[];
}

export interface HealthThemeOut {
  icon: string | null;
  id: string;
  name: string;
  order_priority: number;
  recommended_products: string[];
  summary: string;
  tips: string[];
  when_to_refer: string;
}

export interface LoyaltyStatOut {
  customers_served: number;
  date: string;
  new_members_count: number;
}

export interface Name {
  family_name?: string | null;
  given_name?: string | null;
}

export interface NotificationOut {
  icon: string;
  id: string;
  message: string;
}

export interface ProductOut {
  brand_name?: string | null;
  category: string;
  description: string | null;
  id: string;
  image_url: string | null;
  name: string;
  price: string;
}

export interface ProductRecommendationOut {
  brand_name?: string | null;
  id: string;
  priority: number;
  product_id: string;
  product_image_url: string | null;
  product_name: string;
  product_price: string;
  reason: string;
}

export interface PromotionalFolderOut {
  end_date: string;
  id: string;
  image_url: string | null;
  is_active: boolean;
  name: string;
  start_date: string;
}

export interface PurchaseOut {
  brand_name?: string | null;
  id: string;
  is_favorite: boolean;
  price_paid: string;
  product_id: string;
  product_image_url: string | null;
  product_name: string;
  purchased_at: string;
  quantity: number;
}

export interface ThemeConfigIn {
  color_accent: string;
  color_background: string;
  color_dark: string;
  color_info: string;
  color_primary: string;
  logo_url: string;
  name: string;
}

export interface ThemeConfigOut {
  color_accent: string;
  color_background: string;
  color_dark: string;
  color_info: string;
  color_primary: string;
  logo_url: string;
  name: string;
}

export interface ThemePresetOut {
  color_accent: string;
  color_background: string;
  color_dark: string;
  color_info: string;
  color_primary: string;
  id: string;
  logo_url: string;
  name: string;
}

export interface TrainingProgressOut {
  id: string;
  module_description: string;
  module_id: string;
  module_name: string;
  points_reward: number;
  progress_percent: number;
}

export interface User {
  active?: boolean | null;
  display_name?: string | null;
  emails?: ComplexValue[] | null;
  entitlements?: ComplexValue[] | null;
  external_id?: string | null;
  groups?: ComplexValue[] | null;
  id?: string | null;
  name?: Name | null;
  roles?: ComplexValue[] | null;
  schemas?: UserSchema[] | null;
  user_name?: string | null;
}

export const UserSchema = {
  "urn:ietf:params:scim:schemas:core:2.0:User": "urn:ietf:params:scim:schemas:core:2.0:User",
  "urn:ietf:params:scim:schemas:extension:workspace:2.0:User": "urn:ietf:params:scim:schemas:extension:workspace:2.0:User",
} as const;

export type UserSchema = (typeof UserSchema)[keyof typeof UserSchema];

export interface ValidationError {
  ctx?: Record<string, unknown>;
  input?: unknown;
  loc: (string | number)[];
  msg: string;
  type: string;
}

export interface VersionOut {
  version: string;
}

export interface WishlistOut {
  brand_name?: string | null;
  created_at: string;
  id: string;
  product_id: string;
  product_image_url: string | null;
  product_name: string;
  product_price: string;
}

export interface CurrentUserParams {
  "X-Forwarded-Access-Token"?: string | null;
}

export interface SearchCustomersParams {
  name?: string | null;
  postcode?: string | null;
}

export interface GetCustomerParams {
  customer_id: string;
}

export interface GetCustomerActivitiesParams {
  customer_id: string;
}

export interface GetCustomerBrandsParams {
  customer_id: string;
}

export interface UpdateCustomerNotesParams {
  customer_id: string;
}

export interface GetCustomerPurchasesParams {
  customer_id: string;
}

export interface GetCustomerRecommendationsParams {
  customer_id: string;
}

export interface GetCustomerWishlistParams {
  customer_id: string;
}

export interface GetEmployeeLoyaltyStatsParams {
  employee_id: string;
  days?: number;
}

export interface GetEmployeeTrainingProgressParams {
  employee_id: string;
}

export interface SearchProductsParams {
  q?: string | null;
}

export interface GetProductParams {
  product_id: string;
}

export interface DeleteThemePresetParams {
  preset_id: string;
}

export interface GetThemeArticlesParams {
  theme_id: string;
}

export class ApiError extends Error {
  status: number;
  statusText: string;
  body: unknown;

  constructor(status: number, statusText: string, body: unknown) {
    super(`HTTP ${status}: ${statusText}`);
    this.name = "ApiError";
    this.status = status;
    this.statusText = statusText;
    this.body = body;
  }
}

export const currentUser = async (params?: CurrentUserParams, options?: RequestInit): Promise<{ data: User }> => {
  const res = await fetch("/api/current-user", { ...options, method: "GET", headers: { ...(params?.["X-Forwarded-Access-Token"] != null && { "X-Forwarded-Access-Token": params["X-Forwarded-Access-Token"] }), ...options?.headers } });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export const currentUserKey = (params?: CurrentUserParams) => {
  return ["/api/current-user", params] as const;
};

export function useCurrentUser<TData = { data: User }>(options?: { params?: CurrentUserParams; query?: Omit<UseQueryOptions<{ data: User }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useQuery({ queryKey: currentUserKey(options?.params), queryFn: () => currentUser(options?.params), ...options?.query });
}

export function useCurrentUserSuspense<TData = { data: User }>(options?: { params?: CurrentUserParams; query?: Omit<UseSuspenseQueryOptions<{ data: User }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useSuspenseQuery({ queryKey: currentUserKey(options?.params), queryFn: () => currentUser(options?.params), ...options?.query });
}

export const createCustomer = async (data: CustomerIn, options?: RequestInit): Promise<{ data: CustomerSearchOut }> => {
  const res = await fetch("/api/customers", { ...options, method: "POST", headers: { "Content-Type": "application/json", ...options?.headers }, body: JSON.stringify(data) });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export function useCreateCustomer(options?: { mutation?: UseMutationOptions<{ data: CustomerSearchOut }, ApiError, CustomerIn> }) {
  return useMutation({ mutationFn: (data) => createCustomer(data), ...options?.mutation });
}

export const searchCustomers = async (params?: SearchCustomersParams, options?: RequestInit): Promise<{ data: CustomerSearchOut[] }> => {
  const searchParams = new URLSearchParams();
  if (params?.name != null) searchParams.set("name", String(params?.name));
  if (params?.postcode != null) searchParams.set("postcode", String(params?.postcode));
  const queryString = searchParams.toString();
  const url = queryString ? `/api/customers/search?${queryString}` : `/api/customers/search`;
  const res = await fetch(url, { ...options, method: "GET" });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export const searchCustomersKey = (params?: SearchCustomersParams) => {
  return ["/api/customers/search", params] as const;
};

export function useSearchCustomers<TData = { data: CustomerSearchOut[] }>(options?: { params?: SearchCustomersParams; query?: Omit<UseQueryOptions<{ data: CustomerSearchOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useQuery({ queryKey: searchCustomersKey(options?.params), queryFn: () => searchCustomers(options?.params), ...options?.query });
}

export function useSearchCustomersSuspense<TData = { data: CustomerSearchOut[] }>(options?: { params?: SearchCustomersParams; query?: Omit<UseSuspenseQueryOptions<{ data: CustomerSearchOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useSuspenseQuery({ queryKey: searchCustomersKey(options?.params), queryFn: () => searchCustomers(options?.params), ...options?.query });
}

export const getCustomer = async (params: GetCustomerParams, options?: RequestInit): Promise<{ data: CustomerOut }> => {
  const res = await fetch(`/api/customers/${params.customer_id}`, { ...options, method: "GET" });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export const getCustomerKey = (params?: GetCustomerParams) => {
  return ["/api/customers/{customer_id}", params] as const;
};

export function useGetCustomer<TData = { data: CustomerOut }>(options: { params: GetCustomerParams; query?: Omit<UseQueryOptions<{ data: CustomerOut }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useQuery({ queryKey: getCustomerKey(options.params), queryFn: () => getCustomer(options.params), ...options?.query });
}

export function useGetCustomerSuspense<TData = { data: CustomerOut }>(options: { params: GetCustomerParams; query?: Omit<UseSuspenseQueryOptions<{ data: CustomerOut }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useSuspenseQuery({ queryKey: getCustomerKey(options.params), queryFn: () => getCustomer(options.params), ...options?.query });
}

export const getCustomerActivities = async (params: GetCustomerActivitiesParams, options?: RequestInit): Promise<{ data: CustomerActivityOut[] }> => {
  const res = await fetch(`/api/customers/${params.customer_id}/activities`, { ...options, method: "GET" });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export const getCustomerActivitiesKey = (params?: GetCustomerActivitiesParams) => {
  return ["/api/customers/{customer_id}/activities", params] as const;
};

export function useGetCustomerActivities<TData = { data: CustomerActivityOut[] }>(options: { params: GetCustomerActivitiesParams; query?: Omit<UseQueryOptions<{ data: CustomerActivityOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useQuery({ queryKey: getCustomerActivitiesKey(options.params), queryFn: () => getCustomerActivities(options.params), ...options?.query });
}

export function useGetCustomerActivitiesSuspense<TData = { data: CustomerActivityOut[] }>(options: { params: GetCustomerActivitiesParams; query?: Omit<UseSuspenseQueryOptions<{ data: CustomerActivityOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useSuspenseQuery({ queryKey: getCustomerActivitiesKey(options.params), queryFn: () => getCustomerActivities(options.params), ...options?.query });
}

export const getCustomerBrands = async (params: GetCustomerBrandsParams, options?: RequestInit): Promise<{ data: BrandOut[] }> => {
  const res = await fetch(`/api/customers/${params.customer_id}/brands`, { ...options, method: "GET" });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export const getCustomerBrandsKey = (params?: GetCustomerBrandsParams) => {
  return ["/api/customers/{customer_id}/brands", params] as const;
};

export function useGetCustomerBrands<TData = { data: BrandOut[] }>(options: { params: GetCustomerBrandsParams; query?: Omit<UseQueryOptions<{ data: BrandOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useQuery({ queryKey: getCustomerBrandsKey(options.params), queryFn: () => getCustomerBrands(options.params), ...options?.query });
}

export function useGetCustomerBrandsSuspense<TData = { data: BrandOut[] }>(options: { params: GetCustomerBrandsParams; query?: Omit<UseSuspenseQueryOptions<{ data: BrandOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useSuspenseQuery({ queryKey: getCustomerBrandsKey(options.params), queryFn: () => getCustomerBrands(options.params), ...options?.query });
}

export const updateCustomerNotes = async (params: UpdateCustomerNotesParams, data: CustomerNotesUpdate, options?: RequestInit): Promise<{ data: CustomerOut }> => {
  const res = await fetch(`/api/customers/${params.customer_id}/notes`, { ...options, method: "PATCH", headers: { "Content-Type": "application/json", ...options?.headers }, body: JSON.stringify(data) });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export function useUpdateCustomerNotes(options?: { mutation?: UseMutationOptions<{ data: CustomerOut }, ApiError, { params: UpdateCustomerNotesParams; data: CustomerNotesUpdate }> }) {
  return useMutation({ mutationFn: (vars) => updateCustomerNotes(vars.params, vars.data), ...options?.mutation });
}

export const getCustomerPurchases = async (params: GetCustomerPurchasesParams, options?: RequestInit): Promise<{ data: PurchaseOut[] }> => {
  const res = await fetch(`/api/customers/${params.customer_id}/purchases`, { ...options, method: "GET" });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export const getCustomerPurchasesKey = (params?: GetCustomerPurchasesParams) => {
  return ["/api/customers/{customer_id}/purchases", params] as const;
};

export function useGetCustomerPurchases<TData = { data: PurchaseOut[] }>(options: { params: GetCustomerPurchasesParams; query?: Omit<UseQueryOptions<{ data: PurchaseOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useQuery({ queryKey: getCustomerPurchasesKey(options.params), queryFn: () => getCustomerPurchases(options.params), ...options?.query });
}

export function useGetCustomerPurchasesSuspense<TData = { data: PurchaseOut[] }>(options: { params: GetCustomerPurchasesParams; query?: Omit<UseSuspenseQueryOptions<{ data: PurchaseOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useSuspenseQuery({ queryKey: getCustomerPurchasesKey(options.params), queryFn: () => getCustomerPurchases(options.params), ...options?.query });
}

export const getCustomerRecommendations = async (params: GetCustomerRecommendationsParams, options?: RequestInit): Promise<{ data: ProductRecommendationOut[] }> => {
  const res = await fetch(`/api/customers/${params.customer_id}/recommendations`, { ...options, method: "GET" });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export const getCustomerRecommendationsKey = (params?: GetCustomerRecommendationsParams) => {
  return ["/api/customers/{customer_id}/recommendations", params] as const;
};

export function useGetCustomerRecommendations<TData = { data: ProductRecommendationOut[] }>(options: { params: GetCustomerRecommendationsParams; query?: Omit<UseQueryOptions<{ data: ProductRecommendationOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useQuery({ queryKey: getCustomerRecommendationsKey(options.params), queryFn: () => getCustomerRecommendations(options.params), ...options?.query });
}

export function useGetCustomerRecommendationsSuspense<TData = { data: ProductRecommendationOut[] }>(options: { params: GetCustomerRecommendationsParams; query?: Omit<UseSuspenseQueryOptions<{ data: ProductRecommendationOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useSuspenseQuery({ queryKey: getCustomerRecommendationsKey(options.params), queryFn: () => getCustomerRecommendations(options.params), ...options?.query });
}

export const getCustomerWishlist = async (params: GetCustomerWishlistParams, options?: RequestInit): Promise<{ data: WishlistOut[] }> => {
  const res = await fetch(`/api/customers/${params.customer_id}/wishlist`, { ...options, method: "GET" });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export const getCustomerWishlistKey = (params?: GetCustomerWishlistParams) => {
  return ["/api/customers/{customer_id}/wishlist", params] as const;
};

export function useGetCustomerWishlist<TData = { data: WishlistOut[] }>(options: { params: GetCustomerWishlistParams; query?: Omit<UseQueryOptions<{ data: WishlistOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useQuery({ queryKey: getCustomerWishlistKey(options.params), queryFn: () => getCustomerWishlist(options.params), ...options?.query });
}

export function useGetCustomerWishlistSuspense<TData = { data: WishlistOut[] }>(options: { params: GetCustomerWishlistParams; query?: Omit<UseSuspenseQueryOptions<{ data: WishlistOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useSuspenseQuery({ queryKey: getCustomerWishlistKey(options.params), queryFn: () => getCustomerWishlist(options.params), ...options?.query });
}

export const getCurrentEmployee = async (options?: RequestInit): Promise<{ data: EmployeeOut }> => {
  const res = await fetch("/api/employees/current", { ...options, method: "GET" });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export const getCurrentEmployeeKey = () => {
  return ["/api/employees/current"] as const;
};

export function useGetCurrentEmployee<TData = { data: EmployeeOut }>(options?: { query?: Omit<UseQueryOptions<{ data: EmployeeOut }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useQuery({ queryKey: getCurrentEmployeeKey(), queryFn: () => getCurrentEmployee(), ...options?.query });
}

export function useGetCurrentEmployeeSuspense<TData = { data: EmployeeOut }>(options?: { query?: Omit<UseSuspenseQueryOptions<{ data: EmployeeOut }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useSuspenseQuery({ queryKey: getCurrentEmployeeKey(), queryFn: () => getCurrentEmployee(), ...options?.query });
}

export const getEmployeeLoyaltyStats = async (params: GetEmployeeLoyaltyStatsParams, options?: RequestInit): Promise<{ data: LoyaltyStatOut[] }> => {
  const searchParams = new URLSearchParams();
  if (params?.days != null) searchParams.set("days", String(params?.days));
  const queryString = searchParams.toString();
  const url = queryString ? `/api/employees/${params.employee_id}/loyalty-stats?${queryString}` : `/api/employees/${params.employee_id}/loyalty-stats`;
  const res = await fetch(url, { ...options, method: "GET" });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export const getEmployeeLoyaltyStatsKey = (params?: GetEmployeeLoyaltyStatsParams) => {
  return ["/api/employees/{employee_id}/loyalty-stats", params] as const;
};

export function useGetEmployeeLoyaltyStats<TData = { data: LoyaltyStatOut[] }>(options: { params: GetEmployeeLoyaltyStatsParams; query?: Omit<UseQueryOptions<{ data: LoyaltyStatOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useQuery({ queryKey: getEmployeeLoyaltyStatsKey(options.params), queryFn: () => getEmployeeLoyaltyStats(options.params), ...options?.query });
}

export function useGetEmployeeLoyaltyStatsSuspense<TData = { data: LoyaltyStatOut[] }>(options: { params: GetEmployeeLoyaltyStatsParams; query?: Omit<UseSuspenseQueryOptions<{ data: LoyaltyStatOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useSuspenseQuery({ queryKey: getEmployeeLoyaltyStatsKey(options.params), queryFn: () => getEmployeeLoyaltyStats(options.params), ...options?.query });
}

export const getEmployeeTrainingProgress = async (params: GetEmployeeTrainingProgressParams, options?: RequestInit): Promise<{ data: TrainingProgressOut[] }> => {
  const res = await fetch(`/api/employees/${params.employee_id}/training-progress`, { ...options, method: "GET" });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export const getEmployeeTrainingProgressKey = (params?: GetEmployeeTrainingProgressParams) => {
  return ["/api/employees/{employee_id}/training-progress", params] as const;
};

export function useGetEmployeeTrainingProgress<TData = { data: TrainingProgressOut[] }>(options: { params: GetEmployeeTrainingProgressParams; query?: Omit<UseQueryOptions<{ data: TrainingProgressOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useQuery({ queryKey: getEmployeeTrainingProgressKey(options.params), queryFn: () => getEmployeeTrainingProgress(options.params), ...options?.query });
}

export function useGetEmployeeTrainingProgressSuspense<TData = { data: TrainingProgressOut[] }>(options: { params: GetEmployeeTrainingProgressParams; query?: Omit<UseSuspenseQueryOptions<{ data: TrainingProgressOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useSuspenseQuery({ queryKey: getEmployeeTrainingProgressKey(options.params), queryFn: () => getEmployeeTrainingProgress(options.params), ...options?.query });
}

export const getCurrentFolder = async (options?: RequestInit): Promise<{ data: PromotionalFolderOut | null }> => {
  const res = await fetch("/api/folders/current", { ...options, method: "GET" });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export const getCurrentFolderKey = () => {
  return ["/api/folders/current"] as const;
};

export function useGetCurrentFolder<TData = { data: PromotionalFolderOut | null }>(options?: { query?: Omit<UseQueryOptions<{ data: PromotionalFolderOut | null }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useQuery({ queryKey: getCurrentFolderKey(), queryFn: () => getCurrentFolder(), ...options?.query });
}

export function useGetCurrentFolderSuspense<TData = { data: PromotionalFolderOut | null }>(options?: { query?: Omit<UseSuspenseQueryOptions<{ data: PromotionalFolderOut | null }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useSuspenseQuery({ queryKey: getCurrentFolderKey(), queryFn: () => getCurrentFolder(), ...options?.query });
}

export const sendGenieFeedback = async (data: GenieFeedbackIn, options?: RequestInit): Promise<void> => {
  const res = await fetch("/api/genie/feedback", { ...options, method: "POST", headers: { "Content-Type": "application/json", ...options?.headers }, body: JSON.stringify(data) });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return;
};

export function useSendGenieFeedback(options?: { mutation?: UseMutationOptions<void, ApiError, GenieFeedbackIn> }) {
  return useMutation({ mutationFn: (data) => sendGenieFeedback(data), ...options?.mutation });
}

export const queryGenie = async (data: GenieQueryIn, options?: RequestInit): Promise<{ data: GenieQueryOut }> => {
  const res = await fetch("/api/genie/query", { ...options, method: "POST", headers: { "Content-Type": "application/json", ...options?.headers }, body: JSON.stringify(data) });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export function useQueryGenie(options?: { mutation?: UseMutationOptions<{ data: GenieQueryOut }, ApiError, GenieQueryIn> }) {
  return useMutation({ mutationFn: (data) => queryGenie(data), ...options?.mutation });
}

export const getNotifications = async (options?: RequestInit): Promise<{ data: NotificationOut[] }> => {
  const res = await fetch("/api/notifications", { ...options, method: "GET" });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export const getNotificationsKey = () => {
  return ["/api/notifications"] as const;
};

export function useGetNotifications<TData = { data: NotificationOut[] }>(options?: { query?: Omit<UseQueryOptions<{ data: NotificationOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useQuery({ queryKey: getNotificationsKey(), queryFn: () => getNotifications(), ...options?.query });
}

export function useGetNotificationsSuspense<TData = { data: NotificationOut[] }>(options?: { query?: Omit<UseSuspenseQueryOptions<{ data: NotificationOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useSuspenseQuery({ queryKey: getNotificationsKey(), queryFn: () => getNotifications(), ...options?.query });
}

export const getRecentProducts = async (options?: RequestInit): Promise<{ data: ProductOut[] }> => {
  const res = await fetch("/api/products/recent", { ...options, method: "GET" });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export const getRecentProductsKey = () => {
  return ["/api/products/recent"] as const;
};

export function useGetRecentProducts<TData = { data: ProductOut[] }>(options?: { query?: Omit<UseQueryOptions<{ data: ProductOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useQuery({ queryKey: getRecentProductsKey(), queryFn: () => getRecentProducts(), ...options?.query });
}

export function useGetRecentProductsSuspense<TData = { data: ProductOut[] }>(options?: { query?: Omit<UseSuspenseQueryOptions<{ data: ProductOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useSuspenseQuery({ queryKey: getRecentProductsKey(), queryFn: () => getRecentProducts(), ...options?.query });
}

export const searchProducts = async (params?: SearchProductsParams, options?: RequestInit): Promise<{ data: ProductOut[] }> => {
  const searchParams = new URLSearchParams();
  if (params?.q != null) searchParams.set("q", String(params?.q));
  const queryString = searchParams.toString();
  const url = queryString ? `/api/products/search?${queryString}` : `/api/products/search`;
  const res = await fetch(url, { ...options, method: "GET" });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export const searchProductsKey = (params?: SearchProductsParams) => {
  return ["/api/products/search", params] as const;
};

export function useSearchProducts<TData = { data: ProductOut[] }>(options?: { params?: SearchProductsParams; query?: Omit<UseQueryOptions<{ data: ProductOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useQuery({ queryKey: searchProductsKey(options?.params), queryFn: () => searchProducts(options?.params), ...options?.query });
}

export function useSearchProductsSuspense<TData = { data: ProductOut[] }>(options?: { params?: SearchProductsParams; query?: Omit<UseSuspenseQueryOptions<{ data: ProductOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useSuspenseQuery({ queryKey: searchProductsKey(options?.params), queryFn: () => searchProducts(options?.params), ...options?.query });
}

export const getProduct = async (params: GetProductParams, options?: RequestInit): Promise<{ data: ProductOut }> => {
  const res = await fetch(`/api/products/${params.product_id}`, { ...options, method: "GET" });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export const getProductKey = (params?: GetProductParams) => {
  return ["/api/products/{product_id}", params] as const;
};

export function useGetProduct<TData = { data: ProductOut }>(options: { params: GetProductParams; query?: Omit<UseQueryOptions<{ data: ProductOut }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useQuery({ queryKey: getProductKey(options.params), queryFn: () => getProduct(options.params), ...options?.query });
}

export function useGetProductSuspense<TData = { data: ProductOut }>(options: { params: GetProductParams; query?: Omit<UseSuspenseQueryOptions<{ data: ProductOut }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useSuspenseQuery({ queryKey: getProductKey(options.params), queryFn: () => getProduct(options.params), ...options?.query });
}

export const getTheme = async (options?: RequestInit): Promise<{ data: ThemeConfigOut | null }> => {
  const res = await fetch("/api/theme", { ...options, method: "GET" });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export const getThemeKey = () => {
  return ["/api/theme"] as const;
};

export function useGetTheme<TData = { data: ThemeConfigOut | null }>(options?: { query?: Omit<UseQueryOptions<{ data: ThemeConfigOut | null }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useQuery({ queryKey: getThemeKey(), queryFn: () => getTheme(), ...options?.query });
}

export function useGetThemeSuspense<TData = { data: ThemeConfigOut | null }>(options?: { query?: Omit<UseSuspenseQueryOptions<{ data: ThemeConfigOut | null }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useSuspenseQuery({ queryKey: getThemeKey(), queryFn: () => getTheme(), ...options?.query });
}

export const updateTheme = async (data: ThemeConfigIn, options?: RequestInit): Promise<{ data: ThemeConfigOut }> => {
  const res = await fetch("/api/theme", { ...options, method: "PUT", headers: { "Content-Type": "application/json", ...options?.headers }, body: JSON.stringify(data) });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export function useUpdateTheme(options?: { mutation?: UseMutationOptions<{ data: ThemeConfigOut }, ApiError, ThemeConfigIn> }) {
  return useMutation({ mutationFn: (data) => updateTheme(data), ...options?.mutation });
}

export const getThemePresets = async (options?: RequestInit): Promise<{ data: ThemePresetOut[] }> => {
  const res = await fetch("/api/theme/presets", { ...options, method: "GET" });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export const getThemePresetsKey = () => {
  return ["/api/theme/presets"] as const;
};

export function useGetThemePresets<TData = { data: ThemePresetOut[] }>(options?: { query?: Omit<UseQueryOptions<{ data: ThemePresetOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useQuery({ queryKey: getThemePresetsKey(), queryFn: () => getThemePresets(), ...options?.query });
}

export function useGetThemePresetsSuspense<TData = { data: ThemePresetOut[] }>(options?: { query?: Omit<UseSuspenseQueryOptions<{ data: ThemePresetOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useSuspenseQuery({ queryKey: getThemePresetsKey(), queryFn: () => getThemePresets(), ...options?.query });
}

export const createThemePreset = async (data: ThemeConfigIn, options?: RequestInit): Promise<{ data: ThemePresetOut }> => {
  const res = await fetch("/api/theme/presets", { ...options, method: "POST", headers: { "Content-Type": "application/json", ...options?.headers }, body: JSON.stringify(data) });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export function useCreateThemePreset(options?: { mutation?: UseMutationOptions<{ data: ThemePresetOut }, ApiError, ThemeConfigIn> }) {
  return useMutation({ mutationFn: (data) => createThemePreset(data), ...options?.mutation });
}

export const deleteThemePreset = async (params: DeleteThemePresetParams, options?: RequestInit): Promise<void> => {
  const res = await fetch(`/api/theme/presets/${params.preset_id}`, { ...options, method: "DELETE" });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return;
};

export function useDeleteThemePreset(options?: { mutation?: UseMutationOptions<void, ApiError, { params: DeleteThemePresetParams }> }) {
  return useMutation({ mutationFn: (vars) => deleteThemePreset(vars.params), ...options?.mutation });
}

export const getHealthThemes = async (options?: RequestInit): Promise<{ data: HealthThemeOut[] }> => {
  const res = await fetch("/api/themes", { ...options, method: "GET" });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export const getHealthThemesKey = () => {
  return ["/api/themes"] as const;
};

export function useGetHealthThemes<TData = { data: HealthThemeOut[] }>(options?: { query?: Omit<UseQueryOptions<{ data: HealthThemeOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useQuery({ queryKey: getHealthThemesKey(), queryFn: () => getHealthThemes(), ...options?.query });
}

export function useGetHealthThemesSuspense<TData = { data: HealthThemeOut[] }>(options?: { query?: Omit<UseSuspenseQueryOptions<{ data: HealthThemeOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useSuspenseQuery({ queryKey: getHealthThemesKey(), queryFn: () => getHealthThemes(), ...options?.query });
}

export const getThemeArticles = async (params: GetThemeArticlesParams, options?: RequestInit): Promise<{ data: AdviceArticleOut[] }> => {
  const res = await fetch(`/api/themes/${params.theme_id}/articles`, { ...options, method: "GET" });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export const getThemeArticlesKey = (params?: GetThemeArticlesParams) => {
  return ["/api/themes/{theme_id}/articles", params] as const;
};

export function useGetThemeArticles<TData = { data: AdviceArticleOut[] }>(options: { params: GetThemeArticlesParams; query?: Omit<UseQueryOptions<{ data: AdviceArticleOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useQuery({ queryKey: getThemeArticlesKey(options.params), queryFn: () => getThemeArticles(options.params), ...options?.query });
}

export function useGetThemeArticlesSuspense<TData = { data: AdviceArticleOut[] }>(options: { params: GetThemeArticlesParams; query?: Omit<UseSuspenseQueryOptions<{ data: AdviceArticleOut[] }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useSuspenseQuery({ queryKey: getThemeArticlesKey(options.params), queryFn: () => getThemeArticles(options.params), ...options?.query });
}

export const version = async (options?: RequestInit): Promise<{ data: VersionOut }> => {
  const res = await fetch("/api/version", { ...options, method: "GET" });
  if (!res.ok) {
    const body = await res.text();
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { parsed = body; }
    throw new ApiError(res.status, res.statusText, parsed);
  }
  return { data: await res.json() };
};

export const versionKey = () => {
  return ["/api/version"] as const;
};

export function useVersion<TData = { data: VersionOut }>(options?: { query?: Omit<UseQueryOptions<{ data: VersionOut }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useQuery({ queryKey: versionKey(), queryFn: () => version(), ...options?.query });
}

export function useVersionSuspense<TData = { data: VersionOut }>(options?: { query?: Omit<UseSuspenseQueryOptions<{ data: VersionOut }, ApiError, TData>, "queryKey" | "queryFn"> }) {
  return useSuspenseQuery({ queryKey: versionKey(), queryFn: () => version(), ...options?.query });
}

