
"use client";
import Image from "next/image";
import Link from "next/link";
import {  Ellipsis ,Share2, Grid3X3, Bookmark, Heart, MessageCircleMore, Bell, Newspaper, ImageUp, Images, Video, ArrowRight, ChevronRight, Shirt } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import ImagePost from "@/components/profile/ImagePost";
import ImageAvatar from "@/components/profile/ImageAvatar";
import ImageCover from "@/components/profile/ImageCover";
import ImagePhoto from "@/components/profile/ImagePhoto";
import { getMyProfile, getMyProfilePhoto, getPublicProfile, getPublicProfilePhoto, uploadPhoto, getMyPofilePost, DeletePhoto, sendMessage } from "@/lib/api/profile";
// import {getPublicProfile, getPublicUser} from "@/lib/api/publicProfile";
import type { Profile, ProfilePhoto } from "@/types/profile";
import type { Post ,PostsResponseProfile} from "@/types/post";
import PostCard from "@/components/PostCard";
import {useAuth} from "@/context/AuthContext";
import { useSearchParams } from "next/navigation";
import  FillField  from "@/components/FillField";
import { useTranslations } from "next-intl";
import ProfileErrorPage from "@/components/profile/ErrorPage";
import ProfileLoadingPage from "@/components/profile/LoadingPage";
import { useRouter, useSearchParams } from "next/navigation";



