import {Preferences} from "@capacitor/preferences";
export const AppPreferencesConfig = {

    async set<T>(key: string, value: T) {
        await Preferences.set({key, value: JSON.stringify(value)});
    },

    async get<T>(key: string): Promise<T | null> {
        const {value} = await Preferences.get({key});
        if (value) {
            return JSON.parse(value) as T;
        }
        return null;
    },

    async remove(key: string) {
        await Preferences.remove({key});
    },

    async clear() {
        await Preferences.clear();
    },

}