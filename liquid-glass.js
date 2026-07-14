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
    let environmentFrame;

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

    const colorLuminance = (red, green, blue) => {
        const channels = [red, green, blue].map((channel) => {
            const value = channel / 255;
            return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        });

        return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
    };

    const colorsFromStyle = (value) => Array.from(value.matchAll(/rgba?\(([^)]+)\)/g), (match) => {
        const channels = match[1].split(/[\s,\/]+/).filter(Boolean).map(Number);
        if (channels.length < 3 || channels.some((channel) => !Number.isFinite(channel))) {
            return null;
        }

        return {
            luminance: colorLuminance(channels[0], channels[1], channels[2]),
            alpha: channels[3] ?? 1
        };
    }).filter(Boolean);

    const surfaceLuminance = (element) => {
        const style = window.getComputedStyle(element);
        if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) <= 0.01) {
            return null;
        }

        if (element.hasAttribute('data-liquid-light-surface')) {
            return 1;
        }

        if (style.backgroundImage !== 'none') {
            const gradientColors = colorsFromStyle(style.backgroundImage);
            const totalAlpha = gradientColors.reduce((total, color) => total + color.alpha, 0);
            if (totalAlpha > 0) {
                return gradientColors.reduce((total, color) => total + color.luminance * color.alpha, 0) / totalAlpha;
            }
        }

        const backgroundColor = colorsFromStyle(style.backgroundColor)[0];
        if (!backgroundColor || backgroundColor.alpha < 0.15) {
            return null;
        }

        return backgroundColor.luminance * backgroundColor.alpha;
    };

    const findEnvironmentalLight = () => {
        const viewport = viewportRect();
        if (viewport.width <= 0 || viewport.height <= 0) {
            return { x: 28, y: -8 };
        }

        let weightedX = 0;
        let weightedY = 0;
        let totalWeight = 0;
        const surfaces = new Set(document.querySelectorAll('[data-liquid-light-surface], main > section, main > div'));

        surfaces.forEach((surface) => {
            const luminance = surfaceLuminance(surface);
            if (luminance === null || luminance < 0.72) {
                return;
            }

            const rect = surface.getBoundingClientRect();
            const visibleLeft = Math.max(rect.left, viewport.left);
            const visibleTop = Math.max(rect.top, viewport.top);
            const visibleRight = Math.min(rect.right, viewport.left + viewport.width);
            const visibleBottom = Math.min(rect.bottom, viewport.top + viewport.height);
            if (visibleRight <= visibleLeft || visibleBottom <= visibleTop) {
                return;
            }

            const visibleArea = (visibleRight - visibleLeft) * (visibleBottom - visibleTop);
            const brightness = 0.2 + ((luminance - 0.72) / 0.28) ** 1.4;
            const weight = visibleArea * brightness;
            weightedX += ((visibleLeft + visibleRight) / 2 - viewport.left) / viewport.width * 100 * weight;
            weightedY += ((visibleTop + visibleBottom) / 2 - viewport.top) / viewport.height * 100 * weight;
            totalWeight += weight;
        });

        return totalWeight === 0
            ? { x: 28, y: -8 }
            : { x: weightedX / totalWeight, y: weightedY / totalWeight };
    };

    const updateEnvironmentalLight = () => {
        environmentFrame = undefined;
        const source = findEnvironmentalLight();
        setLightTarget(source.x, source.y);
    };

    const scheduleEnvironmentalLight = () => {
        if (environmentFrame === undefined) {
            environmentFrame = window.requestAnimationFrame(updateEnvironmentalLight);
        }
    };

    document.addEventListener('scroll', scheduleEnvironmentalLight, { passive: true, capture: true });
    window.addEventListener('resize', scheduleEnvironmentalLight, { passive: true });
    window.visualViewport?.addEventListener('scroll', scheduleEnvironmentalLight, { passive: true });
    window.visualViewport?.addEventListener('resize', scheduleEnvironmentalLight, { passive: true });
    reducedMotion.addEventListener('change', scheduleEnvironmentalLight);
    scheduleEnvironmentalLight();
})();
