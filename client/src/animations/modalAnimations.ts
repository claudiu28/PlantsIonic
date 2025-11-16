import {createAnimation, Animation} from '@ionic/react';

export const modalEnterAnimation = (baseElement: HTMLElement): Animation => {
    const root = baseElement.shadowRoot;
    const wrapper = root?.querySelector('.modal-wrapper');
    const wrapperAnimation = createAnimation()
        .addElement(wrapper!).keyframes([{offset: 0, opacity: '0', transform: 'translateY(100%) scale(0.95)'},
            {offset: 0.5, opacity: '0.5', transform: 'translateY(50%) scale(0.97)'},
            {offset: 1, opacity: '1', transform: 'translateY(0) scale(1)'}
        ]).duration(500).easing('cubic-bezier(0.36, 0.66, 0.04, 1)');
    return createAnimation().addElement(baseElement).easing('ease-out').duration(500).addAnimation(wrapperAnimation);
};

export const modalLeaveAnimation = (baseElement: HTMLElement): Animation => {
    const root = baseElement.shadowRoot;
    const wrapper = root?.querySelector('.modal-wrapper');
    const wrapperAnimation = createAnimation()
        .addElement(wrapper!).keyframes([{offset: 0, opacity: '1', transform: 'translateY(0) scale(1)'},
            {offset: 0.5, opacity: '0.5', transform: 'translateY(50%) scale(0.97)'},
            {offset: 1, opacity: '0', transform: 'translateY(100%) scale(0.95)'}])
        .duration(400).easing('cubic-bezier(0.47, 0, 0.745, 0.715)');
    return createAnimation().addElement(baseElement).easing('ease-in').duration(400).addAnimation(wrapperAnimation);
};

export const squeezeAnimation = (element: HTMLElement): Animation => {
    return createAnimation().addElement(element).duration(600).keyframes([
        {offset: 0, transform: 'scale(1, 1)'},
        {offset: 0.25, transform: 'scale(0.95, 1.05)'},
        {offset: 0.5, transform: 'scale(1.05, 0.95)'},
        {offset: 0.75, transform: 'scale(0.97, 1.03)'},
        {offset: 1, transform: 'scale(1, 1)'}]).easing('ease-in-out');
};

