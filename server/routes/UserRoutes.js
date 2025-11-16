const express = require('express');

const service = require('../services/UserService');

const router = express.Router();
const userService = new service();

router.post('/login', async (req, res) => {
    try {
        const {email, password} = req.body;
        if (!email || !password) {
            return res.status(400).json({message: 'Missing email or password'});
        }

        const user = await userService.login(email, password);
        res.status(200).json(user);
    } catch (err) {
        console.error(err);
        if (err.message === 'User does not exist' || err.message === 'Invalid password') {
            return res.status(401).json({message: err.message});
        }
        res.status(500).json({message: 'Error during login'});
    }
});

module.exports = router;