import { pool } from '../config/db.js';
import bcrypt from 'bcryptjs';


const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};


const validatePhone = (phone) => {
    
    if (phone === undefined || phone === null || String(phone).trim() === '') return true;

    const str = String(phone).trim();
    const cleaned = str.replace(/[^\d+]/g, '');
    if (/^\+998\d{9}$/.test(cleaned)) return true;
    if (/^998\d{9}$/.test(cleaned)) return true;
    if (/^\d{9,12}$/.test(cleaned)) return true;

    return false;
};

const validatePassword = (password) => {
    return password && password.length >= 6;
}
export const createUser = async (userData) => {
    try {
        const { first_name, email, last_name, password, phone_number, address } = userData;
        if (!first_name || first_name.trim().length < 2) {
            throw new Error('first_name 2 ta harfdan kop bulsin');
        }
        if (!last_name || last_name.trim().length < 2) {
            throw new Error('last_name 2 ta harfdan kop bulsin')}
        if (!email || !validateEmail(email)) {
            throw new Error('Valid email is required');
        }
        if (!validatePassword(password)) {
            throw new Error('Password must be at least 6 characters long')}
    if (phone_number && !validatePhone(phone_number)) {
            throw new Error('Please provide a valid phone number (+998XXXXXXXXX format)');
        }
        const existingUser = await findUserByEmail(email);
        if (existingUser) {
            throw new Error('User with this email already exists');
        }
        const salt = 10
        const hashedPassword = await bcrypt.hash(password, salt);
        const query = `
            INSERT INTO users (first_name, email, last_name, password, phone_number, address, created_at)
            VALUES ($1, $2, $3, $4, $5, $6, NOW()) RETURNING *`;
        const result = await pool.query(query, [first_name, email, last_name, hashedPassword, phone_number, address]);
        const { password: _, ...userWithoutPassword } = result.rows[0]
        return userWithoutPassword;
    } catch (error) {
        throw new Error(`Error creating user: ${error.message}`)
    }
}

export const getAllUsers = async (limit = 50, offset = 0) => {
    try {
        const query = `
    SELECT * FROM users LIMIT $1 OFFSET $2; `;
        const result = await pool.query(query, [limit, offset]);
        return result.rows;
    } catch (error) {
        throw new Error(`Error getting users: ${error.message}`);
    }
};

export const findUserById = async (id) => {
    try {
        const query = `
            SELECT id, first_name, email, last_name, phone_number, address, created_at
            FROM users
            WHERE id = $1
        `;
        
        const result = await pool.query(query, [id]);
        return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
        throw new Error(`Error finding user: ${error.message}`);
    }
};

export const findUserByEmail = async (email) => {
    try {
        const query = `SELECT * FROM users WHERE email = $1`;
        const result = await pool.query(query, [email]);
        return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
        throw new Error(`Error finding user by email: ${error.message}`);
    }
};

export const updateUser = async (id, updateData) => {
    try {
        const { first_name, email, last_name, phone_number, address, password } = updateData
        if (first_name && first_name.trim().length < 2) {
            throw new Error('First name must be at least 2 characters long');
        }
        if (last_name && last_name.trim().length < 2) {
            throw new Error('Last name must be at least 2 characters long');
        }
        if (email && !validateEmail(email)) {
            throw new Error('Valid email is required');
        }
        if (password && !validatePassword(password)) {
            throw new Error('Password must be at least 6 characters long');
        }
        if (phone_number && !validatePhone(phone_number)) {
            throw new Error('Please provide a valid phone number');
        }
        
        let query = `
            UPDATE users SET first_name = $1, email = $2, 
            last_name = $3, phone_number = $4, address = $5`;
        let params = [first_name, email, last_name, phone_number, address];
        
        if (password) {
            const hashedPassword = await bcrypt.hash(password, 10);
            query += `, password = $6`;
            params.push(hashedPassword);
        }
        
        query += ` WHERE id = $${params.length + 1} RETURNING *`;
        params.push(id);

        const result = await pool.query(query, params);
        
        if (result.rows.length === 0) {
            throw new Error('User not found');
        }

        const { password: _, ...userWithoutPassword } = result.rows[0];
        return userWithoutPassword;
    } catch (error) {
        throw new Error(`Error updating user: ${error.message}`);
    }
};

export const deleteUser = async (id) => {
    try {
        const query = `DELETE FROM users WHERE id = $1`;
        const result = await pool.query(query, [id]);
        if (result.rowCount === 0) {
            throw new Error('User not found');
        }
        return { message: 'User deleted successfully' };
    } catch (error) {
        throw new Error(`Error deleting user: ${error.message}`);
    }
};

export const authenticateUser = async (email, password) => {
    try {
        if (!email || !validateEmail(email)) {
            throw new Error('Valid email is required');
        }
        
        if (!password) {
            throw new Error('Password is required');
        }
        
        const user = await findUserByEmail(email);
        if (!user) {
            throw new Error('Invalid credentials');
        }

        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            throw new Error('Invalid credentials');
        }

        const { password: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
    } catch (error) {
        throw new Error(`Authentication failed: ${error.message}`);
    }
};
