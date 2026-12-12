"use client";
import Image from "next/image";
import { Camera} from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

import { 
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Profile } from "@/types/profile";
import { getMyProfile } from "@/lib/api/profile";

const Settings = () => {
  const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6Mywicm9sZSI6IkZBTiIsImlhdCI6MTc5NjgwODI4MCwiZXhwIjoxNzk2ODk0NjgwfQ.asmZGd-IwiXLQdCaUZi4sQy8o9FoJTD9sDGAW20ou4s";
  const [profile, setProfile] = useState<Profile | null>(null);
  const [username, setUsername] = useState("");
  const [fullname, setFullname] = useState("");
  const [email, setEmail] = useState("");
  const [avatarPreview, setAvararPreview] = useState<string | null>(null);
  const filesInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {

    if (!token) return;

    getMyProfile(token)
      .then((data) => {
        setProfile(data);
        setUsername(data.username ?? "");
        setFullname(data.fullname ?? "");
        setEmail(data.email ?? "");
      })
      .catch(console.error);

  }, []);

  function handleAvatarChange(
    event: React.ChangeEvent<HTMLInputElement>) {
      const file = event.target.files?.[0];

      if (!file) return;

      if (!file.type.startsWith("images/")) {
        return;
      }

      const previewUrl = URL.createObjectURL(file);

      setAvararPreview(previewUrl);

  }



  return (
    <Card className="">
        <CardHeader>
          <CardTitle> Edit Customer Profile</CardTitle>
          {/* <CardDescription>
            Manage your personal infromation
          </CardDescription> */}
        </CardHeader>
        <CardContent>


          <div className="relative">
            {/* cover */}
            <img
              src={`http://localhost:3003/images/cover/${profile?.coverUrl}`}
              alt="Profile cover"
              className="w-full h-48 object-cover rounded-xl"
            />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="icon"
                  variant="secondary"
                  className="absolute top-4 right-5 rounded-full"
                >
                  <Camera className="h-6 w-6 "/>
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end">
                <DropdownMenuItem>Change Photo</DropdownMenuItem>
                <DropdownMenuItem>View Photo</DropdownMenuItem>
                <DropdownMenuItem>Restore original</DropdownMenuItem>
                <DropdownMenuItem>Remove Photo</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* avatar */}
            <div className="absolute -bottom-10 left-6 group">
              <img
                src={`http://localhost:3003/images/users/${profile?.avatarUrl}`}
                alt="profile avatar"
                className="w-24 h-24 rounded-full object-cover border-4 border-white"
              />
              <DropdownMenu>
                <DropdownMenuTrigger render={
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    onClick={() => filesInputRef.current?.click()}
                    className="absolute top-15 right-0  rounded-full"
                    aria-label="Change avatar"
                  >
                    <Camera className="w-4 h-4 "/>
                  </Button>
                }
                >
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>Change Photo</DropdownMenuItem>
                  <DropdownMenuItem>View Photo</DropdownMenuItem>
                  <DropdownMenuItem>Restore original</DropdownMenuItem>
                  <DropdownMenuItem>Remove Photo</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

            </div>

          </div>

           <div className="h-12" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-2">
              <Label htmlFor="fullname">Full Name</Label>

              <Input
                id="fullname"
                type="text"
                placeholder="Enter fullname"
                value={fullname}
                onChange={(event) => setFullname(event.target.value)}
              />
            </div>

            <div className="space-y-2">

              <Label htmlFor="username">Username</Label>
              
              <Input
                id="username"
                type="text"
                placeholder="Enter username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />

            </div>
          </div>
          <div className="space-y-2 mt-6">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="text"
              placeholder="Enter email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button className="bg-[#0055FF] hover:bg-[#0044CC]">
            Save Changes
          </Button>
        </CardFooter>

        
          <Button className=" bg-[#f5102b] hover:bg-[#e40f0f]">
            Remove Accont
          </Button>
    </Card>
  );
};

export default Settings;