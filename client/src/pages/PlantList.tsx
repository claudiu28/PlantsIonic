import {
    IonBadge,
    IonButton,
    IonButtons,
    IonCard,
    IonCheckbox,
    IonChip,
    IonContent,
    IonFab,
    IonFabButton,
    IonHeader,
    IonIcon,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonModal,
    IonPage,
    IonRefresher,
    IonRefresherContent,
    IonSearchbar,
    IonSpinner,
    IonTextarea,
    IonTitle,
    IonToast,
    IonToolbar,
    useIonRouter,
} from '@ionic/react';
import {
    add,
    camera,
    cloudDoneOutline,
    cloudOfflineOutline,
    image,
    leafOutline,
    logOutOutline,
    mapOutline,
    water
} from 'ionicons/icons';
import React, {useEffect, useRef, useState} from 'react';
import {Plant} from '../types/Plant';
import {plantApi} from '../services/PlantsAPI';
import {socketService} from '../services/SocketManage';
import './PlantList.css';
import {modalEnterAnimation, modalLeaveAnimation} from '../animations/modalAnimations';
import {Network} from "@capacitor/network";
import {useAuth} from "../hooks/useAuth";
import {IonInfiniteScrollCustomEvent} from '@ionic/core';
import {offlineQueue} from "../services/OfflineQueue";
import {OfflineItem} from "../types/OfflineItem";
import {GoogleMap} from '@capacitor/google-maps';
import {Geolocation} from '@capacitor/geolocation';
import {MapClickCallbackData} from "@capacitor/google-maps/dist/typings/definitions";
import {Camera, CameraResultType, CameraSource} from '@capacitor/camera';
import {Filesystem, Directory} from '@capacitor/filesystem';
import {compressImage} from '../utils/imageCompression';
import noPhoto from "../assets/no_image.jpg";

