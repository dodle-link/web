"use strict";

(() => {
    const PIXEL_SIZE = 5;
    const MIN_SPEED = 0.45;
    const MAX_SPEED = 1.8;
    const state = {
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        velocityX: (Math.random() - 0.5) * 2,
        velocityY: (Math.random() - 0.5) * 2,
        targetX: null,
        targetY: null,
        mode: "wander",
        modeUntil: 0,
        pointerX: null,
        pointerY: null,
        lastPointerMoveAt: 0,
        lastInteractionAt: performance.now(),
        startleCooldownUntil: 0,
        excitement: 0,
        lastFrame: 0
    };

    const pixel = document.createElement("div");
    pixel.id = "conscious-pixel";
    pixel.setAttribute("aria-hidden", "true");
    let enabled = false;
    let animationFrame = null;

    function trackPointer(event) {
        state.pointerX = event.clientX;
        state.pointerY = event.clientY;
        state.lastPointerMoveAt = performance.now();
        state.lastInteractionAt = state.lastPointerMoveAt;
    }

    function clearPointer() {
        state.pointerX = null;
        state.pointerY = null;
    }

    function randomBetween(min, max) {
        return min + Math.random() * (max - min);
    }

    function setBehavior(mode, timestamp, duration, targetX, targetY) {
        if (state.mode === mode && timestamp < state.modeUntil) return;
        state.mode = mode;
        state.modeUntil = timestamp + duration;
        state.targetX = targetX;
        state.targetY = targetY;
    }

    function updateBehavior(timestamp, dx, dy, distance) {
        const hasPointer = state.pointerX !== null && state.pointerY !== null;

        if (hasPointer && distance < 30) {
            if (state.mode !== "startled" && timestamp >= state.startleCooldownUntil) {
                const directionX = dx / distance;
                const directionY = dy / distance;
                setBehavior(
                    "startled",
                    timestamp,
                    650,
                    state.x - directionX * 100 + randomBetween(-18, 18),
                    state.y - directionY * 100 + randomBetween(-18, 18)
                );
                state.startleCooldownUntil = timestamp + 1800;
            }
            if (state.mode === "startled" && timestamp < state.modeUntil) return;
            if (timestamp < state.startleCooldownUntil) return;
        }

        if (state.mode === "startled" && timestamp < state.modeUntil) return;

        if (hasPointer && distance < 155) {
            const pointerIsMoving = timestamp - state.lastPointerMoveAt < 180;
            if (pointerIsMoving) {
                const directionX = dx / distance;
                const directionY = dy / distance;
                setBehavior(
                    "notice",
                    timestamp,
                    550,
                    state.pointerX - directionX * 38,
                    state.pointerY - directionY * 38
                );
            } else if (timestamp - state.lastPointerMoveAt > 400) {
                const directionX = dx / distance;
                const directionY = dy / distance;
                const side = Math.random() < 0.5 ? -1 : 1;
                setBehavior(
                    "curious",
                    timestamp,
                    1400,
                    state.pointerX - directionX * 55 - directionY * 48 * side,
                    state.pointerY - directionY * 55 + directionX * 48 * side
                );
            }
            if (timestamp < state.modeUntil) return;
        }

        if (timestamp - state.lastInteractionAt > 10000) {
            setBehavior("rest", timestamp, 2400, state.x, state.y);
            return;
        }

        const targetDistance = Math.hypot(state.targetX - state.x, state.targetY - state.y);
        if (state.mode !== "wander" || timestamp >= state.modeUntil || targetDistance < 14) {
            const padding = PIXEL_SIZE;
            const maxX = Math.max(padding, window.innerWidth - padding);
            const maxY = Math.max(padding, window.innerHeight - padding);
            setBehavior(
                "wander",
                timestamp,
                randomBetween(2200, 4200),
                randomBetween(padding, maxX),
                randomBetween(padding, maxY)
            );
        }
    }

    function update(timestamp) {
        const frameScale = state.lastFrame ? Math.min((timestamp - state.lastFrame) / 16.67, 2.5) : 1;
        state.lastFrame = timestamp;

        const energy = Number(window.noeEnergy?.currentLevel);
        const energyFactor = Number.isFinite(energy) ? 0.75 + Math.max(0, Math.min(energy, 100)) / 400 : 1;
        const minSpeed = MIN_SPEED * energyFactor;
        const maxSpeed = MAX_SPEED * energyFactor;
        let dx = 0;
        let dy = 0;
        let distance = Infinity;

        if (state.pointerX !== null && state.pointerY !== null) {
            dx = state.pointerX - state.x;
            dy = state.pointerY - state.y;
            distance = Math.hypot(dx, dy) || 1;
        }

        updateBehavior(timestamp, dx, dy, distance);

        const targetDx = state.targetX - state.x;
        const targetDy = state.targetY - state.y;
        const targetDistance = Math.hypot(targetDx, targetDy) || 1;
        const speedFactor = {
            wander: 1,
            notice: 0.72,
            curious: 0.82,
            startled: 1.5,
            rest: 0
        }[state.mode];
        const targetSpeed = speedFactor === 0
            ? 0
            : Math.max(minSpeed, Math.min(maxSpeed * speedFactor, maxSpeed * 1.5));
        const desiredVelocityX = targetDx / targetDistance * targetSpeed;
        const desiredVelocityY = targetDy / targetDistance * targetSpeed;
        const steering = Math.min(0.08 * frameScale, 1);
        state.velocityX += (desiredVelocityX - state.velocityX) * steering;
        state.velocityY += (desiredVelocityY - state.velocityY) * steering;
        state.x += state.velocityX * frameScale;
        state.y += state.velocityY * frameScale;
        const excitementTarget = state.mode === "startled" ? 1 : state.mode === "notice" ? 0.55 : state.mode === "curious" ? 0.3 : 0;
        state.excitement += (excitementTarget - state.excitement) * Math.min(0.06 * frameScale, 1);

        const halfSize = PIXEL_SIZE / 2;
        const maxX = Math.max(halfSize, window.innerWidth - halfSize);
        const maxY = Math.max(halfSize, window.innerHeight - halfSize);
        if (state.x < halfSize || state.x > maxX) {
            state.velocityX *= -1;
            state.x = Math.max(halfSize, Math.min(maxX, state.x));
        }
        if (state.y < halfSize || state.y > maxY) {
            state.velocityY *= -1;
            state.y = Math.max(halfSize, Math.min(maxY, state.y));
        }

        const left = state.x - halfSize;
        const top = state.y - halfSize;
        const excited = state.excitement > 0.12;
        pixel.style.left = `${left}px`;
        pixel.style.top = `${top}px`;
        pixel.style.opacity = String(0.58 + state.excitement * 0.32);
        pixel.style.backgroundColor = excited ? "#ff0000" : "var(--ink, #202124)";

        animationFrame = window.requestAnimationFrame(update);
    }

    window.noePixel = {
        setEnabled(value) {
            if (value === enabled) return;
            enabled = value;
            const method = enabled ? "addEventListener" : "removeEventListener";
            window[method]("pointermove", trackPointer, { passive: true });
            window[method]("pointerdown", trackPointer, { passive: true });
            window[method]("pointerleave", clearPointer, { passive: true });
            window[method]("blur", clearPointer);
            if (enabled) {
                document.body.appendChild(pixel);
                state.mode = "wander";
                state.modeUntil = 0;
                state.lastInteractionAt = performance.now();
                state.lastFrame = 0;
                animationFrame = window.requestAnimationFrame(update);
            } else {
                window.cancelAnimationFrame(animationFrame);
                clearPointer();
                pixel.remove();
            }
        }
    };
    window.noePixel.setEnabled(readPreference('dodle-noe', 'off') === 'on');
})();