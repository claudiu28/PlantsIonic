class Plant {
    constructor({
                    id, name, lastWatered, wateringInterval, description, isRare,
                    ownerId, owner, createdAt, photoUrl, latitude, longitude
                }) {
        this.id = id;
        this.name = name;
        this.wateringInterval = wateringInterval ?? 3;
        this.description = description ?? '';
        this.isRare = isRare ?? false;
        this.photoUrl = photoUrl ?? null;
        this.latitude = latitude ?? null;
        this.longitude = longitude ?? null;
        this.ownerId = ownerId ?? null;
        this.lastWatered = lastWatered ? new Date(lastWatered) : new Date();
        this.createdAt = createdAt ? new Date(createdAt) : new Date();
        this.owner = owner ? owner : null;
    }

    getNextWateringDate() {
        const next = new Date(this.lastWatered);
        next.setDate(next.getDate() + this.wateringInterval);
        return next;
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            wateringInterval: this.wateringInterval,
            isRare: this.isRare,
            photoUrl: this.photoUrl,
            latitude: this.latitude,
            longitude: this.longitude,
            lastWatered: this.lastWatered,
            createdAt: this.createdAt,
            ownerId: this.ownerId,
            owner: this.owner,
            nextWatering: this.getNextWateringDate(),
        };
    }
}

module.exports = Plant;
