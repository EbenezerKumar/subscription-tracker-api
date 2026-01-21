import Router from 'express';
import { getAllUsers, getUser } from '../controller/user.controller.js';
import { authorize } from '../middleware/auth.middleware.js';

const userRouter = Router();

userRouter.get('/', getAllUsers)

userRouter.get('/:id', authorize,  getUser);

userRouter.get('/', (req, res) => {
  res.send({ title: 'CREATE new user' });
});

userRouter.put('/:id', (req, res) => {
  res.send({ title: 'UPDATE user' });
});

userRouter.delete('/:id', (req, res) => {
  res.send({ title: 'DELETE user' });
});

export default userRouter;
