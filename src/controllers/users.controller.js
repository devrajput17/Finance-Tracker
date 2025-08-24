import { z } from 'zod';
import * as Users from '../services/users.service.js';

const setRoleSchema = {
  params: z.object({ id: z.string().uuid() }),
  body: z.object({ role: z.enum(['admin','user','read-only']) })
};

export const schemas = { setRoleSchema };

export async function listUsers(req, res) {
  try {
    const users = await Users.getUsers();
    res.json(users);
  } catch (e) {
   res.json({error:e})
  }
}

export async function getUser(req, res) {
  try {
    const user = await Users.getUser(req.params.id);
    res.json(user);
  } catch (e) {
     res.json({error:e});
  }
}

export async function setRole(req, res) {
  try {
    const user = await Users.setUserRole(req.params.id, req.body.role);
    res.json(user);
  } catch (e) {
     res.json({error:e});
  }
}
