"use client";

import React, { useRef, useEffect } from "react";

interface Star {
    x: number;
    y: number;
    z: number;
    opacity: number;
}

export default function Starfield() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let stars: Star[] = [];
        let animationFrameId: number;
        let w: number;
        let h: number;

        const initStars = () => {
            w = canvas.width = window.innerWidth;
            h = canvas.height = window.innerHeight;
            stars = [];
            const numStars = Math.floor((w * h) / 800); // Increased density

            for (let i = 0; i < numStars; i++) {
                stars.push({
                    x: Math.random() * w - w / 2,
                    y: Math.random() * h - h / 2,
                    z: Math.random() * w,
                    opacity: Math.random(),
                });
            }
        };

        const drawStars = () => {
             // Clear with transparent black or just clearRect if we want transparent background
             // For starfield usually we want black background, but if it's an overlay, maybe not.
             // The original code used fillRect with #000000.
             // If we want it "brighter", maybe we keep the black background but make stars pop.
             // Or if this is an overlay on top of other things, we might want clearRect.
             // Looking at the original code, it fills with black.
            ctx.fillStyle = "#000000";
            ctx.fillRect(0, 0, w, h);

            stars.forEach((star) => {
                // Move star closer
                star.z -= 0.5; // Faster speed for more dynamic look

                // Reset if passed viewer
                if (star.z <= 0) {
                    star.z = w;
                    star.x = Math.random() * w - w / 2;
                    star.y = Math.random() * h - h / 2;
                }

                const x = (star.x / star.z) * w + w / 2;
                const y = (star.y / star.z) * h + h / 2;
                const radius = (1 - star.z / w) * 2.5; // Larger stars
                const opacity = (1 - star.z / w);

                if (x >= 0 && x <= w && y >= 0 && y <= h) {
                    ctx.beginPath();
                    ctx.arc(x, y, radius, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
                    ctx.fill();
                }
            });

            animationFrameId = requestAnimationFrame(drawStars);
        };

        const handleResize = () => {
           if (canvas) {
                w = canvas.width = window.innerWidth;
                h = canvas.height = window.innerHeight;
                initStars();
           }
        };
        
        initStars();
        drawStars();

        window.addEventListener("resize", handleResize);

        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener("resize", handleResize);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 z-0 pointer-events-none" // Removed brightness-50
        />
    );
}
