"use client";
import Link from "next/link"
import Image from "next/image";
import { Camera ,Upload, Eye, EyeOff, RotateCcw, Trash2} from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea"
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
import { kMaxLength } from "buffer";

const Settings = () => {
  const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6Mywicm9sZSI6IkZBTiIsImlhdCI6MTc5NjgwODI4MCwiZXhwIjoxNzk2ODk0NjgwfQ.asmZGd-IwiXLQdCaUZi4sQy8o9FoJTD9sDGAW20ou4s";
  const [profile, setProfile] = useState<Profile | null>(null);
  const [username, setUsername] = useState("");
  const [fullname, setFullname] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState<boolean>(true);
  const [showNewPassword, setShowNewPassword] = useState<boolean>(true);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(true);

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
        setBio(data.bio ?? "");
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
    <div className="space-y-4 bg-[#ffffff]">
      <Link
        href="/profile"
        className="inline-block bg-[#DBEAFE] pb-3 p-2 text-[#080909] hover:underline rounded-3xl"
      >
        ← Back to Customer Profile
    </Link>
      <Card className="mr-4 ml-4 bg-[#ffffff]">
          <CardHeader className="mr-8 ml-8 font-bold">
            <CardTitle> Edit Customer Profile</CardTitle>
            {/* <CardDescription>
              Manage your personal infromation
            </CardDescription> */}
          </CardHeader>
          <CardContent className="mr-8 ml-8">
            <Input
              ref={filesInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />

            <div className="relative">
              {/* cover */}
              <img
                src={`http://localhost:3003/images/cover/${profile?.coverUrl}`}
                alt="Profile cover"
                className="w-full h-48 object-cover  rounded-xl"
              />
              <DropdownMenu>
                <DropdownMenuTrigger render={
                  <Button
                    size="icon"
                    variant="secondary"
                    className="absolute top-4 right-5  bg-[#DBEAFE] rounded-full"
                  >
                    <Camera className="w-6 h-6  rounded-full"/>
                  </Button>
                }/>

                <DropdownMenuContent 
                  align="start"
                  className="bg-[#DBEAFE] w-36"
                >
                  <DropdownMenuItem className="">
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
                  <DropdownMenuItem className="text-red-500">
                    <Trash2 className="w-2 h-2 text-red-500"/>
                    Remove Photo
                  </DropdownMenuItem>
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
                      className="absolute top-15 right-0 bg-[#DBEAFE] rounded-full"
                      aria-label="Change avatar"
                    >
                      <Camera className="w-6 h-6"/>
                    </Button>
                  }/>

                <DropdownMenuContent 
                  align="start"
                  className="bg-[#DBEAFE] w-36"
                  >
                  <DropdownMenuItem className="">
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
                  <DropdownMenuItem className="text-red-500">
                    <Trash2 className="w-2 h-2 text-red-500"/>
                    Remove Photo
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              </div>

            </div>

            <div className="h-12" />

            {/* Full Name */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-2 ">
                <Label htmlFor="fullname" className="font-bold">Full Name</Label>

                <Input 
                  id="fullname"
                  type="text"
                  placeholder="Enter fullname"
                  value={fullname}
                  onChange={(event) => setFullname(event.target.value)}
                  className="py-6 bg-[#F3F5F9] border-[#DAE0E8]"
                />
              </div>
              
              {/* Username */}
              <div className="space-y-2">

                <Label htmlFor="username" className="font-bold">Username</Label>
                
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  className="py-6 bg-[#F3F5F9] border-[#DAE0E8]"
                />

              </div>
            </div>

            {/* Email */}
            <div className="space-y-2 mt-6">
              <Label htmlFor="email" className="font-bold">Email</Label>
              <Input
                id="email"
                type="text"
                placeholder="Enter email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="py-6 bg-[#F3F5F9] border-[#DAE0E8]"
              />
            </div>

            {/* Bio */}
            <div className="space-y-2 mt-6">
              <Label htmlFor="bio" className="font-bold">Bio</Label>
              <Textarea
                id="bio"
                placeholder="Enter Bio..."
                value={bio}
                maxLength={160}
                onChange={(event) => setBio(event.target.value)}
                className="min-h-[80px]  bg-[#F3F5F9] border-[#DAE0E8] pt-3"
              />
              <p className="text-xs text-gray-500 text-right">
                {bio.length} / 160
              </p>
            </div>

            {/* Current Password */}
            <div className="space-y-2 mt-6">
              <Label htmlFor="CurrentPassword" className="font-bold">Current Password</Label>
              <div>
                <Input
                  id="CurrentPassword"
                  type={showCurrentPassword ? "text": "password"}
                  placeholder="Enter Current Password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  className="py-5 bg-[#F3F5F9] border-[#DAE0E8]"
                />

                <Button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-18 top-[91.5%]  text-gray-500 hover:text-[#0055FF]"
                  aria-label={showCurrentPassword ? "Hide password" : "Show password"}
                >
                  {showCurrentPassword ? <Eye className="w-5 h-5"/> : <EyeOff className="w-5 h-5"/>}
                </Button>
              </div>
            </div> 

            {/* New Password */}
            <div className="space-y-2 mt-6">
                <Label htmlFor="NewPassword" className="font-bold">New Password</Label>
              <div>
                <Input
                  id="NewPassword"
                  type={showNewPassword ? "text": "password"}
                  placeholder="Enter New Password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="py-5 bg-[#F3F5F9] border-[#DAE0E8]"
                />

                <Button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-18 top-[101.5%]  text-gray-500 hover:text-[#0055FF]"
                  aria-label={showNewPassword ? "Hide password" : "Show password"}
                >
                  {showNewPassword ? <Eye className="w-5 h-5"/> : <EyeOff className="w-5 h-5"/>}
                </Button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-2 mt-6">
              <Label htmlFor="ConfirmPassword" className="font-bold">Confirm Password</Label>
              <div>
                <Input
                  id="ConfirmPassword"
                  type={showConfirmPassword ? "text": "password"}
                  placeholder="Enter Confirm Password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="py-5 bg-[#F3F5F9] border-[#DAE0E8]"
                />

                <Button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-18 top-[111.5%]  text-gray-500 hover:text-[#0055FF]"
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                >
                  {showConfirmPassword ? <Eye className="w-5 h-5"/> : <EyeOff className="w-5 h-5"/>}
                </Button>
              </div>
            </div>
          </CardContent>


          <div className="h-12"/>

          {/* Save Change */}
          <CardFooter className="flex justify-between text-[#DAE0E8]">

            {/* Remove Accont */}
            <Button className="text-[#f2f2f2] bg-[#f5102b] hover:bg-[#e40f0f]">
              Remove Accont
            </Button>

            <Button className="text-[#f2f2f2] bg-[#0055FF] hover:bg-[#0044CC]">
              Save Changes
            </Button>

          </CardFooter>

      </Card>
    </div>
  );
};

export default Settings;