import {CreatePlantDto, PaginatedResponse, Plant, UpdatePlantDto} from '../types/Plant';
import {AppPreferencesConfig} from './PreferencesConfig';
import {User} from "../types/User";
import {isTokenExpired} from "../utils/tokenUtils";

const API_BASE_URL = import.meta.env.VITE_API_URL;

export class PlantApi {
  private readonly baseUrl: string;

  constructor() {
    this.baseUrl = `${API_BASE_URL}/api/plants`;
  }

  private async validateToken(): Promise<string> {
    const token = await AppPreferencesConfig.get<string>('tokenIonic');
    if (!token) {
      throw new Error('TOKEN_EXPIRED');
    }
    if (isTokenExpired(token)) {
      await AppPreferencesConfig.remove('tokenIonic');
      await AppPreferencesConfig.remove('userIonic');
      throw new Error('TOKEN_EXPIRED');
    }
    return token;
  }

  async getPlantsAll(): Promise<Plant[]> {
    const token = await this.validateToken();
    const response = await fetch(`${this.baseUrl}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    if (response.status === 401) {
      await AppPreferencesConfig.remove('tokenIonic');
      await AppPreferencesConfig.remove('userIonic');
      throw new Error('TOKEN_EXPIRED');
    }
    if (!response.ok) {
      throw new Error('Failed to fetch plants');
    }
    return response.json();
  }

  async getPlantsByUser(page?: number, limit?: number): Promise<PaginatedResponse<Plant>> {
    const token = await this.validateToken();
    const storedUser = await AppPreferencesConfig.get<User>('userIonic');
    const userIdToUse = storedUser ? storedUser.id : null;
    const response = await fetch(`${this.baseUrl}/user/${userIdToUse}?page=${page}&limit=${limit}`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    if (response.status === 401) {
      await AppPreferencesConfig.remove('tokenIonic');
      await AppPreferencesConfig.remove('userIonic');
      throw new Error('TOKEN_EXPIRED');
    }
    if (!response.ok) {
      throw new Error('Failed to fetch plants');
    }
    return response.json();
  }

  async createPlant(plant: CreatePlantDto): Promise<Plant> {
    const token = await this.validateToken();
    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(plant),
    });
    if (response.status === 401) {
      await AppPreferencesConfig.remove('tokenIonic');
      await AppPreferencesConfig.remove('userIonic');
      throw new Error('TOKEN_EXPIRED');
    }
    if (!response.ok) {
      throw new Error('Failed to create plant');
    }
    return response.json();
  }

  async updatePlant(id: number, plant: UpdatePlantDto): Promise<Plant> {
    const token = await this.validateToken();
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(plant),
    });
    if (response.status === 401) {
      await AppPreferencesConfig.remove('tokenIonic');
      await AppPreferencesConfig.remove('userIonic');
      throw new Error('TOKEN_EXPIRED');
    }
    if (!response.ok) {
      throw new Error('Failed to update plant');
    }
    return response.json();
  }

  async deletePlant(id: number): Promise<Plant> {
    const token = await this.validateToken();
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: 'DELETE',
        headers: {
            Authorization: `Bearer ${token}`
        },
    });
    if (response.status === 401) {
      await AppPreferencesConfig.remove('tokenIonic');
      await AppPreferencesConfig.remove('userIonic');
      throw new Error('TOKEN_EXPIRED');
    }
    if (!response.ok) {
      throw new Error('Failed to delete plant');
    }
    return response.json();
  }

  async uploadPhoto(photoBase64: string): Promise<{ photoUrl: string }> {
    const token = await this.validateToken();

    const response = await fetch(`${this.baseUrl}/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ photo: photoBase64}),
    });
    if (response.status === 401) {
      await AppPreferencesConfig.remove('tokenIonic');
      await AppPreferencesConfig.remove('userIonic');
      throw new Error('TOKEN_EXPIRED');
    }
    if (!response.ok) {
      throw new Error('Failed to upload photo');
    }
    return response.json();
  }

  async deletePhoto(photoUrl: string): Promise<{ message: string }> {
    const token = await this.validateToken();
    
    console.log('[deletePhoto] Attempting to delete:', photoUrl);
    console.log('[deletePhoto] URL:', `${this.baseUrl}/upload`);

    const response = await fetch(`${this.baseUrl}/upload`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({photoUrl}),
    });
    
    console.log('[deletePhoto] Response status:', response.status);

    if (response.status === 401) {
      await AppPreferencesConfig.remove('tokenIonic');
      await AppPreferencesConfig.remove('userIonic');
      throw new Error('TOKEN_EXPIRED');
    }

    if (!response.ok) {
      throw new Error('Failed to delete photo');
    }

    return response.json();
  }
}

export const plantApi = new PlantApi();
