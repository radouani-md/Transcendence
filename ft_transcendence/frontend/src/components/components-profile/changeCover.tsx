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

type ProfilePage = {
  profile:Profile | null;
  setConverFile: React.Dispatch<React.SetStateAction<File | null>>;
  coverRemover: boolean;
  setCoverRemover: React.Dispatch<React.SetStateAction<boolean>>;
};


export default function ChangeCover({profile, setConverFile, coverRemover, setCoverRemover}:ProfilePage) {

    const [coverPreview, setCoverPreview] = useState<string | null>(null);
    const coverInputRef = useRef<HTMLInputElement>(null);
    const [IsViewCover, setViewCover] = useState<boolean>(false);

    function handleCoverChange(
        event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        if (!file) return ;

        if (!file.type.startsWith("image/")){
            return ;
        }

        setConverFile(file);

        const previewUrl = URL.createObjectURL(file);

        setCoverPreview(previewUrl);
    }

    function handelRemoveCover(){
      setCoverRemover(true);
      setCoverPreview(null);
    }

    function handleRestoreOriginalCover(){
      setCoverRemover(false);
      setCoverPreview(null);
      if (coverInputRef.current)
        coverInputRef.current.value = "";
    }

    return (
      <div>
        {IsViewCover ?
          <Dialog
              open={IsViewCover}
              onOpenChange={setViewCover}
          >
              <DialogContent className="bg-[#F3F5F9] sm:max-w-lvh">
                  <DialogHeader>
                      <DialogTitle>
                          Profile Photo Preview.
                      </DialogTitle>
                  </DialogHeader>
                  <img
                      src={coverRemover ? "/images/cover/default-cover.jpeg"
                        :
                          coverPreview || `http://localhost:3003/images/cover/${profile?.coverUrl}`
                      }
                      alt="profile avatar"
                      className="object-cover border-white"
                  />
                  
              </DialogContent>
            </Dialog>
        :
          <div>
            <Input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleCoverChange}
            />
            <img
                src={coverRemover ? "/images/cover/default-cover.jpeg"
                  :
                    coverPreview || `http://localhost:3003/images/cover/${profile?.coverUrl}`
                }
                alt="Profile cover"
                className="w-full h-48 object-cover rounded-xl"
              />
              <DropdownMenu>
                <DropdownMenuTrigger render={
                  <Button
                    size="icon"
                    variant="secondary"
                    className="absolute top-4 right-5  bg-[#F3F5F9] rounded-full"
                  >
                    <Camera className="w-6 h-6  rounded-full"/>
                  </Button>
                }/>

                <DropdownMenuContent 
                  align="start"
                  className="bg-[#F3F5F9] w-36"
                >
                  <DropdownMenuItem 
                    onClick={()=> coverInputRef.current?.click()}
                    className="">
                    <Upload className="w-2 h-2 "/>
                    Change Photo
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setViewCover(true)}
                  >
                    <Eye className="w-2 h-2 "/>
                    View Photo
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleRestoreOriginalCover}
                  >
                    <RotateCcw className="w-2 h-2 "/>
                    Restore Original
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={handelRemoveCover}
                    className="text-red-500"
                  >
                    <Trash2 className="w-2 h-2 text-red-500"/>
                    Remove Photo
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
          </div>
        }
      </div>
    );
}