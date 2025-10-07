import * as Post from '../models/Post.js';

export const createPost = async (req, res) => {
    try {
        const post = await Post.createPost(req.body);
        res.status(201).json({ success: true, data: post });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

export const getAllPosts = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;
        const posts = await Post.getAllPosts(limit, offset);
        res.json({ success: true, data: posts });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const getPostById = async (req, res) => {
    try {
        const post = await Post.findPostById(req.params.id);
        if (!post) {
            return res.status(404).json({ success: false, error: 'Post not found' });
        }
        res.json({ success: true, data: post });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const getPostBySlug = async (req, res) => {
    try {
        const post = await Post.findPostBySlug(req.params.slug);
        if (!post) {
            return res.status(404).json({ success: false, error: 'Post not found' });
        }
        res.json({ success: true, data: post });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const getPostsByUserId = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;
        const posts = await Post.getPostsByUserId(req.params.userId, limit, offset);
        res.json({ success: true, data: posts });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const updatePost = async (req, res) => {
    try {
        const post = await Post.updatePost(req.params.id, req.body);
        res.json({ success: true, data: post });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

export const deletePost = async (req, res) => {
    try {
        const result = await Post.deletePost(req.params.id);
        res.json({ success: true, data: result });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

export const searchPosts = async (req, res) => {
    try {
        const { q } = req.query;
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;
        
        if (!q) {
            return res.status(400).json({ success: false, error: 'Search query is required' });
        }
        
        const posts = await Post.searchPosts(req.query.q, limit, offset);
        res.json({ success: true, data: posts });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