const PlantList: React.FC = () => {
    const navigate = useIonRouter();
    const {logout, user, loading: authLoading} = useAuth();

    const [plants, setPlants] = useState<Plant[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [toast, setToast] = useState<{ show: boolean; message: string }>({show: false, message: ''});
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedPlant, setSelectedPlant] = useState<Plant | null>(null);
    const [isOnline, setIsOnline] = useState<boolean>(false);

    const [hasMore, setHasMore] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const pageSize = 4;

    const [allPlants, setAllPlants] = useState<Plant[]>([]);
    const [searchText, setSearchText] = useState("");
    const [loadingAllPlants, setLoadingAllPlants] = useState(false);
    const [page, setPage] = useState(1);
    const pageRef = useRef(page);
    const prevIsOnlineRef = useRef<boolean>(false);

    const [offlineItems, setOfflineItems] = useState<OfflineItem<Plant>[]>([]);
    const [showRareOnly, setShowRareOnly] = useState(false);
    const [showNeedsWatering, setShowNeedsWatering] = useState(false);

    const [photoPreview, setPhotoPreview] = useState<string>('');
    const [photoData, setPhotoData] = useState<string | null>(null);
    const [localPhotoPath, setLocalPhotoPath] = useState<string | null>(null);
    const DEFAULT_PLANT_PHOTO = noPhoto;


    const [showLocationModal, setShowLocationModal] = useState(false);
    const [tempCoords, setTempCoords] = useState<{ lat: number; lng: number } | null>(null);
    const mapRef = useRef<GoogleMap | null>(null);
    const markerIdRef = useRef<string | null>(null);

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        wateringInterval: 3,
        isRare: false,
        lastWatered: new Date().toISOString().split('T')[0],
        photoUrl: '',
        latitude: null as number | null,
        longitude: null as number | null,
    });

    useEffect(() => {
        if (!authLoading && !user) {
            console.log('[Auth]: User not authenticated, redirecting to login');
            navigate.push('/login', 'forward', 'replace');
        }
    }, [user, authLoading, navigate]);

    useEffect(() => {
        const checkStatus = async () => {
            const status = await Network.getStatus();
            setIsOnline(status.connected);
        }
        checkStatus().then(() => {
            console.log("Initial network status checked")
        });
        const listenerNetwork = Network.addListener('networkStatusChange', status => {
            setIsOnline(status.connected);
            console.log('NetworkStatusChange', status);
        });
        return () => {
            listenerNetwork.then(l => l.remove());
        };
    }, []);

    useEffect(() => {
        const loadOfflineQueue = async () => {
            const items = await offlineQueue.getAll<Plant>();
            setOfflineItems(items);
        };
        loadOfflineQueue().then();
    }, [isOnline]);

    const handleAllPlantsLoaded = async () => {
        try {
            console.log('All plants trying to load...');
            setLoadingAllPlants(true);
            const response = await plantApi.getPlantsAll();
            setAllPlants(response);
        } catch (err) {
            console.error('Error loading all plants:', err);
            if (await handleTokenExpiration(err)) return;
        } finally {
            setLoadingAllPlants(false);
            console.log('All Plants loaded');
        }
    }

    useEffect(() => {
        handleAllPlantsLoaded().then(() => "All plants fetch initiated");
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (!user) return;
        const connectAndListen = async () => {
            if (!socketService.isConnected()) {
                await socketService.connect();
            }
            const removeListener = socketService.addListener({
                onPlantAdded: (plant) => {
                    console.log("Received plantAdded:", plant);
                    setPlants((prev) => {
                        if (prev.some(p => p.id === plant.id)) {
                            return prev;
                        }
                        return [plant, ...prev];
                    });
                    setAllPlants((prev) => {
                        if (prev.some(p => p.id === plant.id)) {
                            return prev;
                        }
                        return [plant, ...prev];
                    });
                    setToast({show: true, message: `New plant "${plant.name}" added!`});
                },
                onPlantUpdated: (plant) => {
                    console.log("Received plantUpdated:", plant);
                    setPlants((prev) => prev.map((p) => (p.id === plant.id ? plant : p)));
                    setAllPlants((prev) => prev.map((p) => (p.id === plant.id ? plant : p)));
                    setToast({show: true, message: `Plant "${plant.name}" updated!`});
                },
                onPlantDeleted: ({id}) => {
                    console.log("Received plantDeleted:", id);
                    setPlants((prev) => prev.filter((p) => p.id !== id));
                    setAllPlants((prev) => prev.filter((p) => p.id !== id));
                    setToast({show: true, message: `Plant deleted!`});
                },
            });
            return () => {
                removeListener();
                socketService.disconnect();
            };
        }
        connectAndListen().then(() => {
            console.log("Socket connection and listeners set up");
        });
        return () => {
            socketService.disconnect();
            console.log("Socket disconnected on cleanup");
        }
    }, [user]);


    const getDaysSinceWatering = (lastWatered: string) => {
        if (!lastWatered) return 'Unknown';
        const last = new Date(lastWatered);
        const now = new Date();
        return Math.floor((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
    };

    const handleTokenExpiration = async (err: unknown) => {
        if (err === 'TOKEN_EXPIRED') {
            console.log('[Auth]: Token expired, redirecting to login');
            await logout();
            navigate.push('/login', 'forward', 'replace');
            return true;
        }
        return false;
    };

    const handleInputChange = (e: CustomEvent) => {
        const target = e.target as HTMLInputElement | HTMLTextAreaElement;
        const name = target.name;
        const value =
            target.type === 'checkbox' ? (target as HTMLInputElement).checked
                : target.type === 'number' ? Number(target.value) : target.value;
        setFormData((prev) => ({...prev, [name]: value,}));
    };


    const getPlantImageInfo = (plant: Plant) => {
        let src: string;
        let isDefault = false;
        if (!plant.photoUrl) {
            src = DEFAULT_PLANT_PHOTO;
            isDefault = true;
        } else if (plant.photoUrl.startsWith('http') || plant.photoUrl.startsWith('data:') ||
            plant.photoUrl.startsWith('file:') || plant.photoUrl.startsWith('capacitor://')) {
            src = plant.photoUrl;
        } else {
            src = `${import.meta.env.VITE_API_URL}${plant.photoUrl}`;
        }
        return {src, isDefault};
    };

    const handleCreate = async () => {
        if (!user?.id) {
            setToast({show: true, message: 'User not authenticated!'});
            return;
        }
        let urlToSave = formData.photoUrl;
        if (photoData && isOnline) {
            try {
                const {photoUrl: url} = await plantApi.uploadPhoto(photoData);
                urlToSave = url;
            } catch (err) {
                console.log('Photo upload failed:', err);
                setToast({show: true, message: 'Photo upload failed!'});
            }
        } else if (photoPreview && !isOnline) {
            urlToSave = photoPreview;
        }

        const newPlantToAdd = {
            ...formData,
            photoUrl: urlToSave,
            localPhotoPath: localPhotoPath || undefined,
            ownerId: user!.id
        };
        let shouldHandleOffline = false;
        if (isOnline) {
            try {
                await plantApi.createPlant(newPlantToAdd);
                setShowCreateModal(false);
                setFormData({
                    name: '',
                    description: '',
                    wateringInterval: 3,
                    isRare: false,
                    lastWatered: new Date().toISOString().split('T')[0],
                    photoUrl: '',
                    latitude: null,
                    longitude: null,
                });
                setPhotoPreview('');
                setPhotoData(null);
                setLocalPhotoPath(null);
                setToast({show: true, message: 'Plant created successfully!'});
                return;
            } catch (err) {
                console.error(err);
                if (await handleTokenExpiration(err)) return;
                shouldHandleOffline = true;
            }
        } else {
            shouldHandleOffline = true;
        }

        if (shouldHandleOffline) {
            await offlineQueue.addQueueItem({type: "create", data: newPlantToAdd});
            const items = await offlineQueue.getAll<Plant>();
            setOfflineItems(items);
            const tempPlant: Plant = {
                ...newPlantToAdd,
                id: Date.now(),
                owner: user,
                createdAt: new Date().toISOString(),
            };
            setPlants((prev) => [tempPlant, ...prev]);
            setAllPlants((prev) => [tempPlant, ...prev]);
            setShowCreateModal(false);
            setPhotoPreview('');
            setPhotoData(null);
            setLocalPhotoPath(null);
            setFormData({
                name: '',
                description: '',
                wateringInterval: 3,
                isRare: false,
                lastWatered: new Date().toISOString().split('T')[0],
                photoUrl: '',
                latitude: null,
                longitude: null,
            });
            setToast({
                show: true, message: isOnline ? 'Saved offline. Plant will be created when back online!' :
                    'Offline. Plant will be created when back online!'
            });
        }
    };

    const handleUpdate = async () => {
        if (!selectedPlant) return;
        let urlToSave = formData.photoUrl;
        if (photoData && isOnline) {
            if (formData.photoUrl &&
                !formData.photoUrl.startsWith('data:') && formData.photoUrl.startsWith('/uploads/')) {
                try {
                    await plantApi.deletePhoto(formData.photoUrl);
                    console.log('Old photo deleted successfully:', formData.photoUrl);
                } catch (err) {
                    console.log('Failed to delete old photo (continuing with upload):', err);
                }
            }
            try {
                const {photoUrl: url} = await plantApi.uploadPhoto(photoData);
                urlToSave = url;
            } catch (err) {
                console.log('Photo upload failed:', err);
                setToast({show: true, message: 'Photo upload failed!'});
            }
        } else if (photoPreview && !isOnline) {
            urlToSave = photoPreview;
        }
        const updatedPlantData = {
            ...selectedPlant,
            ...formData,
            photoUrl: urlToSave,
            localPhotoPath: localPhotoPath || undefined,
        };

        if (isOnline) {
            try {
                await plantApi.updatePlant(updatedPlantData.id, updatedPlantData);
                setShowEditModal(false);
                setPhotoPreview('');
                setPhotoData(null);
                setLocalPhotoPath(null);
                setToast({show: true, message: 'Plant updated successfully!'});
                return;
            } catch (err) {
                console.error(err);
                if (await handleTokenExpiration(err)) return;
            }
        }

        await offlineQueue.addQueueItem({type: "update", data: updatedPlantData});
        const items = await offlineQueue.getAll<Plant>();
        setOfflineItems(items);
        setPlants((prev) => prev.map((p) => (p.id === updatedPlantData.id ? updatedPlantData as Plant : p)));
        setAllPlants((prev) => prev.map((p) => (p.id === updatedPlantData.id ? updatedPlantData as Plant : p)));
        setShowEditModal(false);
        setPhotoPreview('');
        setPhotoData(null);
        setLocalPhotoPath(null);
        setToast({
            show: true, message: isOnline ? 'Failed to update plant!' :
                'Offline. Plant will be updated when back online!'
        });
    };

    const handleDelete = async () => {
        if (!selectedPlant) return;
        try {
            await plantApi.deletePlant(selectedPlant.id);
            setShowEditModal(false);
            setToast({show: true, message: 'Plant deleted successfully!'});
        } catch (err) {
            console.error(err);
            if (await handleTokenExpiration(err)) return;
            setToast({show: true, message: 'Failed to delete plant!'});
        }
    };

    const handleLogout = async () => {
        try {
            await logout();
            console.log('User logged out successfully');
            socketService.disconnect();
            setToast({show: true, message: 'User logged out successfully'});
            navigate.push('/login', 'forward', "replace");

        } catch (err) {
            console.error("Logout failed", err);
            setToast({show: true, message: 'Failed to logout!'});
        }
    }

    const loadPlants = async (reset = false) => {
        try {
            if ((isLoadingMore || loading) && !reset) {
                console.log('[DEBUG] Already loading, skipping...', {isLoadingMore, loading});
                return;
            }

            const nextPage = reset ? 1 : pageRef.current + 1;
            console.log('[DEBUG] Requesting page', nextPage, 'reset:', reset);

            if (reset) {
                setLoading(true);
                setPlants([]);
                setHasMore(true);
                setPage(1);
            } else {
                setIsLoadingMore(true);
            }

            const response = await plantApi.getPlantsByUser(nextPage, pageSize);
            const {data, pagination} = response;
            const {total, page: sentPage, limit, totalPages} = pagination;

            console.log('[DEBUG] Received', data.length, 'plants for page', sentPage, '/', totalPages, 'total:', total, "limit :", limit);

            setHasMore(sentPage < totalPages);

            if (reset) {
                setPlants(data);
            } else {
                setPlants(prev => {
                    const ids = new Set(prev.map(p => String(p.id)));
                    const newOnes = data.filter(p => !ids.has(String(p.id)));
                    console.log('[DEBUG] Adding', newOnes.length, 'new plants. Total will be:', prev.length + newOnes.length);
                    return [...prev, ...newOnes];
                });
            }

            pageRef.current = sentPage;
            setPage(sentPage);
            console.log('[DEBUG] Page updated to', sentPage,
                ' hasMore:', sentPage < totalPages, ' Plants count:', reset ? data.length : plants.length + data.length);

            setError('');
        } catch (err) {
            console.error('[ERROR] Failed to load plants:', err);
            if (await handleTokenExpiration(err)) return;
            setError('Failed to load plants');
            setToast({show: true, message: 'Failed to load plants!'});
        } finally {
            setLoading(false);
            setIsLoadingMore(false);
            console.log('[DEBUG] Loading complete');
        }
    };

    const loadMore = async (ev: IonInfiniteScrollCustomEvent<void>): Promise<void> => {
        console.log('[DEBUG] loadMore triggered | hasMore:', hasMore, '| currentPage:', pageRef.current);
        const infiniteScroll = ev.target as HTMLIonInfiniteScrollElement | null;
        if (!infiniteScroll) return;

        if (!hasMore) {
            console.log('[DEBUG] No more pages, stopping infinite scroll');
            await infiniteScroll.complete();
            return;
        }

        await loadPlants(false);
        await infiniteScroll.complete();
    };

    useEffect(() => {
        loadPlants(true).then(() => {
            console.log("Initial plants load completed");
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const wasOffline = !prevIsOnlineRef.current;
        if (wasOffline && isOnline && user) {
            (async () => {
                console.log("[Sync] App is back online, reconnecting socket and processing offline queue");

                if (!socketService.isConnected()) {
                    await socketService.connect();
                    console.log("[Sync] Socket reconnected");
                }

                const pending = await offlineQueue.getAll<Plant>();
                if (pending.length > 0) {
                    setToast({show: true, message: 'Syncing offline changes...'});
                }
                let count = 0;
                for (let i = 0; i < pending.length; i++) {
                    const item = pending[i];
                    try {
                        if (item.type === "create") {
                            let photoUrlToUse = item.data.photoUrl;

                            if (item.data.localPhotoPath) {
                                try {
                                    const file = await Filesystem.readFile({
                                        directory: Directory.Data,
                                        path: item.data.localPhotoPath,
                                    });
                                    const base64Data = typeof file.data === 'string' ? file.data : '';
                                    const {photoUrl: uploadedUrl} = await plantApi.uploadPhoto(base64Data);
                                    photoUrlToUse = uploadedUrl;
                                } catch (uploadErr) {
                                    console.error('Failed to upload offline photo from FileSystem:', uploadErr);
                                }
                            }

                            const plantCreated = {
                                name: item.data.name,
                                description: item.data.description,
                                wateringInterval: item.data.wateringInterval,
                                isRare: item.data.isRare,
                                lastWatered: item.data.lastWatered,
                                ownerId: item.data.ownerId ?? user.id,
                                photoUrl: photoUrlToUse,
                                latitude: item.data.latitude,
                                longitude: item.data.longitude,
                            }
                            await plantApi.createPlant(plantCreated);
                        } else if (item.type === "update") {
                            let photoUrlToUse = item.data.photoUrl;

                            if (item.data.localPhotoPath) {
                                const currentPlant = allPlants.find(p => p.id === item.data.id);
                                if (currentPlant?.photoUrl &&
                                    !currentPlant.photoUrl.startsWith('data:') &&
                                    currentPlant.photoUrl.startsWith('/uploads/')) {
                                    try {
                                        await plantApi.deletePhoto(currentPlant.photoUrl);
                                        console.log('Old photo deleted during offline sync:', currentPlant.photoUrl);
                                    } catch (delErr) {
                                        console.log('Failed to delete old photo during offline sync:', delErr);
                                    }
                                }
                                try{
                                    const file = await Filesystem.readFile({
                                        directory: Directory.Data,
                                        path: item.data.localPhotoPath,
                                    });
                                    const base64Data = typeof file.data === 'string' ? file.data : '';
                                    const {photoUrl: uploadedUrl} = await plantApi.uploadPhoto(base64Data);
                                    photoUrlToUse = uploadedUrl;
                                } catch (uploadErr) {
                                    console.error('Failed to upload offline photo from FileSystem:', uploadErr);
                                }
                            }

                            await plantApi.updatePlant(item.data.id, {...item.data, photoUrl: photoUrlToUse});
                        }
                        await offlineQueue.removeQueueItem<Plant>(i);
                        count++;
                    } catch (err) {
                        console.error(`Failed to sync offline ${item.type} for plant "${item.data.name}":`, err);
                    }
                }
                if (count > 0) {
                    setToast({show: true, message: `Synced ${count} offline ${count === 1 ? 'item' : 'items'}`});

                    await loadPlants(true);
                    await handleAllPlantsLoaded();
                }
                const items = await offlineQueue.getAll<Plant>();
                setOfflineItems(items);
            })();
        }
        prevIsOnlineRef.current = isOnline;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOnline, user]);

    const getFilteredPlantsList = () => {
        let filtered = searchText.trim() ? [...allPlants] : [...plants];

        if (searchText.trim()) {
            const lower = searchText.toLowerCase();
            filtered = filtered.filter(p =>
                p.name.toLowerCase().includes(lower) ||
                p.description.toLowerCase().includes(lower)
            );
        }

        if (showRareOnly) {
            filtered = filtered.filter(p => p.isRare);
        }

        if (showNeedsWatering) {
            filtered = filtered.filter(p => {
                const daysSince = getDaysSinceWatering(p.lastWatered);
                return typeof daysSince === 'number' && daysSince >= p.wateringInterval;
            });
        }

        return filtered;
    };

    const initLocationMap = async () => {
        try {
            const position = await Geolocation.getCurrentPosition();
            const centerLat = formData.latitude ?? position.coords.latitude;
            const centerLng = formData.longitude ?? position.coords.longitude;

            const mapElement = document.getElementById('select-location-map') as HTMLElement;
            if (!mapElement) {
                console.warn('Map element not found');
                return;
            }

            const myMap = await GoogleMap.create({
                id: 'select-location-map-id',
                element: mapElement,
                apiKey: import.meta.env.VITE_GOOGLE_MAPS_KEY,
                config: {
                    center: {lat: centerLat, lng: centerLng},
                    zoom: 14,
                },
            });

            mapRef.current = myMap;
            if (formData.latitude && formData.longitude) {
                markerIdRef.current = await myMap.addMarker({
                    coordinate: {
                        lat: formData.latitude,
                        lng: formData.longitude,
                    },
                    title: 'Plant location',
                });
                setTempCoords({lat: formData.latitude, lng: formData.longitude});
            }
            await myMap.setOnMapClickListener(async (event: MapClickCallbackData) => {
                const lat = event.latitude;
                const lng = event.longitude;
                setTempCoords({lat, lng});

                if (markerIdRef.current) {
                    await myMap.removeMarker(markerIdRef.current);
                }
                markerIdRef.current = await myMap.addMarker({
                    coordinate: {lat, lng},
                    title: 'Selected location',
                });
            });
        } catch (err) {
            console.error('Error initializing map:', err);
            setToast({show: true, message: 'Failed to load map!'});
        }
    }

    const destroyLocationMap = async () => {
        if (mapRef.current) {
            await mapRef.current.destroy();
            mapRef.current = null;
        }
    };

    const handleTakePhoto = async () => {
        try {
            const image = await Camera.getPhoto({
                quality: 80,
                allowEditing: false,
                resultType: CameraResultType.Base64,
                source: CameraSource.Camera
            });

            if (!image || !image.base64String) {
                setToast({show: true, message: 'No photo captured'});
                return;
            }
            const compressedBase64 = await compressImage(image.base64String, 3000, 3000, 0.6);
            const dataUrl = `data:image/jpeg;base64,${compressedBase64}`;
            const fileName = `${Date.now()}.jpeg`;

            await Filesystem.writeFile({
                path: fileName,
                data: compressedBase64,
                directory: Directory.Data,
            });

            setPhotoPreview(dataUrl);
            setLocalPhotoPath(fileName);
            if (isOnline) {
                setPhotoData(compressedBase64);
            } else {
                setPhotoData(null);
            }
            setToast({show: true, message: 'Photo captured and compressed!'});
        } catch (err) {
            console.error('Error taking photo:', err);
            setToast({show: true, message: 'Failed to take photo!'});
        }
    };


    const handlePickPhoto = async () => {
        try {
            const image = await Camera.getPhoto({
                quality: 80,
                allowEditing: false,
                resultType: CameraResultType.Base64,
                source: CameraSource.Photos,
            });

            if (!image || !image.base64String) {
                setToast({show: true, message: 'No photo selected'});
                return;
            }

            const compressedBase64 = await compressImage(image.base64String, 3000, 3000, 0.6);
            const dataUrl = `data:image/jpeg;base64,${compressedBase64}`;
            const fileName = `${Date.now()}.jpeg`;

            await Filesystem.writeFile({
                path: fileName,
                data: compressedBase64,
                directory: Directory.Data,
            });

            setPhotoPreview(dataUrl);
            setLocalPhotoPath(fileName);
            if (isOnline) {
                setPhotoData(compressedBase64);
            } else {
                setPhotoData(null);
            }
            setToast({show: true, message: 'Photo selected and compressed!'});
        } catch (err) {
            console.error('Error pick photo:', err);
            setToast({show: true, message: 'Failed to pick photo!'});
        }
    };

    return (
        <IonPage>
            <IonHeader>
                <IonToolbar color="warning">
                    <div className="toolbar-centered">
                        <IonTitle className="toolbar-title">My Plants</IonTitle>
                        <IonChip color={isOnline ? "success" : "danger"} style={{marginLeft: '10px'}}>
                            <IonIcon icon={isOnline ? cloudDoneOutline : cloudOfflineOutline}/>
                            <IonLabel>{isOnline ? "Online" : "Offline"}</IonLabel>
                        </IonChip>
                        <div className="searchbar-animated">
                            <IonSearchbar
                                placeholder="Search plants..."
                                value={searchText}
                                onIonInput={(e) => setSearchText(e.detail.value!)}
                                debounce={300}
                                color="light"
                            />
                        </div>
                        <IonButton fill="clear" color="light" onClick={() => navigate.push('/map', 'forward')}>
                            <IonIcon slot="icon-only" icon={mapOutline}/>
                        </IonButton>
                        <IonButton fill="clear" color="light" onClick={handleLogout}>
                            <IonIcon slot="icon-only" icon={logOutOutline}/>
                        </IonButton>
                    </div>
                </IonToolbar>
                <IonToolbar color="light">
                    <div style={{
                        display: 'flex',
                        gap: '10px',
                        padding: '5px 10px',
                        flexWrap: 'wrap',
                        alignItems: 'center'
                    }}>
                        <IonLabel style={{fontWeight: 'bold', marginRight: '10px'}}>Filters:</IonLabel>
                        <IonItem lines="none" style={{flex: 'none'}}>
                            <IonCheckbox
                                checked={showRareOnly}
                                onIonChange={(e) => setShowRareOnly(e.detail.checked)}
                            />
                            <IonLabel style={{marginLeft: '5px'}}>Rare Only</IonLabel>
                        </IonItem>
                        <IonItem lines="none" style={{flex: 'none'}}>
                            <IonCheckbox
                                checked={showNeedsWatering}
                                onIonChange={(e) => setShowNeedsWatering(e.detail.checked)}
                            />
                            <IonLabel style={{marginLeft: '5px'}}>Needs Watering</IonLabel>
                        </IonItem>
                    </div>
                </IonToolbar>
            </IonHeader>
            <IonContent fullscreen>
                {!isOnline && offlineItems.length > 0 && (
                    <IonCard color="warning" style={{margin: '10px'}}>
                        <div style={{padding: '15px'}}>
                            <h3 style={{margin: '0 0 10px 0'}}>
                                <IonIcon icon={cloudOfflineOutline} style={{marginRight: '8px'}}/>
                                Offline Modifications ({offlineItems.length})
                            </h3>
                            <IonList>
                                {offlineItems.map((item, index) => (
                                    <IonItem key={index} lines="full" color="light">
                                        <IonLabel>
                                            <h4 style={{fontWeight: 'bold'}}>
                                                {item.type === 'create' ? 'Create' : 'Update'}: {item.data.name}
                                            </h4>
                                            <p>{item.data.description}</p>
                                            <p style={{fontSize: '12px', color: '#666'}}>
                                                Will sync when back online
                                            </p>
                                        </IonLabel>
                                        <IonBadge color={item.type === 'create' ? 'success' : 'primary'} slot="end">
                                            {item.type}
                                        </IonBadge>
                                    </IonItem>
                                ))}
                            </IonList>
                        </div>
                    </IonCard>
                )}
                <IonRefresher slot="fixed" onIonRefresh={async (event) => {
                    await loadPlants(true);
                    event.detail.complete();
                }}>
                    <IonRefresherContent>
                    </IonRefresherContent>
                </IonRefresher>

                {loading && plants.length === 0 && (
                    <div className="loading-container">
                        <IonSpinner name="crescent"/>
                    </div>
                )}

                {loadingAllPlants && (
                    <div className="loading-container">
                        <IonSpinner name="crescent"/>
                    </div>
                )}

                {error && (
                    <div className="error-container">
                        <p>{error}</p>
                        <IonButton onClick={(() => loadPlants(true))}>Retry</IonButton>
                    </div>
                )}

                {!loading && !error && (
                    <>
                        <IonList>
                            {plants.length === 0 ? (
                                <div className="empty-state">
                                    <h2>No plants yet</h2>
                                    <p>Add your first plant to get started</p>
                                </div>
                            ) : (
                                <>
                                    {getFilteredPlantsList().map((plant, index) => {
                                        const daysSince = getDaysSinceWatering(plant.lastWatered);
                                        return (
                                            <IonItem
                                                key={plant.id}
                                                button
                                                className={`animate-card-enter animate-delay-${Math.min(index % 5 + 1, 5)}`}
                                                onClick={() => {
                                                    setSelectedPlant(plant);
                                                    setFormData({
                                                        name: plant.name,
                                                        description: plant.description,
                                                        wateringInterval: plant.wateringInterval,
                                                        isRare: plant.isRare,
                                                        lastWatered: plant.lastWatered || '',
                                                        photoUrl: plant.photoUrl || '',
                                                        latitude: plant.latitude ?? null,
                                                        longitude: plant.longitude ?? null,
                                                    });
                                                    setPhotoPreview('');
                                                    setPhotoData(null);
                                                    setLocalPhotoPath(null);
                                                    setShowEditModal(true);
                                                }}>
                                                {(() => {
                                                    const {src, isDefault} = getPlantImageInfo(plant);
                                                    return (
                                                        <div style={{position: 'relative'}}>
                                                            <img src={src} alt={plant.name}
                                                                 className="plant-image"
                                                                 style={{objectFit: 'contain'}}/>
                                                            {isDefault && (
                                                                <IonChip
                                                                    color="medium"
                                                                    style={{
                                                                        position: 'absolute', bottom: 8,
                                                                        right: 8, opacity: 0.9, fontSize: '11px',
                                                                    }}>
                                                                    No photo
                                                                </IonChip>
                                                            )}
                                                        </div>
                                                    );
                                                })()}

                                                <IonLabel>
                                                    <IonIcon icon={leafOutline} slot="start"
                                                             color={plant.isRare ? "warning" : "success"}
                                                             style={{fontSize: '32px'}}/>
                                                    <h2>
                                                        {plant.name}{' '}
                                                        {plant.isRare && (
                                                            <IonBadge color="warning" style={{marginLeft: 8}}>
                                                                Rare
                                                            </IonBadge>
                                                        )}
                                                    </h2>
                                                    <p>{plant.description}</p>
                                                    <div className="watering-info">
                                                        <IonIcon icon={water}/>
                                                        <span>Last watered {daysSince} days ago</span>
                                                    </div>
                                                </IonLabel>
                                            </IonItem>
                                        );
                                    })}
                                </>
                            )}
                        </IonList>

                        <IonInfiniteScroll threshold="200px" onIonInfinite={loadMore}>
                            <IonInfiniteScrollContent
                                loadingSpinner="bubbles"
                                loadingText="Loading more plants...">
                            </IonInfiniteScrollContent>
                        </IonInfiniteScroll>


                        {!hasMore && plants.length > 0 && !searchText.trim() && (
                            <div style={{textAlign: 'center', padding: '20px', color: 'whitesmoke'}}>
                                <p>All plants loaded ({plants.length} total)</p>
                            </div>
                        )}
                    </>

                )}

                <IonModal
                    isOpen={showCreateModal}
                    onDidDismiss={() => {
                        setShowCreateModal(false);
                        setPhotoPreview('');
                        setPhotoData(null);
                        setLocalPhotoPath(null);
                    }} enterAnimation={modalEnterAnimation} leaveAnimation={modalLeaveAnimation}>
                    <IonHeader>
                        <IonToolbar>
                            <IonTitle>Add Plant</IonTitle>
                            <IonButtons slot="end">
                                <IonButton onClick={() => {
                                    setShowCreateModal(false);
                                    setPhotoPreview('');
                                    setPhotoData(null);
                                    setLocalPhotoPath(null);
                                }}>Close</IonButton>
                            </IonButtons>
                        </IonToolbar>
                    </IonHeader>
                    <IonContent className="ion-padding">
                        <IonInput
                            label="Name *"
                            name="name"
                            value={formData.name}
                            onIonInput={handleInputChange}
                            placeholder="Enter plant name"/>
                        <IonTextarea
                            label="Description"
                            name="description"
                            value={formData.description}
                            onIonInput={handleInputChange}
                            placeholder="Describe your plant"
                            rows={3}/>
                        <IonInput
                            label="Watering Interval (days) *"
                            name="wateringInterval"
                            type="number"
                            value={formData.wateringInterval}
                            onIonInput={handleInputChange}
                            min="1"/>
                        <IonItem>
                            <IonLabel>Is Rare?</IonLabel>
                            <IonCheckbox
                                name="isRare"
                                checked={formData.isRare}
                                onIonChange={(e) =>
                                    setFormData((prev) => ({...prev, isRare: e.detail.checked}))}/>
                        </IonItem>
                        <IonInput
                            label="Last Watered *"
                            name="lastWatered"
                            type="date"
                            value={formData.lastWatered}
                            onIonInput={handleInputChange}/>

                        <div style={{marginTop: '20px'}}>
                            <IonLabel style={{fontWeight: 'bold', display: 'block', marginBottom: '10px'}}>
                                Plant Photo
                            </IonLabel>

                            {photoPreview && (
                                <div style={{marginBottom: '10px'}}>
                                    <img
                                        src={photoPreview}
                                        alt="Preview"
                                        style={{
                                            width: '100%',
                                            maxHeight: '300px',
                                            objectFit: 'contain',
                                            borderRadius: '8px',
                                        }}
                                    />
                                </div>
                            )}

                            {!photoPreview && (
                                <div style={{marginBottom: '10px', textAlign: 'center'}}>
                                    <img
                                        src={DEFAULT_PLANT_PHOTO}
                                        alt="No photo"
                                        style={{
                                            width: '100%', maxHeight: '200px', objectFit: 'contain',
                                            borderRadius: '8px',
                                            opacity: 0.7,
                                        }}/>
                                    <p style={{fontSize: '12px', marginTop: '4px', color: '#999'}}>
                                        No photo added yet
                                    </p>
                                </div>
                            )}
                            <div style={{display: 'flex', gap: '10px'}}>
                                <IonButton expand="block" onClick={handleTakePhoto} style={{flex: 1}}>
                                    <IonIcon slot="start" icon={camera}/>
                                    Take Photo
                                </IonButton>
                                <IonButton expand="block" onClick={handlePickPhoto} style={{flex: 1}}>
                                    <IonIcon slot="start" icon={image}/>
                                    Pick Photo
                                </IonButton>
                            </div>
                        </div>
                        <IonButton expand="block" color="tertiary"
                                   onClick={() => {
                                       setTempCoords(
                                           formData.latitude && formData.longitude
                                               ? {lat: formData.latitude, lng: formData.longitude}
                                               : null
                                       );
                                       setShowLocationModal(true);
                                   }} style={{marginTop: '16px'}}>
                            <IonIcon slot="start" icon={mapOutline}/>
                            Set location on map
                        </IonButton>
                        <IonButton
                            expand="block"
                            onClick={handleCreate}
                            disabled={!formData.name || !formData.wateringInterval}
                            style={{marginTop: '16px'}}>Create
                        </IonButton>
                    </IonContent>
                </IonModal>

                <IonModal isOpen={showEditModal} onDidDismiss={() => {
                    setShowEditModal(false);
                    setPhotoPreview('');
                    setPhotoData(null);
                    setLocalPhotoPath(null);
                }}
                          enterAnimation={modalEnterAnimation}
                          leaveAnimation={modalLeaveAnimation}>
                    <IonHeader>
                        <IonToolbar>
                            <IonTitle>Edit Plant</IonTitle>
                            <IonButtons slot="end">
                                <IonButton onClick={() => {
                                    setShowEditModal(false);
                                    setPhotoPreview('');
                                    setPhotoData(null);
                                    setLocalPhotoPath(null);
                                }}>Close</IonButton>
                            </IonButtons>
                        </IonToolbar>
                    </IonHeader>
                    <IonContent className="ion-padding">
                        <IonInput label="Name" name="name"
                                  value={formData.name}
                                  onIonInput={handleInputChange}/>
                        <IonTextarea
                            label="Description"
                            name="description"
                            value={formData.description}
                            onIonInput={handleInputChange}
                            rows={3}/>
                        <IonInput
                            label="Watering Interval (days)"
                            name="wateringInterval"
                            type="number"
                            value={formData.wateringInterval}
                            onIonInput={handleInputChange}
                            min="1"/>
                        <IonItem>
                            <IonLabel>Is Rare?</IonLabel>
                            <IonCheckbox
                                name="isRare"
                                checked={formData.isRare}
                                onIonChange={(e) => setFormData((prev) => ({...prev, isRare: e.detail.checked}))}/>
                        </IonItem>
                        <IonInput
                            label="Last Watered"
                            name="lastWatered"
                            type="date"
                            value={formData.lastWatered}
                            onIonInput={handleInputChange}/>
                        <div style={{marginTop: '20px'}}>
                            <IonLabel style={{fontWeight: 'bold', display: 'block', marginBottom: '10px'}}>
                                Plant Photo
                            </IonLabel>

                            {photoPreview && (
                                <div style={{marginBottom: '10px'}}>
                                    <img
                                        src={photoPreview}
                                        alt="New photo preview"
                                        style={{
                                            width: '100%',
                                            maxHeight: '300px',
                                            objectFit: 'contain',
                                            borderRadius: '8px'
                                        }}/>
                                    <p style={{fontSize: '12px', marginTop: '4px', color: '#666', textAlign: 'center'}}>
                                        New photo (not saved yet)
                                    </p>
                                </div>
                            )}

                            {!photoPreview && formData.photoUrl && selectedPlant && (
                                <div style={{marginBottom: '10px'}}>
                                    <img
                                        src={getPlantImageInfo({
                                            ...selectedPlant,
                                            photoUrl: formData.photoUrl
                                        } as Plant).src}
                                        alt="Current photo"
                                        style={{
                                            width: '100%', maxHeight: '300px',
                                            objectFit: 'contain', borderRadius: '8px',
                                        }}/>
                                    <p style={{fontSize: '12px', marginTop: '4px', color: '#666', textAlign: 'center'}}>
                                        Current photo
                                    </p>
                                </div>
                            )}

                            {!photoPreview && !formData.photoUrl && (
                                <div style={{marginBottom: '10px', textAlign: 'center'}}>
                                    <img
                                        src={DEFAULT_PLANT_PHOTO}
                                        alt="No photo"
                                        style={{
                                            width: '100%',
                                            maxHeight: '200px', objectFit: 'contain',
                                            borderRadius: '8px', opacity: 0.7,
                                        }}/>
                                    <p style={{fontSize: '12px', marginTop: '4px', color: '#999'}}>
                                        No photo
                                    </p>
                                </div>
                            )}

                            <div style={{display: 'flex', gap: '10px'}}>
                                <IonButton
                                    expand="block"
                                    onClick={handleTakePhoto}
                                    style={{flex: 1}}>
                                    <IonIcon slot="start" icon={camera}/>
                                    Take Photo
                                </IonButton>
                                <IonButton
                                    expand="block"
                                    onClick={handlePickPhoto}
                                    style={{flex: 1}}>
                                    <IonIcon slot="start" icon={image}/>
                                    Pick Photo
                                </IonButton>
                            </div>
                        </div>
                        <IonButton
                            expand="block"
                            color="tertiary"
                            onClick={() => {
                                setTempCoords(
                                    formData.latitude && formData.longitude
                                        ? {lat: formData.latitude, lng: formData.longitude}
                                        : null
                                );
                                setShowLocationModal(true);
                            }}
                            style={{marginTop: '16px'}}>
                            <IonIcon slot="start" icon={mapOutline}/>
                            Set location on map
                        </IonButton>
                        <IonButton
                            expand="block"
                            color="success"
                            onClick={handleUpdate}
                            style={{marginTop: '16px'}}>Update
                        </IonButton>
                        <IonButton
                            expand="block"
                            color="danger"
                            onClick={handleDelete}
                            style={{marginTop: '8px'}}>
                            Delete Plant
                        </IonButton>
                    </IonContent>
                </IonModal>
                <IonModal isOpen={showLocationModal}
                          onDidPresent={initLocationMap} onDidDismiss={async () => {
                    setShowLocationModal(false);
                    await destroyLocationMap();
                }}>
                    <IonHeader>
                        <IonToolbar>
                            <IonTitle>Select Plant Location</IonTitle>
                            <IonButtons slot="end">
                                <IonButton
                                    onClick={async () => {
                                        setShowLocationModal(false);
                                        await destroyLocationMap();
                                    }}>
                                    Close
                                </IonButton>
                            </IonButtons>
                        </IonToolbar>
                    </IonHeader>
                    <IonContent className="ion-padding">
                        <div id="select-location-map"
                             style={{width: '100%', height: '60vh', borderRadius: '12px', overflow: 'hidden'}}/>

                        <IonButton
                            expand="block"
                            color="success"
                            disabled={!tempCoords}
                            style={{marginTop: '16px'}}
                            onClick={async () => {
                                if (tempCoords) {
                                    setFormData((prev) => ({
                                        ...prev,
                                        latitude: tempCoords.lat,
                                        longitude: tempCoords.lng,
                                    }));
                                }
                                setShowLocationModal(false);
                                await destroyLocationMap();
                                setToast({show: true, message: 'Location selected!'});
                            }}
                        >
                            Use this location
                        </IonButton>

                        {formData.latitude && formData.longitude && (
                            <p style={{marginTop: '10px', fontSize: '14px'}}>
                                Current location: {formData.latitude.toFixed(4)}, {formData.longitude.toFixed(4)}
                            </p>
                        )}
                    </IonContent>
                </IonModal>

                <IonFab vertical="bottom" horizontal="end" slot="fixed">
                    <IonFabButton onClick={() => {
                        setPhotoPreview('');
                        setPhotoData(null);
                        setFormData({
                            name: '',
                            description: '',
                            wateringInterval: 3,
                            isRare: false,
                            lastWatered: new Date().toISOString().split('T')[0],
                            photoUrl: '',
                            latitude: null,
                            longitude: null,
                        });
                        setShowCreateModal(true);
                    }} className="animate-bounce-in">
                        <IonIcon icon={add}/>
                    </IonFabButton>
                </IonFab>

                <IonToast isOpen={toast.show} message={toast.message} duration={2500}
                          onDidDismiss={() => setToast({show: false, message: ''})}/>
            </IonContent>

        </IonPage>
    );
};

export default PlantList;