import * as User from '../models/User.js';

export const createUser = async (req, res) => {
    try {
        const user = await User.createUser(req.body);
        res.status(201).json({ success: true, data: user });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

export const getAllUsers = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;
        const users = await User.getAllUsers(limit, offset);
        res.json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const getUserById = async (req, res) => {
    try {
        const user = await User.findUserById(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }
        res.json({ success: true, data: user });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const updateUser = async (req, res) => {
    try {
        const user = await User.updateUser(req.params.id, req.body);
        res.json({ success: true, data: user });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

export const deleteUser = async (req, res) => {
    try {
        const result = await User.deleteUser(req.params.id);
        res.json({ success: true, data: result });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

export const authenticateUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.authenticateUser(email, password);
        res.json({ success: true, data: user });
    } catch (error) {
        res.status(401).json({ success: false, error: error.message });
    }
};
