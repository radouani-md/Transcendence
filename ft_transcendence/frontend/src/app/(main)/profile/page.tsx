
"use client";
import Image from "next/image";
import Link from "next/link";
import {  Ellipsis ,Share2, Grid3X3, Bookmark, Heart, MessageCircle, Bell, Newspaper, ImageUp } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import ImagePost from "@/components/components-profile/ImagePost";
import ImageAvatar from "@/components/components-profile/ImageAvatar";
import ImageCover from "@/components/components-profile/ImageCover";
import ImagePhoto from "@/components/components-profile/ImagePhoto";
import InfoUser from "@/components/components-profile/InfoUser";
import { getMyProfile, getMyProfilePhoto, getPublicProfile, getPublicProfilePhoto, getMyProfileSavePhoto, uploadPhoto, getMyPofilePost, DeletePhoto } from "@/lib/api/profile";
// import {getPublicProfile, getPublicUser} from "@/lib/api/publicProfile";
import type { Profile, ProfilePhoto } from "@/types/profile";
import type { Post ,PostsResponseProfile} from "@/types/post";
import PostCard from "@/components/PostCard";
import {useAuth} from "@/context/AuthContext";

import { useSearchParams } from "next/navigation";
import  FillField  from "@/components/FillField";
import { useTranslations } from "next-intl";


import ProfileError from "@/components/components-profile/ProfileError";
import Skeleton from "@/components/components-profile/Skeleton";

