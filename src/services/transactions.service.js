import * as Txn from '../models/transaction.model.js';
import { invalidateAnalytics } from './cache.service.js';

export async function createTxn(userId, dto) {
  const t = await Txn.createTransaction({ user_id: userId, ...dto });
  await invalidateAnalytics(userId);
  return t;
}

export async function updateTxn(userId, id, dto) {
  const t = await Txn.updateTransaction(id, userId, dto);
  if (!t) throw Object.assign(new Error('Transaction not found or not owned by you'), { status: 404 });
  await invalidateAnalytics(userId);
  return t;
}

export async function deleteTxn(userId, id) {
  const ok = await Txn.deleteTransaction(id, userId);
  if (!ok) throw Object.assign(new Error('Transaction not found or not owned by you'), { status: 404 });
  await invalidateAnalytics(userId);
  return { success: true };
}

export async function getTxn(userId, id, role) {
  const isAdmin = role === 'admin';
  const t = await Txn.getTransaction(id, userId, isAdmin);
  if (!t) throw Object.assign(new Error('Transaction not found'), { status: 404 });
  return t;
}

export async function listTxns(userId, role, query) {
  const isAdmin = role === 'admin';
  return Txn.listTransactions(userId, isAdmin, query);
}
