import React, {useState, useRef} from 'react';
import {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonText,
    IonLoading,
    IonAlert,
} from '@ionic/react';
import {useAuth} from "../hooks/useAuth";
import {useIonRouter} from '@ionic/react';
import {useCheckAuth} from "../hooks/useCheckAuth";
import {squeezeAnimation} from '../animations/modalAnimations';

const FormLogin: React.FC = () => {

    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const {login} = useAuth();
    const navigate = useIonRouter();
    const formRef = useRef<HTMLFormElement>(null);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            console.log("[Auth]: Login attempt for", identifier);
            setLoading(true);
            await login(identifier, password);
            console.log("[Auth]: Login with success");
            navigate.push('/home', 'forward', "replace");
        } catch {
            console.log("[Auth]: Login failed");
            setError('Invalid email or password. Please try again.');
            if (formRef.current) {
                const animation = squeezeAnimation(formRef.current);
                await animation.play();
            }
        } finally {
            setLoading(false);
        }
    };
    useCheckAuth();
    return (
        <IonPage>
            <IonHeader>
                <IonToolbar>
                    <IonTitle>Log In</IonTitle>
                </IonToolbar>
            </IonHeader>

            <IonContent className="ion-padding">
                <form ref={formRef} onSubmit={handleLogin}>
                    <IonItem>
                        <IonLabel position="stacked">Email</IonLabel>
                        <IonInput
                            value={identifier}
                            onIonChange={(e) => setIdentifier(e.detail.value!)}
                            placeholder="ex: user@example.com"
                            required
                        />
                    </IonItem>

                    <IonItem>
                        <IonLabel position="stacked">Password</IonLabel>
                        <IonInput type="password" value={password} placeholder="Enter password" required
                                  onIonChange={(e) => setPassword(e.detail.value!)}/>
                    </IonItem>

                    {error && (
                        <IonText color="danger">
                            <p style={{marginTop: '8px'}}>{error}</p>
                        </IonText>
                    )}

                    <IonButton expand="block" type="submit" className="ion-margin-top" disabled={loading}>
                        Connect
                    </IonButton>
                </form>

                <IonLoading isOpen={loading} message="We find your data..."/>
                <IonAlert isOpen={!!error} onDidDismiss={() => setError('')}
                          header="Eroare" message={error} buttons={['OK']}/>
            </IonContent>
        </IonPage>
    );
};

export default FormLogin;
