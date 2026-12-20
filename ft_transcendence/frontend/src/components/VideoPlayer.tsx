"use client";

import { useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

export default function VideoPlayer({ path }: { path: string }) {
    const [muted, setMuted] = useState(true);

    return (
        <div className="relative">
            <video
                src={path}
                autoPlay
                loop
                muted={muted}
                playsInline
                className="w-full h-120 rounded-xl  bg-black"
            />

            <button
                type="button"
                onClick={() => setMuted(!muted)}
                className="absolute bottom-2 right-2 rounded-full bg-black/60 p-1.5 text-white cursor-pointer"
            >
                {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
        </div>
    );
}