
import { useState, useRef } from "react";
import {Button} from "../ui/button";
import {Input } from "../ui/input";
import {Camera,Upload, Eye, Trash2,RotateCcw } from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
}  from "../ui/dropdown-menu"
import type {Profile} from "../../types/profile";

type ProfilePage = {
    profile:Profile | null;
    setAvatarFile: React.Dispatch<React.SetStateAction<File | null>>;
};

export default function ChangeAvatar({ profile, setAvatarFile }:ProfilePage) {

    const [avatarPreview, setAvararPreview] = useState<string | null>(null);
    const avatarInputRef = useRef<HTMLInputElement>(null);
    const removeInputRef = useRef<HTMLInputElement>(null);

    function handleAvatarRemove(event: React.ChangeEvent<HTMLInputElement>){

    }
    
    function handleAvatarChange(
        event: React.ChangeEvent<HTMLInputElement>
    ) {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            return;
        }

        setAvatarFile(file);

        const previewUrl = URL.createObjectURL(file);

        setAvararPreview(previewUrl);
    }
    
    return (
        <div className="absolute -bottom-10 left-6 group">
            <Input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />

            
            <img
                src={avatarPreview || `http://localhost:3003/images/users/${profile?.avatarUrl}`}
                alt="profile avatar"
                className="w-24 h-24 rounded-full object-cover border-4 border-white"
            />
            <DropdownMenu>
                <DropdownMenuTrigger render={
                <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    className="absolute top-15 right-0 bg-[#F3F5F9] rounded-full"
                    aria-label="Change avatar"
                >
                    <Camera className="w-6 h-6"/>
                </Button>
                }/>

            <DropdownMenuContent 
                align="start"
                className="bg-[#F3F5F9] w-36"
            >
                <DropdownMenuItem
                    onClick={() => avatarInputRef.current?.click()}
                >
                    <Upload className="w-2 h-2 "/>
                    Change Photo
                </DropdownMenuItem>
                <DropdownMenuItem>
                    <Eye className="w-2 h-2 "/>
                    View Photo
                </DropdownMenuItem>
                <DropdownMenuItem>
                    <RotateCcw className="w-2 h-2 "/>
                    Restore Original
                </DropdownMenuItem>
                <DropdownMenuItem
                    // onClick={handleAvatarRemove}
                    className="text-red-500"
                >
                    <Trash2 className="w-2 h-2 text-red-500"/>
                    Remove Photo
                </DropdownMenuItem>
            </DropdownMenuContent>
            </DropdownMenu>

        </div>
    );
}