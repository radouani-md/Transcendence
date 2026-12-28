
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
import { Dialog, DialogContent, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import { useTranslations } from "next-intl";


type ProfilePage = {
    profile:Profile | null;
    setAvatarFile: React.Dispatch<React.SetStateAction<File | null>>;
    avatarRemove: boolean;
    setAvatarRemove: React.Dispatch<React.SetStateAction<boolean>>;
};

export default function ChangeAvatar({ profile, setAvatarFile, avatarRemove, setAvatarRemove }:ProfilePage) {

    const [avatarPreview, setAvararPreview] = useState<string | null>(null);
    const avatarInputRef = useRef<HTMLInputElement>(null);
    const [avatarView, setAvatarView] = useState<boolean>(false);
    

    function handleAvatarRemove(){
        if (profile?.avatarUrl !== "default-avatar.jpeg")
        {
            setAvatarRemove(true);
            setAvararPreview(null);
        }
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
    
    function handleRestoreOriginalAvatar(){
        
        setAvatarRemove(false);
        setAvararPreview(null);

        if (avatarInputRef.current)
            avatarInputRef.current.value = "";
    }

    const t = useTranslations("Settings");
   


    return (
        <div>
            {avatarView ?
                <Dialog
                    open={avatarView}
                    onOpenChange={setAvatarView}
                >
                    <DialogContent className="bg-[#F3F5F9] sm:max-w-lg">
                        <DialogHeader>
                            <DialogTitle>
                                {t("avatarPreview")}
                            </DialogTitle>
                        </DialogHeader>
                        <img
                            src={avatarRemove ? 
                                "/images/users/default-avatar.jpeg"
                                :
                                avatarPreview || `http://localhost:3003/images/users/${profile?.avatarUrl}`}
                            alt="profile avatar"
                            className="object-cover border-4 border-white"
                        />
                        
                    </DialogContent>
                </Dialog>

                :
                <div className="absolute -bottom-10 left-6 group">
                    <Input
                        ref={avatarInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatarChange}
                    />

                    
                    <img
                        src={avatarRemove ? 
                            "/images/users/default-avatar.jpeg"
                            :
                            avatarPreview || `http://localhost:3003/images/users/${profile?.avatarUrl}`}
                        alt={t("profileAvatar")}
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
                            {t("changePhoto")}
                        </DropdownMenuItem>
                        
                        <DropdownMenuItem
                            onClick={() => setAvatarView(true)}
                        >
                            <Eye className="w-2 h-2 "/>
                            {t("viewPhoto")}
                        </DropdownMenuItem>

                        <DropdownMenuItem
                            onClick={handleRestoreOriginalAvatar}
                        >
                            <RotateCcw className="w-2 h-2 "/>
                            {t("restoreOriginal")}
                        </DropdownMenuItem>

                        <DropdownMenuItem
                            onClick={handleAvatarRemove}
                            className="text-red-500"
                        >
                            <Trash2 className="w-2 h-2 text-red-500"/>
                            {t("removePhoto")}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                    </DropdownMenu>

                </div>
            }
        </div>
    );
}