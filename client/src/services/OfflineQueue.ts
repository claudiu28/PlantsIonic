import {AppPreferencesConfig} from "./PreferencesConfig";
import {OfflineItem} from "../types/OfflineItem";

export const offlineQueue = {

    async removeQueueItem<T>(index: number) {
        const queue = await offlineQueue.getAll<T>();
        queue.splice(index, 1);
        await AppPreferencesConfig.set("offlineQueue", queue);
    },

    async addQueueItem<T>(item: OfflineItem<T>) {
        const queue = await offlineQueue.getAll<T>();
        queue.push(item);
        await AppPreferencesConfig.set("offlineQueue", queue);
    },

    async getAll<T>(): Promise<OfflineItem<T>[]> {
        const value = await AppPreferencesConfig.get<OfflineItem<T>[]>("offlineQueue");
        return value ?? [];
    },

    async clear() {
        await AppPreferencesConfig.set("offlineQueue", []);
    }
}