import { listUsers, findUserById, updateUserRole } from '../models/user.model.js';

export async function getUsers() {
  return listUsers();
}

export async function getUser(id) {
  const user = await findUserById(id);
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });
  return user;
}

export async function setUserRole(id, role) {
  if (!['admin','user','read-only'].includes(role)) {
    throw Object.assign(new Error('Invalid role'), { status: 400 });
  }
  const user = await updateUserRole(id, role);
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });
  return user;
}
