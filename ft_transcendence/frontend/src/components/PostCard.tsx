'use client'

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import profile from "../../public/images/mradouan7.jpg";
import lamin from "../../public/images/imgae1.jpg";
import lamin1 from "../../public/images/imgae2.jpg";
import { ImageIcon, MessageCircle, Heart, SendHorizontal, Ellipsis, Trash2 } from 'lucide-react'
import { ProfilePicture } from "./ProfilePicture";
import { ClubPost, CommentP, CommentsResponse, Post, PostMedia } from "@/types/post";
import { likePost, unlikePost } from "@/lib/api/reaction";
import { MdClear } from "react-icons/md";
import CommentCard from "./CommentCard";
import { getComments, postComment } from "@/lib/api/comment";
import { ToastContainer, Bounce, toast } from "react-toastify";
import { deletePost } from "@/lib/api/social";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { Profile } from "@/types/profile";
import { getPublicProfile } from "@/lib/api/profile";
import VideoPlayer from "./VideoPlayer";
import { useAuth } from "@/context/AuthContext";


type ClubCardProps = {
    name: string;
    description: string;
}

type PostCardProps = {
    post: Post;
};

export default function PostCard({ post }: PostCardProps) {
    const { accessToken, isLoading, user } = useAuth();


    const toastId = `comments-${post.id}`;
    const [isDeleted, seIsDeleted] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [comments, setComments] = useState<CommentP[]>([]);
    const [nextCursor, setNextCursor] = useState<number | null>(null);
    const [hasMoreComments, setHasMoreComments] = useState(true);
    const [text, setText] = useState('');
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const observerRef = useRef<HTMLDivElement | null>(null);
    const loadingRef = useRef(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const [isFetching, setIsFetching] = useState(true);


    const [isLiked, setLike] = useState(
        post.isLiked ?? (post._count.reactions ?? 0) > 0
    );
    const [likesCount, setLikesCount] = useState(post._count.reactions);
    const [isCommented, setComment] = useState(false);
    const [commentsCount, setCommentsCount] = useState(post._count.comments);
    const dialogRef = useRef<HTMLDialogElement | null>(null);
    const t = useTranslations();



    const [profile, setProfile] = useState<Profile | null>(null);
    const [profileT, setProfileT] = useState<Profile | null>(null);

    useEffect(() => {

        getPublicProfile(accessToken, post.userId)
            .then(setProfile)
            .catch(console.error);
    }, [post.userId]);

    useEffect(() => {

        if (!accessToken || isLoading || user?.role === "ADMIN") return;

        getPublicProfile(accessToken, user?.id)
            .then(setProfileT)
            .catch(console.error);
    }, [accessToken]);


    async function loadMoreComments() {
        if (
            !accessToken ||
            isLoading ||
            isFetching ||
            !hasMoreComments ||
            nextCursor === null ||
            loadingRef.current
        ) return;

        loadingRef.current = true;
        setIsLoadingMore(true);

        try {
            const data: CommentsResponse = await getComments(accessToken, post.id, nextCursor);
            setComments((prev) => {
                const newComments = data.comments.filter(
                    (comment) => !prev.some((p) => p.id === comment.id)
                );

                return [...prev, ...newComments];
            });

            setNextCursor(data.nextCursor);
            setHasMoreComments(data.hasMoreComments);

        } catch (error) {
            console.error("Failed to fetch users:", error);
            setHasMoreComments(false);
        } finally {
            loadingRef.current = false;
            setIsLoadingMore(false);
        }
    }

    useEffect(() => {
        if (!accessToken || isLoading) return;
        let cancelled = false;

        async function fetchComments() {
            loadingRef.current = true;
            setIsFetching(true);


            try {
                const data: CommentsResponse = await getComments(accessToken, post.id);
                if (cancelled) return;

                setComments(data.comments);
                setNextCursor(data.nextCursor);
                setHasMoreComments(data.hasMoreComments);
            }
            catch (error) {
                console.error("Failed to fetch comments:", error);
            }
            finally {
                if (!cancelled) {
                    setIsFetching(false);
                    loadingRef.current = false;

                }
            }
        }
        fetchComments();

        return () => {
            cancelled = true;
        };

    }, [accessToken, isLoading, post.id]);

    async function increaseDecreaseLikes() {
        try {
            if (!isLiked) {
                await likePost(accessToken, post.id);
                setLikesCount((prev) => prev + 1);
            }
            else {
                await unlikePost(accessToken, post.id);
                setLikesCount((prev) => prev - 1)
            }
            setLike((prev) => !prev);

        }
        catch (error) {
            console.log("Failed to update reaction:", error);
        }

    }

    async function postCommentHandler() {

        if (!accessToken || isLoading || !text.trim()) return;
        if (text.length > 250){
            toast.info(t("fieldTooLongToast"));
            return;
        }
        

        try {
            await postComment(accessToken, post.id, text);
            setText('');
            toast.success(t("commentAddedToast"), {
                containerId: toastId,
                autoClose: 3000,
            })
            const data = await getComments(accessToken, post.id);
            setComments(data.comments);
            setCommentsCount((prev) => prev + 1);

        }
        catch (error) {
            toast.error(t("addCommentFailedToast"), {
                containerId: "comments-toast"
            })
            console.log("Failed to post comment:", error);
        }

    }

    useEffect(() => {
        if (!isMenuOpen) return;

        function handleClickOutside(event: PointerEvent) {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target as Node)
            ) {
                setIsMenuOpen(false);
            }
        }

        document.addEventListener("pointerdown", handleClickOutside);

        return () => {
            document.removeEventListener("pointerdown", handleClickOutside);
        };
    }, [isMenuOpen]);

    async function deletePostHnadler() {

        if (!accessToken || isLoading)
            throw new Error("Token missing");
        try {
            await deletePost(accessToken, post.id);
            setIsMenuOpen(false);
            seIsDeleted(true);
            toast.success(t("postDeletedToast"))
        }
        catch (error) {
            toast.error(t("deletePostFailedToast"))
        }

    }


    useEffect(() => {
        const element = observerRef.current;

        if (
            !element ||
            !accessToken ||
            isLoading ||
            isFetching ||
            isLoadingMore ||
            !hasMoreComments ||
            nextCursor === null
        ) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !loadingRef.current) {
                    loadMoreComments();
                }
            },
            {
                threshold: 0.1,
            }
        );

        observer.observe(element);

        return () => observer.disconnect();

    }, [
        accessToken,
        isLoading,
        isFetching,
        isLoadingMore,
        hasMoreComments,
        nextCursor,
    ]);



    const confirmDelete = () => {
        toast(
            ({ closeToast }) => (
                <div>
                    <p className="text-black">{t("confirmDeletePost")}</p>

                    <p className="text-black">{t("deletePostWarning")}</p>

                    <div className="flex gap-2 mt-4">
                        <button className="cursor-pointer px-3 py-2 rounded-lg hover:bg-[#e6e0e0]" onClick={closeToast}>
                            {t("cancel")}
                        </button>

                        <button
                            onClick={async () => {
                                try {
                                    await deletePostHnadler();
                                    closeToast();
                                } catch (error) {
                                    toast.error(t("deletePostFailedToast"));
                                }
                            }}
                            className="bg-red-500 text-white px-3 py-2 rounded-lg cursor-pointer hover:bg-[#fb2c36d2]"
                        >
                            {t("delete")}
                        </button>
                    </div>
                </div>
            ),
            {
                position: "bottom-right",
                closeButton: false
            }
        );
    };



    return (
        <article className={`bg-white rounded-xl border border-[#E5E7EB] p-4 ${isDeleted ? "hidden" : ""}`}>
            <div className="flex flex-col gap-4">
                <div className="flex justify-between">
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center gap-4">
                            <Link href={`/profile?userId=${post.userId}`}>

                                <ProfilePicture path={`/images/users/${profile?.avatarUrl}`} size="size-12" />

                            </Link>
                            <div>
                                <p className="text-sm font-semibold"> {profile?.fullName} </p>
                                <p className="text-xs text-[#6B7280]">@{profile?.username} </p>
                            </div>
                        </div>

                    </div>
                    {user?.id === post.userId && (
                        <div className="relative" ref={menuRef}>

                            <button
                                type="button"
                                onClick={() => setIsMenuOpen((prev) => !prev)}
                                className="p-2 rounded-lg text-[#6B7280] hover:bg-[#F3F4F6] cursor-pointer shrink-0"
                                aria-label="Post options"
                            >
                                <Ellipsis className="size-5" />
                            </button>
                            {isMenuOpen && (
                                <div className="absolute right-0 top-7 mt-2 w-44 bg-white border border-[#E5E7EB] rounded-lg shadow-lg p-1 z-70">
                                    <button
                                        type="button"
                                        onClick={confirmDelete}
                                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[#EF4444] hover:bg-[#FEF2F2] rounded-md cursor-pointer"
                                    >
                                        <Trash2 className="size-4" />
                                        <span>{t("deletePost")}</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
                <div>
                    <p className="wrap-break-word">{post.content}</p>
                </div>
                {post.media.length > 0 && post.media[0].type === "IMAGE" && (   //change the prisma from multiple image or video to one image or video 
                    <Image
                        src={`/${post.media[0].url}`} // 1280 × 720 px
                        alt="Post image"
                        width={0}
                        height={0}
                        unoptimized
                        className="w-full rounded-2xl h-64 sm:h-100 object-cover"
                    />
                )}

                {post.media.length > 0 && post.media[0].type === "VIDEO" && (
                    <VideoPlayer path={`/${post.media[0].url}`} />
                )}
                <div className="border-t border-[#E5E7EB]" />

                <div className="flex items-center gap-2">
                    {/* text-[#FF4D00]  text-[#0055FF]*/}
                    <button
                        type="button"
                        onClick={increaseDecreaseLikes}
                        className={`flex items-center gap-2 px-2 sm:px-3 py-2 font-medium  hover:text-[#FF4D00] ${isLiked ? "text-[#FF4D00]" : "text-[#6B7280]"} rounded-lg cursor-pointer transition-colors duration-200`}
                    >
                        <Heart className={`w-5 h-5 ${isLiked ? "text-[#FF4D00] fill-[#FF4D00]" : "transparent"}`} />
                        <span>{likesCount}</span>
                    </button>

                    <button
                        onClick={() => dialogRef.current?.showModal()}
                        className={`flex items-center gap-2 px-2 sm:px-3 py-2 hover:text-[#0055FF] ${isCommented ? "text-[#0055FF]" : "text-[#6B7280]"} rounded-lg cursor-pointer transition-colors duration-200`}
                    >
                        <MessageCircle fill={`${isCommented ? "#0055FF" : "transparent"}`} className="w-5 h-5 " />
                        {commentsCount}
                    </button>
                    <dialog
                        ref={dialogRef}
                        className="current-settings-dialoge m-auto w-[80%]  rounded-2xl max-w-4xl h-[80vh] max-h-187.5 sm:w-[85%] lg:w-4xl sm:h-[80dvh]"
                    >

                        <div className="flex flex-col h-full p-2 relative">
                            <ToastContainer
                                position="top-right"
                                autoClose={3000}
                                theme="light"
                                containerId={toastId}
                                closeOnClick={true}
                                pauseOnFocusLoss={false}
                                pauseOnHover={false}
                            />
                            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB] shrink-0">
                                <MessageCircle className="size-6" />
                                <h2 className="font-bold text-[16px]"> {t('commentsTitle')} ({commentsCount}) </h2>
                                <button
                                    onClick={() => dialogRef.current?.close()}
                                    className="cursor-pointer"
                                >
                                    <MdClear className="size-6" />

                                </button>

                            </div>

                            <div className="flex-1 flex flex-col overflow-y-auto p-4 gap-5">

                                {comments.length === 0 ? (
                                    <div className="flex flex-1 flex-col items-center justify-center text-center p-10">

                                        <MessageCircle className="w-12 h-12 text-[#0055FF] mb-4" />

                                        <h2 className="text-xl font-semibold text-[#111111]">
                                            {t("noCommentsTitle")}
                                        </h2>

                                        <p className="text-sm text-[#6B7280] mt-2">
                                            {t("noCommentsDescription")}
                                        </p>

                                    </div>
                                ) : (
                                    comments.map((comment) => (
                                        <CommentCard
                                            key={comment.id}
                                            comment={comment}
                                        />
                                    ))
                                )}
                                <div ref={observerRef} className="h-1 w-full shrink-0" />


                            </div>
                            {user?.role !== "ADMIN" && (
                                <div className="flex items-center gap-3 p-4 border-t border-[#E5E7EB] shrink-0">
                                    <ProfilePicture size="size-12" path={`/images/users/${profileT?.avatarUrl ?? "/images/users/default-avatar.jpeg"}`} />
                                    <input
                                        type="text"
                                        placeholder={t('writeComment')}
                                        value={text}
                                        maxLength={250}
                                        onChange={(e) => setText(e.target.value)}
                                        className={`flex-1 min-w-0 px-4 py-3 bg-[#F3F4F6] rounded-full focus:outline-none ${text.length > 250 ? "border border-[#EF4444]" : "focus:ring-1 focus:ring-[#0055FF]"}`}
                                    />
                                    <button
                                        onClick={postCommentHandler}
                                        className="cursor-pointer hover:text-[#0055FF]"
                                    >
                                        <SendHorizontal className="size-7" />
                                    </button>

                                </div>

                            )}

                        </div>
                    </dialog>

                </div>
            </div>
        </article>
    );
}