(() => {
    const glasses = Array.from(document.querySelectorAll('[data-liquid-glass]'));
    if (glasses.length === 0) {
        return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
    let currentX = 28;
    let currentY = -8;
    let targetX = currentX;
    let targetY = currentY;
    let lightFrame;
    const finePointer = window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
    let lastPointer;

    const viewportRect = () => ({
        left: window.visualViewport?.offsetLeft ?? 0,
        top: window.visualViewport?.offsetTop ?? 0,
        width: window.visualViewport?.width ?? window.innerWidth,
        height: window.visualViewport?.height ?? window.innerHeight
    });

    const applyLight = () => {
        const viewport = viewportRect();
        const sourceX = viewport.left + viewport.width * currentX / 100;
        const sourceY = viewport.top + viewport.height * currentY / 100;

        glasses.forEach((glass) => {
            const rect = glass.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) {
                return;
            }

            const localX = clamp((sourceX - rect.left) / rect.width * 100, -35, 135);
            const localY = clamp((sourceY - rect.top) / rect.height * 100, -45, 145);
            const shadowX = clamp((50 - localX) * 0.1, -14, 14);
            const shadowY = clamp((50 - localY) * 0.1, -14, 14);
            const rimAngle = Math.atan2(localY - 50, localX - 50) * (180 / Math.PI) + 90;

            glass.style.setProperty('--light-x', `${localX}%`);
            glass.style.setProperty('--light-y', `${localY}%`);
            glass.style.setProperty('--shadow-x', `${shadowX}px`);
            glass.style.setProperty('--shadow-y', `${shadowY}px`);
            glass.style.setProperty('--rim-angle', `${rimAngle}deg`);
        });
    };

    const animateLight = () => {
        currentX += (targetX - currentX) * 0.18;
        currentY += (targetY - currentY) * 0.18;
        applyLight();

        if (Math.abs(targetX - currentX) > 0.1 || Math.abs(targetY - currentY) > 0.1) {
            lightFrame = window.requestAnimationFrame(animateLight);
            return;
        }

        currentX = targetX;
        currentY = targetY;
        applyLight();
        lightFrame = undefined;
    };

    const setLightTarget = (x, y) => {
        targetX = clamp(x, -10, 110);
        targetY = clamp(y, -20, 120);

        if (reducedMotion.matches) {
            window.cancelAnimationFrame(lightFrame);
            lightFrame = undefined;
            currentX = targetX;
            currentY = targetY;
            applyLight();
            return;
        }

        if (lightFrame === undefined) {
            lightFrame = window.requestAnimationFrame(animateLight);
        }
    };

    const setLightFromCoordinates = (clientX, clientY) => {
        const viewport = viewportRect();
        if (viewport.width <= 0 || viewport.height <= 0) {
            return;
        }

        setLightTarget(
            (clientX - viewport.left) / viewport.width * 100,
            (clientY - viewport.top) / viewport.height * 100
        );
    };

    const setLightFromPointer = (event) => {
        if (event.pointerType === 'touch') {
            return;
        }

        lastPointer = { x: event.clientX, y: event.clientY };
        setLightFromCoordinates(lastPointer.x, lastPointer.y);
    };

    const resetAmbientLight = () => {
        lastPointer = undefined;
        setLightTarget(28, -8);
    };

    const refreshPointerLight = () => {
        if (lastPointer) {
            setLightFromCoordinates(lastPointer.x, lastPointer.y);
            return;
        }

        applyLight();
    };

    const handlePointerExit = (event) => {
        if (event.pointerType !== 'touch' && !event.relatedTarget) {
            resetAmbientLight();
        }
    };

    const handleVisibilityChange = () => {
        if (document.hidden) {
            resetAmbientLight();
        }
    };

    const updatePointerListeners = () => {
        window.removeEventListener('pointermove', setLightFromPointer);
        window.removeEventListener('pointerout', handlePointerExit);
        window.removeEventListener('blur', resetAmbientLight);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        if (finePointer.matches) {
            window.addEventListener('pointermove', setLightFromPointer, { passive: true });
            window.addEventListener('pointerout', handlePointerExit, { passive: true });
            window.addEventListener('blur', resetAmbientLight);
            document.addEventListener('visibilitychange', handleVisibilityChange);
        }
        resetAmbientLight();
    };

    document.addEventListener('scroll', applyLight, { passive: true, capture: true });
    window.addEventListener('resize', refreshPointerLight, { passive: true });
    window.visualViewport?.addEventListener('scroll', refreshPointerLight, { passive: true });
    window.visualViewport?.addEventListener('resize', refreshPointerLight, { passive: true });
    reducedMotion.addEventListener('change', () => setLightTarget(targetX, targetY));
    finePointer.addEventListener('change', updatePointerListeners);
    updatePointerListeners();
})();
