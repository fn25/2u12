import * as Comment from '../models/Comment.js';

export const createComment = async (req, res) => {
    try {
        const comment = await Comment.createComment(req.body);
        res.status(201).json({ success: true, data: comment });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

export const getAllComments = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;
        const comments = await Comment.getAllComments(limit, offset);
        res.json({ success: true, data: comments });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const getCommentById = async (req, res) => {
    try {
        const comment = await Comment.findCommentById(req.params.id);
        if (!comment) {
            return res.status(404).json({ success: false, error: 'Comment not found' });
        }
        res.json({ success: true, data: comment });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const getCommentsByPostId = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;
        const comments = await Comment.getCommentsByPostId(req.params.postId, limit, offset);
        res.json({ success: true, data: comments });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const getCommentsByUserId = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;
        const comments = await Comment.getCommentsByUserId(req.params.userId, limit, offset);
        res.json({ success: true, data: comments });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const updateComment = async (req, res) => {
    try {
        const comment = await Comment.updateComment(req.params.id, req.body);
        res.json({ success: true, data: comment });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

export const deleteComment = async (req, res) => {
    try {
        const result = await Comment.deleteComment(req.params.id);
        res.json({ success: true, data: result });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

export const getCommentCount = async (req, res) => {
    try {
        const count = await Comment.getCommentCountByPostId(req.params.postId);
        res.json({ success: true, data: { count } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const getRecentComments = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const comments = await Comment.getRecentComments(limit);
        res.json({ success: true, data: comments });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
