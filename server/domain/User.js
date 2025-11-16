const Plant = require("./Plant");

class User{
    constructor ({id, name, email, password, createdAt, plants}) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.password = password;
        this.createdAt = createdAt ? new Date(createdAt) : new Date();
        this.plants = Array.isArray(plants) ? plants.map(p => new Plant({
            id: p.id,
            name: p.name,
            description: p.description,
            wateringInterval: p.wateringInterval,
            isRare: p.isRare,
            lastWatered: p.lastWatered,
            synced: p.synced,
            createdAt: p.createdAt,
            ownerId: p.ownerId
        })) : [];
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            email: this.email,
            createdAt: this.createdAt,
            plants: this.plants.map(p => p.toJSON()),
        };
    }
}

module.exports = User;