
"use client";
import Image from "next/image";
import Link from "next/link";
import { Share2, Grid3X3, Bookmark ,Heart, MessageCircle, Bell} from "lucide-react";
import { useState, useEffect } from "react";
import ImagePost from "@/components/components-profile/ImagePost";
import ImageAvatar from "@/components/components-profile/ImageAvatar";
import ImageCover from "@/components/components-profile/ImageCover";
import ImagePhoto from "@/components/components-profile/ImagePhoto";
import InfoUser from "@/components/components-profile/InfoUser";
import {getMyProfile, getMyProfilePhoto, getPublicProfile, getPublicProfilePhoto} from "@/lib/api/profile";
// import {getPublicProfile, getPublicUser} from "@/lib/api/publicProfile";
import type { Profile, ProfilePhoto } from "@/lib/api/profile";

import { useSearchParams } from "next/navigation";

export default function ProfilePage() {

  const [activeTab, setActiveTab] = useState("posts");
  const [userTab, setuserTab] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profilePhotos, setPhoto] = useState<ProfilePhoto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const searchParams =useSearchParams();

  const friendId = searchParams.get("userId");

 
    useEffect(() => {
      // const token = sessionStorage.getItem("access_token");
      // const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTQsInJvbGUiOiJDTFVCIiwiaWF0IjoxNzk2Njc2NTM2LCJleHAiOjE3OTY3NjI5MzZ9.W5kz3gfylyYEUpMOduFJtqf7ThFpRTNXFoMLqDIsbR4";//club
      const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6Nywicm9sZSI6IkZBTiIsImlhdCI6MTc5NjY3NDM0NiwiZXhwIjoxNzk2NzYwNzQ2fQ.Zipi_yMv9K4pHXjH9wW10Qb3J62MmK8XVCZHHC1_Pxg";
    let cancelled = false;

    async function loadData() {
      setIsLoading(true);
      setError(null);
      setProfile(null);
      setPhoto([]);

      try {
        if (!token) {
          throw new Error("You are not logged in");
        }

        let profileData: Profile;
        let photosData: ProfilePhoto[];

        if (friendId !== null) {
          const userId = Number(friendId);

          if (!Number.isSafeInteger(userId) || userId <= 0) {
            throw new Error("Invalid user ID");
          }

          [profileData, photosData] = await Promise.all([
            getPublicProfile(friendId),
            getPublicProfilePhoto(friendId),
          ]);
          setuserTab(false);
        } else {
          [profileData, photosData] = await Promise.all([
            getMyProfile(token),
            getMyProfilePhoto(token),
          ]);
          
          setuserTab(true);
        }

        if (cancelled) return;

        setProfile(profileData);
        setPhoto(photosData);
        
      } catch (error) {
        if (cancelled) return;

        console.error("Failed to load profile:", error);
        setError("Failed to load profile");
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [friendId]);
  
  // const isOwns = profile?.userId ===


  return (
    <main className="min-h-screen bg-[#ebebeb] p-4">
      <div className="relative rounded-2xl bg-white">

        {/* Cover image */}
        < ImageCover coverUrl={profile?.coverUrl ?? null}/>

        {/* Avatar image*/}
        < ImageAvatar avatarUrl={profile?.avatarUrl ?? null}/>

        {/* Space below avatar */}
        <div className="h-12" />

        {/* Profile information and buttons */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6">

          {/* User information */}
          {/* < InfoUser /> */}

          
          
          <div className=" h-full w-[350px]">
            {isLoading ? ( 
                <p className="text-[#6B7280]">Loading profile...</p>
              ) : error ? (
                <p className="text-red-500">{error}</p>
              ) : (
                <>
                  <h1 className="text-2xl font-bold">{profile?.username ?? "Unknown user"}</h1>
                  <p className="text-xl font-medium text-[#6B7280]">@{profile?.username ?? ""}</p>
                  <p className="mt-2">{profile?.bio ?? "No bio yet."}</p>
                </>
              )
            }
          </div>

          {/* Profile actions */}
          <div className="ml-auto self-end md:self-start flex items-center gap-2 font-medium">

            { userTab === true ? 
              <Link
                href="/settings"
                className="rounded-lg bg-[#0055FF] px-4 py-2 text-white"
              > Edit Profile </Link>
            : 
              <button
                type="button"
                className="rounded-lg bg-[#0055FF] px-4 py-2 text-white"
              > Follow </button>
            }
            

            {/* Share */}
            { userTab === true ? 
              <button
                type="button"
                className="rounded-lg bg-[#F3F4F6] px-4 py-2 flex items-center gap-2"
              >
                < Share2 className="w-5 h-5"/>
                Share
              </button>
            :
              <Link
                href="/chat"
                className="rounded-lg bg-[#F3F4F6] px-4 py-2 flex items-center gap-2"
              >
                < MessageCircle className="w-5 h-5"/>
                message
              </Link>
            }
          </div>
        </div>

        <div className="h-12" />
        { profile?.role === "FAN" ? 
          <div className="border-t border-[#E5E7EB] p-6">
            
            <div className="flex gap-6">
              <button
                type="button"
                onClick={() => setActiveTab("posts")}
                className={`  flex items-center gap-3 ${
                  activeTab === "posts" ? "font-semibold text-[#0055FF] border-b-[3px] border-[#0055FF] pb-3" : "text-[#6B7280] pb-3" }`}
              >
                <Grid3X3 className="w-4 h-4"/>
                Posts
              </button>

              <button 
                type="button"
                onClick={() => setActiveTab("saved posts")}
                className={`text-[#6B7280] pb-3 flex items-center gap-3 ${
                  activeTab === "saved posts" ? "font-semibold text-[#0055FF] border-b-[3px] border-[#0055FF] pb-3" : "text-[#6B7280] pb-3" }`}
              >
                <Bookmark className="w-4 h-4"/>
                Saved Posts
              </button>
            </div>

            <div className="border-t border-[#E5E7EB]"/>
              {/* saved posts and posts image */}
              {activeTab === "posts" ? 
                <div className="mt-4 grid grid-cols-3 gap-0.5 lg:grid-cols-4">
                  {profilePhotos.map((photo) => (
                    <ImagePhoto
                      key={photo.id}
                      setSelectedPhoto={setSelectedPhoto}
                      src={`http://localhost:3003/images/photos/${photo.imageUrl}`}
                      alt={`Profile photo ${photo.id}`}
                    />
                  ))}
                </div>

              :
                <div className="mt-4 grid grid-cols-3 gap-0.5 lg:grid-cols-4">
                  {profilePhotos.map((photo) => (
                    <ImagePhoto
                      key={photo.id}
                      setSelectedPhoto={setSelectedPhoto}
                      src={`http://localhost:3003/images/photos/${photo.imageUrl}`}
                      alt={`Profile photo ${photo.id}`}
                    />
                  ))}
                </div>

              }
                <p className="text-center pt-20 pb-110 text-[#6B7280]">
                  <Bookmark className="w-5 h-5"/>
                  No saved posts yet.
                </p>

              {/* posts image */}
              {activeTab === "posts" && (
                <div className="mt-4 grid grid-cols-3 gap-0.5 lg:grid-cols-4">
                  {profilePhotos.map((photo) => (
                    <ImagePhoto
                      key={photo.id}
                      setSelectedPhoto={setSelectedPhoto}
                      src={`http://localhost:3003/images/photos/${photo.imageUrl}`}
                      alt={`Profile photo ${photo.id}`}
                    />
                  ))}
                </div>
              )}
            

          </div>

          :

          <div>
            <p> This is Club </p>
          </div>

        }

        <div className="h-12" />

      </div>
    </main>
  );
}