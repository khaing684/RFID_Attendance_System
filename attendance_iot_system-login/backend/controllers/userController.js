// ...existing code...
const User = require('../models/userModel');
const jwt = require('jsonwebtoken');

// Generate JWT
const generateToken = (id) => {
    console.log('[DEBUG] generateToken called for userId:', id);
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d'
    });
};

// @desc    Register a new user
// @route   POST /api/users/register
// @access  Public
const registerUser = async (req, res) => {
    console.log('[DEBUG] registerUser called');
    try {
        const { name, email, password, role } = req.body;
        console.log('[DEBUG] registerUser payload:', { name, email, role, password: password ? '***' : undefined });
        
        // Validate required fields
        if (!name || !email || !password) {
            console.log('[DEBUG] registerUser validation failed - missing fields');
            return res.status(400).json({ 
                message: 'Please provide all required fields: name, email, and password' 
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            console.log('[DEBUG] registerUser validation failed - invalid email:', email);
            return res.status(400).json({ 
                message: 'Please provide a valid email address' 
            });
        }

        // Validate password strength
        if (password.length < 6) {
            console.log('[DEBUG] registerUser validation failed - weak password');
            return res.status(400).json({ 
                message: 'Password must be at least 6 characters long' 
            });
        }

        // Validate role if provided
        if (role && !['admin', 'teacher'].includes(role)) {
            console.log('[DEBUG] registerUser validation failed - invalid role:', role);
            return res.status(400).json({ 
                message: 'Invalid role. Must be either admin or teacher' 
            });
        }
        
        const userExists = await User.findOne({ email });
        console.log('[DEBUG] registerUser userExists check for email:', email, 'exists:', !!userExists);
        
        if (userExists) {
            console.log('[DEBUG] registerUser abort - user already exists');
            return res.status(400).json({ 
                message: 'User with this email already exists' 
            });
        }
        
        const user = await User.create({
            name,
            email,
            password,
            role: role || 'teacher'
        });
        
        if (user) {
            console.log('[DEBUG] registerUser success - userId:', user._id);
            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
                message: 'User registered successfully'
            });
        } else {
            console.log('[DEBUG] registerUser failed - user not created');
            res.status(400).json({ 
                message: 'Failed to create user. Please try again.' 
            });
        }
    } catch (error) {
        console.error('[ERROR] Registration error:', error);
        res.status(500).json({ 
            message: 'An error occurred during registration. Please try again.' 
        });
    }
};

