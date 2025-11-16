const PlantService = require('../services/PlantService');
const express = require('express');
const path = require('path');
const fs = require('fs');

const router = express.Router();
const plantService = new PlantService();

router.get('/', async (req, res) => {
    try {
        const result = await plantService.getPlantsAll();
        res.status(200).json(result.data);
    } catch (err) {
        console.error(err);
        res.status(500).json({message: 'Error fetching plants'});
    }
})

router.get('/user/:userId', async (req, res) => {
    try {
        const {userId} = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const result = await plantService.getPlantsByUser(Number(userId), Number(page), Number(limit));
        res.status(200).json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({message: 'Error fetching plants'});
    }
});

router.post('/', async (req, res) => {
    try {
        const {
            name,
            description,
            wateringInterval,
            isRare,
            lastWatered,
            ownerId,
            photoUrl,
            latitude,
            longitude
        } = req.body;
        if (!name || !wateringInterval || !ownerId) {
            return res.status(400).json({message: 'Missing required fields'});
        }
        const plant = await plantService.createPlant({
                name,
                description,
                wateringInterval,
                isRare,
                lastWatered,
                photoUrl,
                latitude,
                longitude
            },
            ownerId,
        );
        const io = req.app.get('io');
        io.to(`user_${ownerId}`).emit('plantAdded', plant);
        res.status(200).json(plant);
    } catch (err) {
        console.error(err);
        res.status(500).json({message: 'Error creating plant'});
    }
});

router.post('/upload', async (req, res) => {
    try {
        const {photo} = req.body;
        if (!photo) {
            return res.status(400).json({message: 'No photo data provided'});
        }

        const base64 = photo.replace(/^data:image\/\w+;base64,/, '');
        const buffer = Buffer.from(base64, 'base64');

        const upload = path.join(__dirname, '../uploads');
        if (!fs.existsSync(upload)) {
            fs.mkdirSync(upload, {recursive: true});
        }
        const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const filename = 'plant-' + unique + '.jpeg';
        const filepath = path.join(upload, filename);
        fs.writeFileSync(filepath, buffer);
        const photoUrl = `/uploads/${filename}`;
        res.status(200).json({photoUrl});
    } catch (err) {
        console.error('Error uploading photo:', err);
        res.status(500).json({message: 'Error uploading photo'});
    }
});

router.delete('/upload', async (req, res) => {
    try {
        console.log('[DELETE /upload] Request body:', req.body);
        const { photoUrl } = req.body;
        if (!photoUrl) {
            console.log('[DELETE /upload] No photoUrl provided');
            return res.status(400).json({ message: 'No photoUrl provided' });
        }
        console.log('[DELETE /upload] Deleting photoUrl:', photoUrl);
        const filename = path.basename(photoUrl);
        const upload = path.join(__dirname, '../uploads');
        const filepath = path.join(upload, filename);
        console.log('[DELETE /upload] File path:', filepath);
        if (!fs.existsSync(filepath)) {
            console.log('[DELETE /upload] File not found:', filepath);
            return res.status(404).json({ message: 'Photo not found' });
        }
        fs.unlinkSync(filepath);
        console.log('[DELETE /upload] Photo deleted successfully');
        return res.status(200).json({ message: 'Photo deleted successfully' });
    } catch (err) {
        console.error('[DELETE /upload] Error deleting photo:', err);
        return res.status(500).json({ message: 'Error deleting photo' });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const {id} = req.params;
        const {name, description, wateringInterval, isRare, lastWatered, photoUrl, latitude, longitude} = req.body;

        const plant = await plantService.updatePlant(id, {
            name,
            description,
            wateringInterval,
            isRare,
            lastWatered,
            photoUrl,
            latitude,
            longitude,
        });

        const io = req.app.get('io');
        if (plant.ownerId) {
            io.to(`user_${plant.ownerId}`).emit('plantUpdated', plant);
        }
        res.status(200).json(plant);
    } catch (err) {
        console.error(err);
        res.status(500).json({message: 'Error updating plant'});
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const {id} = req.params;
        const plant = await plantService.deletePlant(id);

        const io = req.app.get('io');
        if (plant.ownerId) {
            io.to(`user_${plant.ownerId}`).emit('plantDeleted', {id: plant.id});
        }
        res.status(200).json(plant);
    } catch (err) {
        console.error(err);
        res.status(500).json({message: 'Error deleting plant'});
    }
});

module.exports = router;