export default function ProfilePage() {
  // react
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profilePhotos, setPhoto] = useState<ProfilePhoto[]>([]);
  const [postsFeed, setpostsFeed] = useState<Post[]>([]);
  // react
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { accessToken, isLoading: isAuthLoading } = useAuth();
  const UploadPhotoRef = useRef<HTMLInputElement>(null);
  // Nextjs
  const searchParams = useSearchParams();
  const friendId = searchParams.get("userId");

  const [activeTab, setActiveTab] = useState<"Posts" | "Photos" | "Videos">("Posts");
  const [userTab, setuserTab] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const t = useTranslations("Profile");
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setIsLoading(true);
      setError(null);
      setProfile(null);
      setPhoto([]);
      try {
        if (isAuthLoading)
          return;
        if (!accessToken) {
          throw new Error("You are not logged in");
        }

        let profileData: Profile;
        let photosData: ProfilePhoto[];
        let posts: { posts: Post[] };

        if (friendId !== null) {

          [profileData, photosData, posts] = await Promise.all([
            getPublicProfile(friendId),
            getPublicProfilePhoto(friendId),
            getMyPofilePost(accessToken, friendId),

          ]);

          setuserTab(false);
        } else {

          [profileData, photosData,posts] = await Promise.all([
            getMyProfile(accessToken),
            getMyProfilePhoto(accessToken),
            getMyPofilePost(accessToken, friendId),
          ]);

          setuserTab(true);
        }

        if (cancelled) return;

        setProfile(profileData);
        setPhoto(photosData);
        setpostsFeed(posts.posts ?? []);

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

  function handleDeletePhoto(photoId: number) {
    DeletePhoto(photoId);
  }

  async function handeMessage() {
    if (!friendId) return;

    try {
      const conversation = await sendMessage(accessToken, friendId);
      router.push(
        `/chat?userId=${encodeURIComponent(friendId)}&conversationId=${encodeURIComponent(conversation.id)}`,
      );
    } catch (err) {
      console.error("Failed to open conversation:", err);
    }
  } 
 
  const visiblePosts = postsFeed.filter((post) => {
    if (activeTab === "Posts") return true;
    const mediaType = activeTab === "Photos" ? "IMAGE" : "VIDEO";
    return post.media?.some((media) => media.type === mediaType) ?? false;
  });


  return (
    <main className="min-h-screen bg-[#edf0f4] px-3 py-5 sm:px-6">

      {isLoading ? (
        <ProfileLoadingPage />
      ) : error ? (
        <ProfileErrorPage />
      ) : (
        <div className="mx-auto w-full max-w-[12000px] space-y-5">

          {/* PROFILE HEADER */}
          <div className="relative rounded-2xl bg-white shadow-sm">
            <input
              ref={UploadPhotoRef}
              type="file"
              accept="image/*"
              onChange={handelUpoadPhoto}
              className="hidden"
            />

            {/* Cover image */}
            <ImageCover coverUrl={profile?.coverUrl ?? null} />

            {/* Avatar image */}
            <ImageAvatar avatarUrl={profile?.avatarUrl ?? null} />

            {/* Space below avatar */}
            <div className="h-12" />

            {/* Profile information and buttons */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6">

                {/* User information */}
                <div className=" h-full w-[350px]">
                  <h1 className="text-2xl font-bold">{profile?.fullName ?? "Unknown user"}</h1>
                  <p className="text-xl font-medium text-[#6B7280]">
                    <bdi dir="ltr">  
                      @{profile?.username ?? ""}
                    </bdi>
                  </p>
                  <p className="mt-2">{profile?.bio ?? t("noBio")}</p>
                </div>

                {/* Profile actions */}
                <div className="ms-auto self-end md:self-start flex items-center gap-2 font-medium">

                  {userTab === true ?
                    <Link
                      href="/settings"
                      className="rounded-lg bg-[#0055FF] px-4 py-2 text-white"
                    > {t("editProfile")} </Link>
                    :
                    <button
                      type="button"
                      onClick={() => handeMessage()}
                      className="rounded-lg bg-[#0055FF] text-white px-4 py-2 flex items-center gap-2"
                    >
                      < MessageCircleMore className="text-white w-5 h-5" />
                      {t("message")}
                    </button>
                  }

                  {/* Share */}
                  <button
                    type="button"
                    className="rounded-lg bg-[#FF4D00] text-white px-4 py-2 flex items-center gap-2"
                  >
                    < Share2 className="text-white w-5 h-5" />
                    {t("share")}
                  </button>
                  
                </div>
              </div>

            {/* Profile tabs */}
            <div className="mx-5 flex flex-wrap items-center gap-4 border-b border-[#E5E7EB] sm:gap-6">
              <button
                type="button"
                onClick={() => setActiveTab("Posts")}
                className={`flex items-center gap-2 border-b-[3px] px-2 py-3 text-sm font-semibold ${profile?.role === "FAN" || activeTab === "Posts" ? "border-[#0055FF] text-[#0055FF]" : "border-transparent text-[#6B7280]"}`}
              >
                <Grid3X3 className="h-5 w-5" />
                {t("posts")}
              </button>

              {profile?.role !== "FAN" && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveTab("Photos")}
                    className={`flex items-center gap-2 border-b-[3px] px-2 py-3 text-sm font-medium ${activeTab === "Photos" ? "border-[#0055FF] text-[#0055FF]" : "border-transparent text-[#6B7280]"}`}
                  >
                    <Images className="h-5 w-5" />
                    {t("photos")}
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("Videos")}
                    className={`flex items-center gap-2 border-b-[3px] px-2 py-3 text-sm font-medium ${activeTab === "Videos" ? "border-[#0055FF] text-[#0055FF]" : "border-transparent text-[#6B7280]"}`}
                  >
                    <Video className="h-5 w-5" />
                    {t("videos")}
                  </button>
                </>
              )}

              {profile?.role === "FAN" && userTab && (
                <button
                  type="button"
                  onClick={() => UploadPhotoRef.current?.click()}
                  className="ml-auto flex items-center gap-2 rounded-lg bg-[#0055FF] px-4 py-2 text-sm text-white hover:bg-[#3b3bff]"
                >
                  <ImageUp className="h-5 w-5" />
                  {t("uploadPhoto")}
                </button>
              )}
            </div>
            <div className="h-4" />
          </div>

          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)]">

            {/* FAN */}
            {profile?.role === "FAN" ? (
              <div className="rounded-2xl bg-white p-4 shadow-sm">

                {/* Posts images */}
                {profilePhotos.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-xl py-24 text-center">
                    <Newspaper className="mb-4 h-12 w-12 text-[#0055FF]" />
                    <h2 className="text-xl font-semibold text-[#111111]">
                      {t("noPosts")}
                    </h2>
                    <p className="mt-2 text-sm text-[#6B7280]">
                      {t("noPostsDescription")}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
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
                )}
              </div>
            ) : (

              /* CLUB: create post and posts */
              <div className="flex min-w-0 flex-col gap-4">
                {userTab === true && (
                  <FillField userId={profile?.userId} />
                )}

                {visiblePosts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl bg-white px-4 py-24 text-center shadow-sm">
                    <Newspaper className="mb-4 h-12 w-12 text-[#0055FF]" />
                    <h2 className="text-xl font-semibold text-[#111111]">
                      {t("noPostsTitle")}
                    </h2>
                    <p className="mt-2 text-sm text-[#6B7280]">
                      {t("noPostsDescription")}
                    </p>
                  </div>
                ) : (
                  <div className="flex min-w-0 flex-col gap-4">
                    {visiblePosts.map((post) => (
                      <PostCard key={post.id} post={post} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* RIGHT SIDE: static design, no API needed */}
            <aside className="hidden min-w-0 flex-col gap-3 lg:flex lg:sticky lg:top-24 lg:self-start">

              {/* Matchday card */}
              <div className="relative isolate min-h-[300px] overflow-hidden rounded-2xl bg-[#08182e] text-white shadow-sm">
                <Image
                  src="/images/matchday-stadium.png"
                  alt="Football stadium at night"
                  fill
                  sizes="(min-width: 1024px) 33vw, 100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-r from-[#08182e]/95 via-[#08182e]/55 to-transparent" />

                <div className="relative z-10 flex min-h-[300px] flex-col items-start p-6">
                  <div className="flex items-center gap-3">
                    <p className="text-xs font-semibold tracking-[4px]">{t("matchday")}</p>
                    <span className="h-0.5 w-10 bg-[#FF4D00]" />
                  </div>

                  <h2 className="mt-3 text-5xl font-black italic leading-[0.95] tracking-tight">
                    {t("game")}<br />{t("on")}
                  </h2>
                  <p className="mt-2 max-w-[200px] text-base leading-snug text-gray-100">
                    {t("matchDescription")}
                  </p>

                  <Link
                    href="/matches"
                    className="mt-4 flex items-center gap-2 rounded-xl bg-[#0055FF] px-4 py-3 text-sm font-semibold hover:bg-blue-700"
                  >
                    {t("exploreMatches")}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {/* Matchday essentials */}
              <div className="rounded-2xl bg-white p-4 shadow-sm">
                <h2 className="mb-2 text-lg font-bold text-[#111111]">
                  {t("matchdayEssentials")}
                </h2>

                <Link
                  href="/marketplace"
                  className="flex items-center gap-3 rounded-lg px-1 py-3 hover:bg-[#F3F4F6]"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF0E8] text-[#FF4D00]">
                    <Shirt className="h-6 w-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-[#111111]">{t("marketplace")}</h3>
                    <p className="text-xs text-[#6B7280]">{t("marketplaceDescription")}</p>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-[#6B7280]" />
                </Link>

                <div className="border-t border-[#E5E7EB]" />

                <Link
                  href="/chat"
                  className="flex items-center gap-3 rounded-lg px-1 py-3 hover:bg-[#F3F4F6]"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0055FF]">
                    <MessageCircleMore className="h-6 w-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-[#111111]">{t("chat")}</h3>
                    <p className="text-xs text-[#6B7280]">{t("chatDescription")}</p>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-[#6B7280]" />
                </Link>
              </div>
            </aside>
          </div>

          <div className="h-12" />
        </div>
      )}
    </main>
  );
}




































// "use client";
// import Image from "next/image";
// import Link from "next/link";
// import {  Ellipsis ,Share2, Grid3X3, Bookmark, Heart, MessageCircleMore, Bell, Newspaper, ImageUp } from "lucide-react";
// import { useState, useEffect, useRef } from "react";
// import ImagePost from "@/components/profile/ImagePost";
// import ImageAvatar from "@/components/profile/ImageAvatar";
// import ImageCover from "@/components/profile/ImageCover";
// import ImagePhoto from "@/components/profile/ImagePhoto";
// import { getMyProfile, getMyProfilePhoto, getPublicProfile, getPublicProfilePhoto, uploadPhoto, getMyPofilePost, DeletePhoto } from "@/lib/api/profile";
// // import {getPublicProfile, getPublicUser} from "@/lib/api/publicProfile";
// import type { Profile, ProfilePhoto } from "@/types/profile";
// import type { Post ,PostsResponseProfile} from "@/types/post";
// import PostCard from "@/components/PostCard";
// import {useAuth} from "@/context/AuthContext";

// import { useSearchParams } from "next/navigation";
// import  FillField  from "@/components/FillField";
// import { useTranslations } from "next-intl";


// import ProfileErrorPage from "@/components/profile/ErrorPage";
// import ProfileLoadingPage from "@/components/profile/LoadingPage";


// export default function ProfilePage() {

//   const [postsFeed, setpostsFeed] = useState<Post[]>([]);
//   const [userTab, setuserTab] = useState(true);
//   const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
//   const [profile, setProfile] = useState<Profile | null>(null);
//   const [profilePhotos, setPhoto] = useState<ProfilePhoto[]>([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//     const t = useTranslations();

//   const searchParams = useSearchParams();

//   const friendId = searchParams.get("userId");
//   const UploadPhotoRef = useRef<HTMLInputElement>(null);


//   const { accessToken, isLoading: isAuthLoading } = useAuth();


//   useEffect(() => {
//     let cancelled = false;

//     async function loadData() {
//       setIsLoading(true);
//       setError(null);
//       setProfile(null);
//       setPhoto([]);
//       try {
//         if (isAuthLoading) return;
//         if (!accessToken) {
//           throw new Error("You are not logged in");
//         }

//         let profileData: Profile;
//         let photosData: ProfilePhoto[];
//         let posts: { posts: Post[] };

//         if (friendId !== null) {
//           const userId = friendId;

//           [profileData, photosData, posts] = await Promise.all([
//             getPublicProfile(friendId),
//             getPublicProfilePhoto(friendId),
//             getMyPofilePost(accessToken, friendId),

//           ]);

//           setuserTab(false);
//         } else {

//           [profileData, photosData,posts] = await Promise.all([
//             getMyProfile(accessToken),
//             getMyProfilePhoto(accessToken),
//             getMyPofilePost(accessToken, friendId),
//           ]);

//           setuserTab(true);
//         }

//         if (cancelled) return;

//         setProfile(profileData);
//         setPhoto(photosData);
//         setpostsFeed(posts.posts ?? []);

//       } catch (error) {
//         if (cancelled) return;

//         console.error("Failed to load profile:", error);
//         setError("Failed to load profile");
//       } finally {
//         if (!cancelled) {
//           setIsLoading(false);
//         }
//       }
//     }

//     loadData();

//     return () => {
//       cancelled = true;
//     };
//   }, [friendId, accessToken, isAuthLoading]);

//   function handelUpoadPhoto(event: React.ChangeEvent<HTMLInputElement>){
//     const file = event.target.files?.[0];

//     if (!file) return;
//     if (!file.type.startsWith("image/")) {
//       return;
//     }

//     uploadPhoto(accessToken, file);

//   }

//   // const isOwns = profile?.userId ===

//   function handleDeletePhoto(photoId: number) {
//     DeletePhoto(photoId);
//   }
 


//   return (
//     <main className="min-h-screen bg-[#ebebeb] p-4 flex flex-col ">
      
//       {isLoading ? (
//           <ProfileLoadingPage />
//         ) 
//         : error ? (
//             <ProfileErrorPage />
//         ) 
//         : (
//           <div >
//             <div className="relative flex-1 rounded-2xl bg-white">
//               <input
//                 ref={UploadPhotoRef}
//                 type="file"
//                 accept="image/*"
//                 onChange={handelUpoadPhoto}
//               />

//               {/* Cover image */}
//               < ImageCover coverUrl={profile?.coverUrl ?? null} />

//               {/* Avatar image*/}
//               < ImageAvatar avatarUrl={profile?.avatarUrl ?? null} />

//               {/* Space below avatar */}
//               <div className="h-12" />

//               {/* Profile information and buttons */}
//               <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6">

//                 {/* User information */}

//                 <div className=" h-full w-[350px]">
//                   <h1 className="text-2xl font-bold">{profile?.fullName ?? "Unknown user"}</h1>
//                   <p className="text-xl font-medium text-[#6B7280]">@{profile?.username ?? ""}</p>
//                   <p className="mt-2">{profile?.bio ?? "No bio yet."}</p>
//                 </div>

//                 {/* Profile actions */}
//                 <div className="ml-auto self-end md:self-start flex items-center gap-2 font-medium">

//                   {userTab === true ?
//                     <Link
//                       href="/settings"
//                       className="rounded-lg bg-[#0055FF] px-4 py-2 text-white"
//                     > Edit Profile </Link>
//                     :
//                     <Link
//                       href="/chat"
//                       className="rounded-lg bg-[#0055FF] text-white px-4 py-2 flex items-center gap-2"
//                     >
//                       < MessageCircleMore className="text-white w-5 h-5" />
//                       Message
//                     </Link>
//                   }

//                   {/* Share */}
//                   <button
//                     type="button"
//                     className="rounded-lg bg-[#FF4D00] text-white px-4 py-2 flex items-center gap-2"
//                   >
//                     < Share2 className="text-white w-5 h-5" />
//                     Share
//                   </button>
                    
//                 </div>
//               </div>
//             </div>
//             <div className="" />

//             {/* FAN */}
//             {profile?.role === "FAN" ?
//               <div className="border-t border-[#E5E7EB] p-6">
//                 {/* Posts */}
//                 <div className="flex gap-6">
//                   <button
//                     type="button"
//                     className={"flex items-center gap-3 font-semibold text-[#0055FF] border-b-[3px] border-[#0055FF] pb-3"}
//                   >
//                     <Grid3X3 className="w-4 h-4" />
//                     Posts
//                   </button>

//                   {/* Upload Photo */}
//                   <button
//                     type="button"
//                     onClick={() => UploadPhotoRef.current?.click()}
//                     className="ml-auto -mt-2 flex items-center gap-3 rounded-xl bg-[#0055FF] hover:bg-[#3b3bff] px-4 py-2 text-white"
//                   >
//                     <ImageUp />
//                     Upload Photo
//                   </button>
//                 </div>

//                 <div className="border-t border-[#E5E7EB]" />

//                 {/* posts image */}
//                 {profilePhotos.length === 0 ?
                
//                   <div className="flex flex-col items-center justify-center bg-transparent rounded-xl p-40 text-center">

//                       <Newspaper className="w-12 h-12 text-[#0055FF] mb-4" />

//                       <h2 className="text-xl font-semibold text-[#111111]">
//                           {t("noPostsTitle")}
//                       </h2>

//                       <p className="text-sm text-[#6B7280] mt-2">
//                           {t("noPostsDescription")}
//                       </p>

//                   </div>
//                 :
//                   <div className="mt-4 grid grid-cols-3 gap-0.5 lg:grid-cols-4">
//                     {profilePhotos.map((photo) => (
//                       <ImagePhoto
//                         key={photo.id}
//                         setSelectedPhoto={setSelectedPhoto}
//                         src={`http://localhost:3003/images/photos/${photo.imageUrl}`}
//                         alt={`Profile photo ${photo.id}`}
//                         onDelete={
//                           userTab
//                             ? () => handleDeletePhoto(photo.id)
//                             : undefined
//                         }
//                       />
//                     ))}
//                   </div>
//                 }

//               </div>

//               :

//               <>
//                 {userTab === true &&
//                 <div className="mx-auto flex w-full max-w-10xl flex-col gap-5 px-2 py-6">
//                   <FillField userId={profile?.userId}/>

//                 </div>
//                 }
//                 {postsFeed.length === 0 ? (
//                     <div className="flex flex-col items-center justify-center bg-transparent rounded-xl p-30 text-center">

//                         <Newspaper className="w-12 h-12 text-[#0055FF] mb-4" />

//                         <h2 className="text-xl font-semibold text-[#111111]">
//                             {t("noPostsTitle")}
//                         </h2>

//                         <p className="text-sm text-[#6B7280] mt-2">
//                             {t("noPostsDescription")}
//                         </p>

//                     </div>
//                 ) : (

//                     <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-6">
//                       {postsFeed.map((post) => (
//                           <PostCard key={post.id} post={post} />
//                       ))}
                  
//                     </div>
//                 )}

//               </>
//             }

//             <div className="h-12" />

//           </div>
//         )}
//     </main>
//   );
// }