// @desc    Login user & get token
// @route   POST /api/users/login
// @access  Public
const loginUser = async (req, res) => {
    console.log('[DEBUG] loginUser called');
    try {
        const { email, password } = req.body;
        console.log('[DEBUG] loginUser payload:', { email, password: password ? '***' : undefined });
        
        const user = await User.findOne({ email });
        console.log('[DEBUG] loginUser user lookup for email:', email, 'found:', !!user);
        
        if (user && (await user.matchPassword(password))) {
            console.log('[DEBUG] loginUser authentication success for userId:', user._id);
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id)
            });
        } else {
            console.log('[DEBUG] loginUser authentication failed for email:', email);
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        console.error('[ERROR] loginUser error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
    console.log('[DEBUG] getUserProfile called by user:', req.user ? req.user._id : 'unknown');
    try {
        const user = await User.findById(req.user._id);
        console.log('[DEBUG] getUserProfile db lookup result:', !!user);
        
        if (user) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            });
        } else {
            console.log('[DEBUG] getUserProfile user not found:', req.user._id);
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        console.error('[ERROR] getUserProfile error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
    console.log('[DEBUG] updateUserProfile called by user:', req.user ? req.user._id : 'unknown');
    try {
        const user = await User.findById(req.user._id);
        console.log('[DEBUG] updateUserProfile db lookup result:', !!user);
        
        if (user) {
            const masked = { name: req.body.name, email: req.body.email, password: req.body.password ? '***' : undefined };
            console.log('[DEBUG] updateUserProfile incoming data:', masked);

            user.name = req.body.name || user.name;
            user.email = req.body.email || user.email;
            
            if (req.body.password) {
                user.password = req.body.password;
            }
            
            const updatedUser = await user.save();
            console.log('[DEBUG] updateUserProfile success for userId:', updatedUser._id);
            
            res.json({
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                role: updatedUser.role,
                token: generateToken(updatedUser._id)
            });
        } else {
            console.log('[DEBUG] updateUserProfile user not found:', req.user._id);
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        console.error('[ERROR] updateUserProfile error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res) => {
    console.log('[DEBUG] getUsers called by user:', req.user ? req.user._id : 'unknown');
    try {
        // Only admin can view all users
        if (!req.user || req.user.role !== 'admin') {
            console.log('[DEBUG] getUsers unauthorized access by:', req.user ? req.user._id : 'unknown');
            return res.status(403).json({ 
                message: 'Not authorized to view all users' 
            });
        }
        
        const users = await User.find({}).select('-password');
        console.log('[DEBUG] getUsers fetched count:', users.length);
        res.json(users);
    } catch (error) {
        console.error('[ERROR] Get users error:', error);
        res.status(500).json({ 
            message: 'An error occurred while fetching users' 
        });
    }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = async (req, res) => {
    console.log('[DEBUG] updateUser called by user:', req.user ? req.user._id : 'unknown', 'targetId:', req.params.id);
    try {
        // Only admin can update users
        if (!req.user || req.user.role !== 'admin') {
            console.log('[DEBUG] updateUser unauthorized attempt by:', req.user ? req.user._id : 'unknown');
            return res.status(403).json({ 
                message: 'Not authorized to update users' 
            });
        }

        const user = await User.findById(req.params.id);
        console.log('[DEBUG] updateUser db lookup result for targetId:', req.params.id, 'found:', !!user);
        
        if (!user) {
            console.log('[DEBUG] updateUser - user not found:', req.params.id);
            return res.status(404).json({ 
                message: 'User not found' 
            });
        }

        // Validate role if provided
        if (req.body.role && !['admin', 'teacher'].includes(req.body.role)) {
            console.log('[DEBUG] updateUser invalid role provided:', req.body.role);
            return res.status(400).json({ 
                message: 'Invalid role. Must be either admin or teacher' 
            });
        }

        const masked = { name: req.body.name, email: req.body.email, role: req.body.role, password: req.body.password ? '***' : undefined };
        console.log('[DEBUG] updateUser incoming data:', masked);

        user.name = req.body.name || user.name;
        user.email = req.body.email || user.email;
        user.role = req.body.role || user.role;
        
        if (req.body.password) {
            if (req.body.password.length < 6) {
                console.log('[DEBUG] updateUser validation failed - password too short');
                return res.status(400).json({ 
                    message: 'Password must be at least 6 characters long' 
                });
            }
            user.password = req.body.password;
        }
        
        const updatedUser = await user.save();
        console.log('[DEBUG] updateUser success for targetId:', updatedUser._id);
        
        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            message: 'User updated successfully'
        });
    } catch (error) {
        console.error('[ERROR] Update user error:', error);
        res.status(500).json({ 
            message: 'An error occurred while updating the user' 
        });
    }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
    console.log('[DEBUG] deleteUser called by user:', req.user ? req.user._id : 'unknown', 'targetId:', req.params.id);
    try {
        // Only admin can delete users
        if (!req.user || req.user.role !== 'admin') {
            console.log('[DEBUG] deleteUser unauthorized attempt by:', req.user ? req.user._id : 'unknown');
            return res.status(403).json({ 
                message: 'Not authorized to delete users' 
            });
        }

        const user = await User.findById(req.params.id);
        console.log('[DEBUG] deleteUser db lookup result for targetId:', req.params.id, 'found:', !!user);
        
        if (!user) {
            console.log('[DEBUG] deleteUser - user not found:', req.params.id);
            return res.status(404).json({ 
                message: 'User not found' 
            });
        }

        // Prevent deleting the last admin user
        if (user.role === 'admin') {
            const adminCount = await User.countDocuments({ role: 'admin' });
            console.log('[DEBUG] deleteUser adminCount:', adminCount);
            if (adminCount <= 1) {
                console.log('[DEBUG] deleteUser abort - cannot delete last admin');
                return res.status(400).json({ 
                    message: 'Cannot delete the last admin user' 
                });
            }
        }
        
        await user.deleteOne();
        console.log('[DEBUG] deleteUser success for targetId:', req.params.id);
        res.json({ 
            message: 'User deleted successfully' 
        });
    } catch (error) {
        console.error('[ERROR] Delete user error:', error);
        res.status(500).json({ 
            message: 'An error occurred while deleting the user' 
        });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getUserProfile,
    updateUserProfile,
    getUsers,
    updateUser,
    deleteUser
};
// ...existing code...