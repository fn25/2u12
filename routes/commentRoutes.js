import express from 'express';
import * as commentController from '../controllers/commentController.js';

const router = express.Router();

router.post('/', commentController.createComment);
router.get('/', commentController.getAllComments);
router.get('/recent', commentController.getRecentComments);
router.get('/post/:postId', commentController.getCommentsByPostId);
router.get('/post/:postId/count', commentController.getCommentCount);
router.get('/user/:userId', commentController.getCommentsByUserId);
router.get('/:id', commentController.getCommentById);
router.put('/:id', commentController.updateComment);
router.delete('/:id', commentController.deleteComment);

export default router;
