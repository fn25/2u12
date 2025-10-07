import { pool } from '../config/db.js';

// Content validation function
const validateContent = (content) => {
    return content && content.trim().length >= 3 && content.trim().length <= 1000;
};

export const createComment = async (commentData) => {
    try {
        const { content, post_id, user_id } = commentData;
        
        // Validation
        if (!validateContent(content)) {
            throw new Error('Comment content must be between 3 and 1000 characters long');
        }
        
        if (!post_id) {
            throw new Error('Post ID is required');
        }
        
        if (!user_id) {
            throw new Error('User ID is required');
        }
        
        const query = `
            INSERT INTO comments (content, post_id, user_id)
            VALUES ($1, $2, $3)
            RETURNING *
        `;
        
        const result = await pool.query(query, [content, post_id, user_id]);
        return await findCommentById(result.rows[0].id);
    } catch (error) {
        throw new Error(`Error creating comment: ${error.message}`);
    }
};

export const getAllComments = async (limit = 50, offset = 0) => {
    try {
        const query = `
            SELECT 
                c.*,
                u.first_name,
                u.last_name,
                u.email as author_email,
                p.title as post_title,
                p.slug as post_slug
            FROM comments c
            LEFT JOIN users u ON c.user_id = u.id
            LEFT JOIN posts p ON c.post_id = p.id
            ORDER BY c.created_at DESC
            LIMIT $1 OFFSET $2
        `;
        
        const result = await pool.query(query, [limit, offset]);
        return result.rows.map(row => ({
            ...row,
            author: {
                first_name: row.first_name,
                last_name: row.last_name,
                email: row.author_email
            },
            post: {
                title: row.post_title,
                slug: row.post_slug
            }
        }));
    } catch (error) {
        throw new Error(`Error getting comments: ${error.message}`);
    }
};

export const findCommentById = async (id) => {
    try {
        const query = `
            SELECT 
                c.*,
                u.first_name,
                u.last_name,
                u.email as author_email,
                p.title as post_title,
                p.slug as post_slug
            FROM comments c
            LEFT JOIN users u ON c.user_id = u.id
            LEFT JOIN posts p ON c.post_id = p.id
            WHERE c.id = $1
        `;
        
        const result = await pool.query(query, [id]);
        if (result.rows.length === 0) return null;

        const row = result.rows[0];
        return {
            ...row,
            author: {
                first_name: row.first_name,
                last_name: row.last_name,
                email: row.author_email
            },
            post: {
                title: row.post_title,
                slug: row.post_slug
            }
        };
    } catch (error) {
        throw new Error(`Error finding comment: ${error.message}`);
    }
};

export const getCommentsByPostId = async (postId, limit = 50, offset = 0) => {
    try {
        const query = `
            SELECT 
                c.*,
                u.first_name,
                u.last_name,
                u.email as author_email
            FROM comments c
            LEFT JOIN users u ON c.user_id = u.id
            WHERE c.post_id = $1
            ORDER BY c.created_at ASC
            LIMIT $2 OFFSET $3
        `;
        
        const result = await pool.query(query, [postId, limit, offset]);
        return result.rows.map(row => ({
            ...row,
            author: {
                first_name: row.first_name,
                last_name: row.last_name,
                email: row.author_email
            }
        }));
    } catch (error) {
        throw new Error(`Error getting post comments: ${error.message}`);
    }
};

export const getCommentsByUserId = async (userId, limit = 50, offset = 0) => {
    try {
        const query = `
            SELECT 
                c.*,
                u.first_name,
                u.last_name,
                u.email as author_email,
                p.title as post_title,
                p.slug as post_slug
            FROM comments c
            LEFT JOIN users u ON c.user_id = u.id
            LEFT JOIN posts p ON c.post_id = p.id
            WHERE c.user_id = $1
            ORDER BY c.created_at DESC
            LIMIT $2 OFFSET $3
        `;
        
        const result = await pool.query(query, [userId, limit, offset]);
        return result.rows.map(row => ({
            ...row,
            author: {
                first_name: row.first_name,
                last_name: row.last_name,
                email: row.author_email
            },
            post: {
                title: row.post_title,
                slug: row.post_slug
            }
        }));
    } catch (error) {
        throw new Error(`Error getting user comments: ${error.message}`);
    }
};

export const updateComment = async (id, updateData) => {
    try {
        const { content } = updateData;
        
        // Validation
        if (!validateContent(content)) {
            throw new Error('Comment content must be between 3 and 1000 characters long');
        }
        
        const query = `
            UPDATE comments SET 
            content = $1
            WHERE id = $2
            RETURNING *
        `;
        
        const result = await pool.query(query, [content, id]);
        
        if (result.rows.length === 0) {
            throw new Error('Comment not found');
        }

        return await findCommentById(id);
    } catch (error) {
        throw new Error(`Error updating comment: ${error.message}`);
    }
};

export const deleteComment = async (id) => {
    try {
        const query = `DELETE FROM comments WHERE id = $1`;
        const result = await pool.query(query, [id]);
        
        if (result.rowCount === 0) {
            throw new Error('Comment not found');
        }

        return { message: 'Comment deleted successfully' };
    } catch (error) {
        throw new Error(`Error deleting comment: ${error.message}`);
    }
};

export const getCommentCountByPostId = async (postId) => {
    try {
        const query = `SELECT COUNT(*) as count FROM comments WHERE post_id = $1`;
        const result = await pool.query(query, [postId]);
        return parseInt(result.rows[0].count);
    } catch (error) {
        throw new Error(`Error getting comment count: ${error.message}`);
    }
};

export const getRecentComments = async (limit = 10) => {
    try {
        const query = `
            SELECT 
                c.*,
                u.first_name,
                u.last_name,
                u.email as author_email,
                p.title as post_title,
                p.slug as post_slug
            FROM comments c
            LEFT JOIN users u ON c.user_id = u.id
            LEFT JOIN posts p ON c.post_id = p.id
            ORDER BY c.created_at DESC
            LIMIT $1
        `;
        
        const result = await pool.query(query, [limit]);
        return result.rows.map(row => ({
            ...row,
            author: {
                first_name: row.first_name,
                last_name: row.last_name,
                email: row.author_email
            },
            post: {
                title: row.post_title,
                slug: row.post_slug
            }
        }));
    } catch (error) {
        throw new Error(`Error getting recent comments: ${error.message}`);
    }
};
