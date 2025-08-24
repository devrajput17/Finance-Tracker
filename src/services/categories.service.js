import * as Category from '../models/category.model.js';
import { invalidateCategories } from './cache.service.js';

export async function getCategories() {
  return Category.listCategories();
}

export async function addCategory(name) {
  const cat = await Category.createCategory(name);
  await invalidateCategories();
  return cat;
}

export async function editCategory(id, name) {
  const cat = await Category.updateCategory(id, name);
  await invalidateCategories();
  return cat;
}

export async function removeCategory(id) {
  await Category.deleteCategory(id);
  await invalidateCategories();
  return { success: true };
}
