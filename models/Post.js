import { pool } from '../config/db.js';

// Title validation function
const validateTitle = (title) => {
    return title && title.trim().length >= 3 && title.trim().length <= 255;
};

// Content validation function  
const validateContent = (content) => {
    return content && content.trim().length >= 10;
};

// Create slug from title
export const createSlug = (title) => {
    return title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
};

export const createPost = async (postData) => {
    try {
        const { title, content, user_id } = postData;
        
        // Validation
        if (!validateTitle(title)) {
            throw new Error('Title must be between 3 and 255 characters long');
        }
        
        if (!validateContent(content)) {
            throw new Error('Content must be at least 10 characters long');
        }
        
        if (!user_id) {
            throw new Error('User ID is required');
        }
        
        let slug = createSlug(title);
        
        // Check if slug already exists
        const existingPost = await findPostBySlug(slug);
        if (existingPost) {
            slug = `${slug}-${Date.now()}`;
        }

        const query = `
            INSERT INTO posts (title, content, slug, user_id)
            VALUES ($1, $2, $3, $4)
            RETURNING *
        `;
        
        const result = await pool.query(query, [title, content, slug, user_id]);
        return await findPostById(result.rows[0].id);
    } catch (error) {
        throw new Error(`Error creating post: ${error.message}`);
    }
};

export const getAllPosts = async (limit = 50, offset = 0) => {
    try {
        const query = `
            SELECT 
                p.*, 
                u.first_name,
                u.last_name,
                u.email as author_email
            FROM posts p
            LEFT JOIN users u ON p.user_id = u.id
            ORDER BY p.created_at DESC
            LIMIT $1 OFFSET $2
        `;
        
        const result = await pool.query(query, [limit, offset]);
        return result.rows.map(row => ({
            ...row,
            author: {
                first_name: row.first_name,
                last_name: row.last_name,
                email: row.author_email
            }
        }));
    } catch (error) {
        throw new Error(`Error getting posts: ${error.message}`);
    }
};

export const findPostById = async (id) => {
    try {
        const query = `
            SELECT p.*, u.first_name, u.last_name, u.email as author_email
            FROM posts p 
            LEFT JOIN users u ON p.user_id = u.id 
            WHERE p.id = $1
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
            }
        };
    } catch (error) {
        throw new Error(`Error finding post: ${error.message}`);
    }
};

export const findPostBySlug = async (slug) => {
    try {
        const query = `
            SELECT p.*, u.first_name, u.last_name, u.email as author_email
            FROM posts p 
            LEFT JOIN users u ON p.user_id = u.id 
            WHERE p.slug = $1
        `;
        const result = await pool.query(query, [slug]);
        if (result.rows.length === 0) return null;
        
        const row = result.rows[0];
        return {
            ...row,
            author: {
                first_name: row.first_name,
                last_name: row.last_name,
                email: row.author_email
            }
        };
    } catch (error) {
        throw new Error(`Error finding post by slug: ${error.message}`);
    }
};

export const getPostsByUserId = async (userId, limit = 50, offset = 0) => {
    try {
        const query = `SELECT p.*,u.first_name,u.last_name,u.email as author_email
    FROM posts p LEFT JOIN users u ON p.user_id = u.id WHERE p.user_id = $1
ORDER BY p.created_at DESC LIMIT $2 OFFSET $3
        `;
        
        const result = await pool.query(query, [userId, limit, offset]);
        return result.rows.map(row => ({...row,
            author: {first_name: row.first_name,last_name: row.last_name,email: row.author_email}
        }))
    } catch (err) {
        throw new Error(`Error: ${err.message}`);
    }
};

export const updatePost = async (id, updateData) => {
    try {
        const { title, content } = updateData;
        
        // Validation
        if (title && !validateTitle(title)) {
            throw new Error('Title must be between 3 and 255 characters long');
        }
        
        if (content && !validateContent(content)) {
            throw new Error('Content must be at least 10 characters long');
        }
        
        let slug;
        if (title) {
            slug = createSlug(title);
            const conflictQuery = `SELECT id FROM posts WHERE slug = $1 AND id != $2`;
            const conflictResult = await pool.query(conflictQuery, [slug, id]);
            if (conflictResult.rows.length > 0) {
                slug = `${slug}-${Date.now()}`;
            }
        }
        
        const query = `
            UPDATE posts SET 
            title = COALESCE($1, title), 
            content = COALESCE($2, content),
            slug = COALESCE($3, slug),
            updated_at = CURRENT_TIMESTAMP 
            WHERE id = $4 
            RETURNING *
        `;
        
        const result = await pool.query(query, [title, content, slug, id]);
        
        if (result.rows.length === 0) {
            throw new Error('Post not found');
        }
        
        return await findPostById(id);
    } catch (error) {
        throw new Error(`Error updating post: ${error.message}`);
    }
};
export const deletePost = async (id) => {
    try {
        const query = `DELETE FROM posts WHERE id = $1`;
        const result = await pool.query(query, [id])
        if (result.rowCount === 0) {
            throw new Error('Post not found')
        }
        return { message: 'Post deleted successfully' }
    } catch (error) {
        throw new Error(`Error-> problem with delete: ${error.message}`);
    }
};

export const searchPosts = async (searchTerm, limit = 50, offset = 0) => {
    try {
        const query = `
            SELECT p.*, u.first_name,u.last_name,u.email as author_email
            FROM posts p LEFT JOIN users u ON p.user_id = u.id
            WHERE p.title ILIKE $1 OR p.content ILIKE $1 ORDER BY p.created_at DESC
            LIMIT $2 OFFSET $3`;
        const searchPattern = `%${searchTerm}%`
        const result = await pool.query(query, [searchPattern, limit, offset]);
        return result.rows.map(row => ({...row,
            author: {first_name: row.first_name,last_name: row.last_name,
                email: row.author_email}
        }))
    } catch (error) {
        throw new Error(`Error searching posts: ${error.message}`)
    }
};
