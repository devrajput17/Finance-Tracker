import { aggregateAnalytics } from '../models/transaction.model.js';

export async function getAnalytics(userId) {
  return aggregateAnalytics(userId);
}
