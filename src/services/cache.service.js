import { cacheDel } from '../middleware/cache.js';

export const analyticsKey = (userId) => `analytics:user:${userId}`;
export const categoriesKey = () => `categories:list`;

export async function invalidateAnalytics(userId) {
  await cacheDel(analyticsKey(userId));
}

export async function invalidateCategories() {
  await cacheDel(categoriesKey());
}
