const {PrismaClient} = require('../generated/prisma');
const Plant = require('../domain/Plant');

class PlantService {
    constructor() {
        this.prisma = new PrismaClient();
    }

    async getPlantsAll() {
        const result = await this.prisma.plant.findMany({
            include: {owner: true},
            orderBy: {createdAt: 'desc'},
        });
        const content = Array.isArray(result) ? result : [];
        const plants = content.map((r) => new Plant({
            id: r.id, name: r.name, lastWatered: r.lastWatered,
            wateringInterval: r.wateringInterval, description: r.description,
            isRare: r.isRare, createdAt: r.createdAt,
            photoUrl: r.photoUrl,
            latitude: r.latitude,
            longitude: r.longitude,
            ownerId: r.ownerId,
            owner: r.owner ? {
                id: r.ownerId,
                username: r?.owner.username,
                email: r?.owner.email,
                createdAt: r?.owner.createdAt
            } : null
        }).toJSON());
        return {data: plants}
    }

    async getPlantsByUser(userId, page = 1, limit = 10) {
        const skip = (page - 1) * limit;
        console.log("Searching plants by user:", skip);
        const [result, total] = await Promise.all([
            this.prisma.plant.findMany({
                where: {ownerId: userId},
                include: {owner: true},
                skip,
                take: limit,
                orderBy: {createdAt: 'desc'}
            }),
            this.prisma.plant.count({
                where: {ownerId: userId}
            })
        ]);
        console.log("Result:", result);
        const content = Array.isArray(result) ? result : [];
        const plants = content.map((r) => new Plant({
            id: r.id, name: r.name, lastWatered: r.lastWatered,
            wateringInterval: r.wateringInterval, description: r.description,
            isRare: r.isRare, createdAt: r.createdAt,
            photoUrl: r.photoUrl,
            latitude: r.latitude,
            longitude: r.longitude,
            ownerId: r.ownerId, owner: {
                id: r.ownerId,
                username: r?.owner.username,
                email: r?.owner.email,
                createdAt: r?.owner.createdAt
            }
        }).toJSON());

        return {
            data: plants,
            pagination: {
                page: page, limit: limit, total: total,
                totalPages: Math.ceil(total / limit)
            }
        };
    }

    async createPlant(data, userId) {
        const created = await this.prisma.plant.create({
            data: {
                name: data.name,
                lastWatered: data.lastWatered ? new Date(data.lastWatered) : new Date(),
                wateringInterval: data.wateringInterval,
                description: data.description,
                isRare: data.isRare,
                photoUrl: data.photoUrl,
                latitude: data.latitude !== undefined ? data.latitude : null,
                longitude: data.longitude !== undefined ? data.longitude : null,
                ownerId: Number(userId),
            },
            include: {
                owner: true,
            }
        });
        console.log("Created new plant:", created);
        return new Plant({
            id: created?.id,
            name: created?.name,
            lastWatered: created?.lastWatered,
            wateringInterval: created?.wateringInterval,
            description: created?.description,
            isRare: created?.isRare,
            photoUrl: created?.photoUrl,
            latitude: created?.latitude,
            longitude: created?.longitude,
            createdAt: created?.createdAt,
            ownerId: created?.ownerId,
            owner: created?.owner ? {
                id: created?.owner.ownerId,
                username: created?.owner.name,
                email: created?.owner.email,
                createdAt: created?.owner.createdAt
            } : null
        }).toJSON();
    }

    async updatePlant(id, data) {
        console.log("Update plant with id:", id);
        const updated = await this.prisma.plant.update({
            where: {
                id: Number(id),
            },
            data: {
                name: data.name,
                description: data.description,
                wateringInterval: data.wateringInterval,
                isRare: data.isRare,
                lastWatered: data.lastWatered ? new Date(data.lastWatered) : undefined,
                photoUrl: data.photoUrl,
                latitude: data.latitude !== undefined ? data.latitude : undefined,
                longitude: data.longitude !== undefined ? data.longitude : undefined,
            },
        });

        return new Plant({
            id: updated?.id,
            name: updated?.name,
            lastWatered: updated?.lastWatered,
            wateringInterval: updated?.wateringInterval,
            description: updated?.description,
            isRare: updated?.isRare,
            photoUrl: updated?.photoUrl,
            latitude: updated?.latitude,
            longitude: updated?.longitude,
            createdAt: updated?.createdAt,
            ownerId: updated?.ownerId,
            owner: updated?.owner ? {
                id: updated?.owner.ownerId,
                username: updated?.owner.name,
                email: updated?.owner.email,
                createdAt: updated?.owner.createdAt
            } : null
        }).toJSON();
    }

    async deletePlant(id) {
        console.log("Delete plant with id:", id);
        const deleted = await this.prisma.plant.delete({
            where: {
                id: Number(id),
            },
        });
        return new Plant({
            id: deleted?.id,
            name: deleted?.name,
            lastWatered: deleted?.lastWatered,
            wateringInterval: deleted?.wateringInterval,
            description: deleted?.description,
            isRare: deleted?.isRare,
            createdAt: deleted?.createdAt,
            ownerId: deleted?.ownerId,
            owner: deleted?.owner ? {
                id: deleted?.owner?.ownerId,
                username: deleted?.owner?.name,
                email: deleted?.owner?.email,
                createdAt: deleted?.owner?.createdAt
            } : null
        }).toJSON();
    }
}

module.exports = PlantService;