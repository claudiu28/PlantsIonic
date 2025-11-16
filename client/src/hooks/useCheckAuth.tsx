import {useIonRouter} from "@ionic/react";
import {useEffect} from "react";
import {Preferences} from "@capacitor/preferences";

export const useCheckAuth = () => {
    const router = useIonRouter();

    useEffect(() => {
        (async () => {
            const {value: token} = await Preferences.get({key: 'tokenIonic'});

            if (token) {
                console.log("[Auth]: User authenticated, redirecting to /home");
                router.push('/home', 'forward', 'replace');
            } else {
                console.log("[Auth]: User not authenticated, staying on login page");
            }
        })();
    }, [router]);
};