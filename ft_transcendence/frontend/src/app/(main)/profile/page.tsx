
"use client";
import Image from "next/image";
import Link from "next/link";
import { Share2, Grid3X3, Bookmark ,Heart, MessageCircle, Bell} from "lucide-react";
import { useState, useEffect } from "react";
import ImagePost from "@/components/components-profile/ImagePost";
import ImageAvatar from "@/components/components-profile/ImageAvatar";
import ImageCover from "@/components/components-profile/ImageCover";
import InfoUser from "@/components/components-profile/InfoUser";
import {getMyProfile} from "@/lib/api/profile";
import type { Profile } from "@/lib/api/profile";

export default function ProfilePage() {

  const [activeTab, setActiveTab] = useState("posts");
  const [userTab, setuserTab] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // const token = sessionStorage.getItem("access_token");
    const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NSwidXNlclR5cGUiOiJVU0VSIiwiaWF0IjoxNzk2NDE5NTE2LCJleHAiOjE3OTY1MDU5MTZ9.Eb5Bu6OA79krOpPSOHnSJye4o0vfxULsjeWwgaRSPRQ";
    let cancelled = false;

    if (!token) {
      setError("You are not logged in.");
      setIsLoading(false);
      return;
    }
    const loadProfile = async () => {
      try {

        const data = await getMyProfile(token);
        if (!cancelled) {
          setProfile(data);
        }

      } catch(error) {
        if (!cancelled) {
          console.error("Failed to load profile:", error);
          setError("Failed to load profile");
        }
      } finally {
        setIsLoading(false);
      }
    };
    loadProfile();

    return () => {
      cancelled = true;
    }
  }, []);
  
  console.log("Profile data:", profile);

  const photos = [
    { id:1, src: "/images/posts1.png", alt: "Football photo 1"},
    { id:2, src: "/images/posts2.png", alt: "Football photo 2"},
    { id:3, src: "/images/posts3.png", alt: "Football photo 3"},
    { id:4, src: "/images/posts4.png", alt: "Football photo 4"},
    { id:5, src: "/images/posts5.png", alt: "Football photo 5"},
    { id:6, src: "/images/posts6.png", alt: "Football photo 6"},
    { id:7, src: "/images/posts1.png", alt: "Football photo 1"},
    { id:8, src: "/images/posts2.png", alt: "Football photo 2"},
    { id:9, src: "/images/posts3.png", alt: "Football photo 3"},
    { id:10, src: "/images/posts4.png", alt: "Football photo 4"},
  ];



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
            <button
              type="button"
              className="rounded-lg bg-[#F3F4F6] px-4 py-2 flex items-center gap-2"
            >
              < Share2 className="w-5 h-5"/>
              Share
            </button>
          </div>
        </div>

        <div className="h-12" />

        {/* Posts section */}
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
            {/* saved posts */}
            {activeTab === "saved posts" && (
              <p className="text-center pt-20 pb-110 text-[#6B7280]">
                <Bookmark className="w-5 h-5"/>
                No saved posts yet.
              </p>
            )}

            {/* posts image */}
            {activeTab === "posts" && (
              <div className="mt-4 grid grid-cols-3 lg:grid-cols-4 gap-0.5">
                {photos.map((photo) => (
                  <ImagePost key={photo.id} setSelectedPhoto={setSelectedPhoto} src={photo.src} alt={photo.alt} />
                ))}
              </div>
            )}
            
            {/* {selectedPhoto && (
              <div>
                <Image 
                src= {selectedPhoto}
                alt= "Selected photo"
                fill
                className="object-cover"/>
              </div>
            )} */}
          

        </div>

        <div className="h-12" />

      </div>
    </main>
  );
}