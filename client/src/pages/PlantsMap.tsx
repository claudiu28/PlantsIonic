import React, {useEffect, useRef, useState} from 'react';
import {
    IonButtons,
    IonButton,
    IonContent,
    IonHeader,
    IonIcon,
    IonPage,
    IonTitle,
    IonToolbar,
    IonSpinner,
    IonToast,
} from '@ionic/react';
import {arrowBack} from 'ionicons/icons';
import {useIonRouter} from '@ionic/react';
import {GoogleMap} from '@capacitor/google-maps';
import {Geolocation} from '@capacitor/geolocation';
import {plantApi} from '../services/PlantsAPI';
import {Plant} from '../types/Plant';

const PlantsMap: React.FC = () => {
    const router = useIonRouter();
    const mapRef = useRef<GoogleMap | null>(null);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<{ show: boolean; message: string }>({show: false, message: '',});

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                const all = await plantApi.getPlantsAll();
                await initMap(all);
            } catch (err) {
                console.error('Error loading plants for map:', err);
                setToast({show: true, message: 'Failed to load plants for map!'});
            } finally {
                setLoading(false);
            }
        };
        load().then(() => console.log('loaded all plants for map'));

        return () => {
            if (mapRef.current) {
                mapRef.current.destroy().then();
                mapRef.current = null;
            }
        };
    }, []);

    const initMap = async (plantsList: Plant[]) => {
        try {
            const position = await Geolocation.getCurrentPosition();
            const mapElement = document.getElementById('plants-map') as HTMLElement;
            if (!mapElement) {
                console.warn('Map element not found');
                return;
            }
            const map = await GoogleMap.create({
                id: 'plants-map-id',
                element: mapElement,
                apiKey: import.meta.env.VITE_GOOGLE_MAPS_KEY,
                config: {
                    center: {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                    },
                    zoom: 6,
                },
            });

            mapRef.current = map;

            for (const plant of plantsList) {
                if (plant.latitude && plant.longitude) {
                    await map.addMarker({
                        coordinate: {lat: plant.latitude, lng: plant.longitude,},
                        title: plant.name,
                    });
                }
            }
        } catch (err) {
            console.error('Error initializing plants map:', err);
            setToast({show: true, message: 'Failed to initialize map!'});
        }
    };

    return (
        <IonPage>
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="start">
                        <IonButton onClick={() => router.goBack()}>
                            <IonIcon slot="icon-only" icon={arrowBack}/>
                        </IonButton>
                    </IonButtons>
                    <IonTitle>Plants Map</IonTitle>
                </IonToolbar>
            </IonHeader>

            <IonContent fullscreen>
                {loading && (
                    <div
                        style={{
                            height: '100%',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}>
                        <IonSpinner name="crescent"/>
                    </div>
                )}

                <div id="plants-map" style={{width: '100%', height: '100%'}}/>

                <IonToast isOpen={toast.show} message={toast.message} duration={2500}
                          onDidDismiss={() => setToast({show: false, message: ''})}/>
            </IonContent>
        </IonPage>
    );
};

export default PlantsMap;