export default function ProfilePage() {

  const [postsFeed, setpostsFeed] = useState<Post[]>([]);
  const [activeTab, setActiveTab] = useState("posts");
  const [userTab, setuserTab] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profilePhotos, setPhoto] = useState<ProfilePhoto[]>([]);
  const [ProfileSavePosts, setSavePost] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
    const t = useTranslations();

  const searchParams = useSearchParams();

  const friendId = searchParams.get("userId");
  const UploadPhotoRef = useRef<HTMLInputElement>(null);


  const { accessToken, isLoading: isAuthLoading } = useAuth();


  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setIsLoading(true);
      setError(null);
      setProfile(null);
      setPhoto([]);
      try {
        if (isAuthLoading) return;
        if (!accessToken) {
          throw new Error("You are not logged in");
        }

        let profileData: Profile;
        let photosData: ProfilePhoto[];
        let savedPostsData: Post[];
        let posts: { posts: Post[] };

        if (friendId !== null) {
          const userId = friendId;

          // if (!Number.isSafeInteger(userId) || userId <= 0) {
          //   throw new Error("Invalid user ID");
          // }

          [profileData, photosData, posts] = await Promise.all([
            getPublicProfile(friendId),
            getPublicProfilePhoto(friendId),
            getMyPofilePost(accessToken, friendId),

          ]);
          setuserTab(false);
        } else {
          // [profileData, photosData, savedPostsData,posts] = await Promise.all([
          //   getMyProfile(accessToken),
          //   getMyProfilePhoto(accessToken),
          //   getMyProfileSavePhoto(accessToken),
          //   getMyPofilePost(accessToken, friendId),
          // ]);

          [profileData, photosData,] = await Promise.all([
            getMyProfile(accessToken),
            getMyProfilePhoto(accessToken),
            // getMyProfileSavePhoto(accessToken),
            // getMyPofilePost(accessToken, friendId),
          ]);

          setuserTab(true);
          // setSavePost(savedPostsData);
        }


        if (cancelled) return;

        setProfile(profileData);
        setPhoto(photosData);
        // setpostsFeed(posts.posts ?? []);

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
  }, [friendId, accessToken, isAuthLoading]);

  function handelUpoadPhoto(event: React.ChangeEvent<HTMLInputElement>){
    const file = event.target.files?.[0];

    if (!file) return;
    if (!file.type.startsWith("image/")) {
      return;
    }

    uploadPhoto(accessToken, file);

  }

  // const isOwns = profile?.userId ===

  function handleDeletePhoto(photoId: number) {
    DeletePhoto(photoId);
  }
 


  return (
    <main className="min-h-screen bg-[#ebebeb] p-4 flex flex-col ">

      {isLoading ? (
          <Skeleton loading={"profile"}/>
        ) 
        : error ? (
            // <ProfileError error={"profile"}/>
          <p className="text-red-500">{error}</p>
        ) 
        : (
          <div className="relative flex-1 rounded-2xl bg-white">
            <input
              ref={UploadPhotoRef}
              type="file"
              accept="image/*"
              onChange={handelUpoadPhoto}
            />

            {/* Cover image */}
            < ImageCover coverUrl={profile?.coverUrl ?? null} />

            {/* Avatar image*/}
            < ImageAvatar avatarUrl={profile?.avatarUrl ?? null} />

            {/* Space below avatar */}
            <div className="h-12" />

            {/* Profile information and buttons */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6">

              {/* User information */}
              {/* < InfoUser /> */}



              <div className=" h-full w-[350px]">
                <h1 className="text-2xl font-bold">{profile?.fullName ?? "Unknown user"}</h1>
                <p className="text-xl font-medium text-[#6B7280]">@{profile?.username ?? ""}</p>
                <p className="mt-2">{profile?.bio ?? "No bio yet."}</p>
              </div>

              {/* Profile actions */}
              <div className="ml-auto self-end md:self-start flex items-center gap-2 font-medium">

                {userTab === true ?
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
                {userTab === true ?
                  <button
                    type="button"
                    className="rounded-lg bg-[#F3F4F6] px-4 py-2 flex items-center gap-2"
                  >
                    < Share2 className="w-5 h-5" />
                    Share
                  </button>
                  :
                  <Link
                    href="/chat"
                    className="rounded-lg bg-[#F3F4F6] px-4 py-2 flex items-center gap-2"
                  >
                    < MessageCircle className="w-5 h-5" />
                    message
                  </Link>
                }
              </div>
            </div>

            <div className="h-12" />
            {/* FAN */}
            {profile?.role === "FAN" ?
              <div className="border-t border-[#E5E7EB] p-6">

                <div className="flex gap-6">
                  <button
                    type="button"
                    onClick={() => setActiveTab("posts")}
                    className={`  flex items-center gap-3 ${activeTab === "posts" ? "font-semibold text-[#0055FF] border-b-[3px] border-[#0055FF] pb-3" : "text-[#6B7280] pb-3"}`}
                  >
                    <Grid3X3 className="w-4 h-4" />
                    Posts
                  </button>

                  {/* <button
                    type="button"
                    onClick={() => setActiveTab("saved posts")}
                    className={`text-[#6B7280] pb-3 flex items-center gap-3 ${activeTab === "saved posts" ? "font-semibold text-[#0055FF] border-b-[3px] border-[#0055FF] pb-3" : "text-[#6B7280] pb-3"}`}
                  >
                    <Bookmark className="" />
                    Saved Posts
                  </button> */}

                  <button
                    type="button"
                    onClick={() => UploadPhotoRef.current?.click()}
                    className="ml-auto -mt-2 flex items-center gap-3 rounded-xl bg-[#0055FF] hover:bg-[#3b3bff] px-4 py-2 text-white"
                  >
                    <ImageUp />
                    Upload Photo
                  </button>
                </div>

                <div className="border-t border-[#E5E7EB]" />
                {/* saved posts and posts image */}
                {activeTab === "posts" ?
                  <div className="mt-4 grid grid-cols-3 gap-0.5 lg:grid-cols-4">
                    {profilePhotos.map((photo) => (
                      <ImagePhoto
                        key={photo.id}
                        setSelectedPhoto={setSelectedPhoto}
                        src={`http://localhost:3003/images/photos/${photo.imageUrl}`}
                        alt={`Profile photo ${photo.id}`}
                        onDelete={
                          userTab
                            ? () => handleDeletePhoto(photo.id)
                            : undefined
                        }
                      />
                    ))}
                  </div>

                  :
                  
                  <div className="mt-4 grid grid-cols-3 gap-0.5 lg:grid-cols-4">
                    {ProfileSavePosts.map((post) => (
                      <p>post.content</p>
                      //   <ImagePhoto
                      //     key={post.id}
                      //     setSelectedPhoto={setSelectedPhoto}
                      //     src={`http://localhost:3002/images/photos/${post.media}`}
                      //     alt={`Profile photo ${post.id}`}
                      //   />
                    ))}
                  </div>


                }
              </div>

              :

              <>
                <FillField />
                {postsFeed.length === 0 ? (
                    <div className="flex flex-col items-center justify-center bg-transparent rounded-xl p-10 text-center">

                        <Newspaper className="w-12 h-12 text-[#0055FF] mb-4" />

                        <h2 className="text-xl font-semibold text-[#111111]">
                            {t("noPostsTitle")}
                        </h2>

                        <p className="text-sm text-[#6B7280] mt-2">
                            {t("noPostsDescription")}
                        </p>

                    </div>
                ) : (
                    postsFeed.map((post) => (
                        <PostCard key={post.id} post={post} />
                    ))
                )}

              </>
            }

            <div className="h-12" />

          </div>
        )}
    </main>
  );
}