import { IS_DEV_BUILD, isSupabaseConfigured } from '../lib/supabase';
import * as localStore from './localStore';
import * as supabaseStore from './supabaseStore';

export type DataMode = 'supabase' | 'demo' | 'unconfigured';

export function getDataMode(): DataMode {
  if (isSupabaseConfigured()) return 'supabase';
  return IS_DEV_BUILD ? 'demo' : 'unconfigured';
}

const api = () => (getDataMode() === 'demo' ? localStore : supabaseStore);

export const getCurrentUser = (...args: Parameters<typeof localStore.getCurrentUser>) =>
  getDataMode() === 'unconfigured' ? Promise.resolve(null) : api().getCurrentUser(...args);

export const login = (...args: Parameters<typeof localStore.login>) => api().login(...args);

export const logout = (...args: Parameters<typeof localStore.logout>) => api().logout(...args);

export const signupRider = (...args: Parameters<typeof localStore.signupRider>) =>
  api().signupRider(...args);

export const verifyEmailPin = (...args: Parameters<typeof localStore.verifyEmailPin>) =>
  api().verifyEmailPin(...args);

export const resendEmailPin = (...args: Parameters<typeof localStore.resendEmailPin>) =>
  api().resendEmailPin(...args);

export const submitVerification = (...args: Parameters<typeof localStore.submitVerification>) =>
  api().submitVerification(...args);

export const setVerificationStatus = (...args: Parameters<typeof localStore.setVerificationStatus>) =>
  api().setVerificationStatus(...args);

export const saveBankDetails = (...args: Parameters<typeof localStore.saveBankDetails>) =>
  api().saveBankDetails(...args);

export const listRiders = (...args: Parameters<typeof localStore.listRiders>) =>
  api().listRiders(...args);

export const listOrders = (...args: Parameters<typeof localStore.listOrders>) =>
  api().listOrders(...args);

export const listOrdersForRider = (...args: Parameters<typeof localStore.listOrdersForRider>) =>
  api().listOrdersForRider(...args);

export const listOpenOrders = (...args: Parameters<typeof localStore.listOpenOrders>) =>
  api().listOpenOrders(...args);

export const getOrder = (...args: Parameters<typeof localStore.getOrder>) => api().getOrder(...args);

export const createOrder = (...args: Parameters<typeof localStore.createOrder>) =>
  api().createOrder(...args);

export const assignOrder = (...args: Parameters<typeof localStore.assignOrder>) =>
  api().assignOrder(...args);

export const claimOrder = (...args: Parameters<typeof localStore.claimOrder>) =>
  api().claimOrder(...args);

export const confirmClaim = (...args: Parameters<typeof localStore.confirmClaim>) =>
  api().confirmClaim(...args);

export const rejectClaim = (...args: Parameters<typeof localStore.rejectClaim>) =>
  api().rejectClaim(...args);

export const updateOrderStatus = (...args: Parameters<typeof localStore.updateOrderStatus>) =>
  api().updateOrderStatus(...args);

export const markPayoutPaid = (...args: Parameters<typeof localStore.markPayoutPaid>) =>
  api().markPayoutPaid(...args);

export const setOrderVisibleToRiders = (
  ...args: Parameters<typeof localStore.setOrderVisibleToRiders>
) => api().setOrderVisibleToRiders(...args);

export const deleteOrder = (...args: Parameters<typeof localStore.deleteOrder>) =>
  api().deleteOrder(...args);

export const resetDemoData = (...args: Parameters<typeof localStore.resetDemoData>) =>
  api().resetDemoData(...args);
