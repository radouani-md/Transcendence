"use client";
import cover from "../../../../public/images/cover.png";
import Image from "next/image";
import { Camera} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Profile } from "@/types/profile";
import { getMyProfile } from "@/lib/api/profile";

const Settings = () => {
  const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6Miwicm9sZSI6IkZBTiIsImlhdCI6MTc5Njc1NDMyMiwiZXhwIjoxNzk2ODQwNzIyfQ.rUyIzfIHqDfOFtDnXQ-yySlBCIgyvXr3u9LbbcJoRgI";
  const [username, setUsername] = useState("ylagzoul");
  const [fullname, setFullname] = useState("Youssef Lagzouli");
  const [email, setEmail] = useState("");

  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {

    if (!token) return;

    getMyProfile(token)
      .then(setProfile)
      .catch(console.error);

  }, []);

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

            <Button
              size="icon"
              variant="secondary"
              className="absolute top-4 right-4 rounded-full"
            >
              <Camera className="h-4 w-4 "/>
            </Button>

            <div className="absolute">
              <img
                src="/images/default-avatar.png"
                alt="profile avatar"
                className=""
              />
            </div>
          </div>
           <div className="h-12" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-2">
              <Label>Full Name</Label>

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
          <div className="space-y-2">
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
        <Button className="bg-[#0055FF] hover:bg-[#0044CC]">
          Save Changes
        </Button>
    </Card>
  );
};

export default Settings;