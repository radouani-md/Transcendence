'use client'

import ClubCard from "@/components/PostCard";
import Image from "next/image";
import { AwardIcon, CalendarDays, CheckCircle2, ChevronRight, Compass, ImageIcon, MessageCircle, Newspaper, ShieldCheck, Store, Video } from 'lucide-react'
import profile from "../../../../public/images/mradouan7.jpg"
import raja from "../../../../public/images/raja.jpg"
import widad from "../../../../public/images/widad.jpg"
import far from "../../../../public/images/far.jpg"

import PostCard from "@/components/PostCard";
import { ProfilePicture } from "@/components/ProfilePicture";
import { useEffect, useRef, useState } from "react";
import { getPosts, postPostMedia } from "@/lib/api/social";
import { Post, PostsResponse, PostsResponseM } from "@/types/post";
import { toast } from "react-toastify";
import { useTranslations } from "next-intl";
import Link from "next/link";


// add youssef
import { getMyProfile } from "@/lib/api/profile";
import type { Profile } from "@/types/profile";
import FillField from "@/components/FillField";
import PostsFeed from "@/components/PostFeed";


export default function HomePage() {
    const token = 
"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6Miwicm9sZSI6IkNMVUIiLCJpYXQiOjE3OTc1MjAwMjUsImV4cCI6MTc5NzYwNjQyNX0.ZvK5WQz4SfdcirUS93EapREBYYR3Wr-TFLX9qZXTRiU";// club

    // const role = "ADMIN";
    const role2 = "CLUB"
    const [posts, setPosts] = useState<Post[]>([]);
    const [nextCursor, setNextCursor] = useState<number | null>(null);
    const [userId, setUserId] = useState<number | null>(null);//add youssef
    const [hasMorePosts, setHasMorePosts] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const observerRef = useRef<HTMLDivElement | null>(null);
    const loadingRef = useRef(false);
    const t = useTranslations();


    async function loadMorePosts() {
        if (
            !token ||
            !hasMorePosts ||
            nextCursor === null ||
            isLoadingMore ||
            loadingRef.current
        ) return;

        loadingRef.current = true;
        setIsLoadingMore(true);
        try {
            const data = await getPosts(token, nextCursor);
            setPosts((prev) => [...prev, ...data.posts]);
            setNextCursor(data.nextCursor);
            setHasMorePosts(data.hasMorePosts);
        }
        catch (error) {
            console.error("Failed to fetch posts:", error);
        }
        finally {
            loadingRef.current = false;
            setIsLoadingMore(false);
        }
    }



    useEffect(() => {
        if (!token) return;
        let cancelled = false;

        async function fetchPosts() {
            loadingRef.current = true;

            try {
                const data: PostsResponse = await getPosts(token);
                if (cancelled) return;
                setPosts(data.posts);
                setNextCursor(data.nextCursor);
                setHasMorePosts(data.hasMorePosts);
                setUserId(data.userId);// add youssef

                // setPosts((prev) => { console.log(prev); return prev })

            }
            catch (error) {
                console.error("Failed to fetch posts:", error);
            }
            finally {
                loadingRef.current = false;
            }
        }

        fetchPosts();
        return () => {
            cancelled = true;
        };
    }, [token]);

    useEffect(() => {
        const element = observerRef.current;
        if (
            !element ||
            !token ||
            !hasMorePosts ||
            nextCursor === null ||
            isLoadingMore
        ) return;

        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                loadMorePosts();
            }
        });
        observer.observe(element);
        function cleanup() {
            observer.disconnect();
        }
        return cleanup;

    }, [nextCursor, hasMorePosts, isLoadingMore, token]);


    const [profile, setProfile] = useState<Profile | null>(null);

    useEffect(() => {

        if (!token) return;

        async function fetchInfo() {
            const data = await getMyProfile(token);
            setProfile(data);
        }

        fetchInfo();

    }, [token]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-4 lg:p-6">
            <section className="lg:col-span-2 flex flex-col gap-6">
                {(profile?.role === "CLUB") && (
                    <FillField />
                )}
                {posts.length === 0 ? (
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
                    posts.map((post) => (
                        <PostCard key={post.id} post={post}/>
                    ))
                )}

                <div ref={observerRef} />


            </section>

            <aside className="hidden lg:flex flex-col gap-6 p-4 lg:sticky lg:top-24 max-h-[calc(100vh-6rem)]">

                {/* Explore Touchline */}
                <div className="bg-white rounded-xl border border-[#E5E7EB] flex flex-col gap-4 p-5">

                    <div className="flex items-center gap-2">
                        <Compass className="w-5 h-5 text-[#0055FF]" />
                        <h2 className="font-bold text-[15px]">
                            {t("exploreTouchline")}
                        </h2>
                    </div>

                    <div className="border-t border-[#E5E7EB]" />

                    {/* Matches */}
                    <Link
                        href="/matches"
                        className="flex items-center gap-3 rounded-lg hover:bg-[#F3F4F6] p-2 transition"
                    >
                        <div className="bg-[#EFF6FF] rounded-lg p-2">
                            <CalendarDays className="w-5 h-5 text-[#0055FF]" />
                        </div>

                        <div className="flex-1 min-w-0 text-start">
                            <p className="text-sm font-medium text-[#111111]">
                                {t("footballMatches")}
                            </p>
                            <p className="text-xs text-[#6B7280]">
                                {t("exploreFixtures")}
                            </p>
                        </div>

                        <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0 rtl:rotate-180" />
                    </Link>

                    {/* Marketplace */}
                    <Link
                        href="/marketplace"
                        className="flex items-center gap-3 rounded-lg hover:bg-[#F3F4F6] p-2 transition"
                    >
                        <div className="bg-[#FFF0E8] rounded-lg p-2">
                            <Store className="w-5 h-5 text-[#FF4D00]" />
                        </div>

                        <div className="flex-1 min-w-0 text-start">
                            <p className="text-sm font-medium text-[#111111]">
                                {t("marketplace")}
                            </p>
                            <p className="text-xs text-[#6B7280]">
                                {t("buySell")}
                            </p>
                        </div>

                        <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0 rtl:rotate-180" />
                    </Link>

                    {/* Chat */}
                    <Link
                        href="/chat"
                        className="flex items-center gap-3 rounded-lg hover:bg-[#F3F4F6] p-2 transition"
                    >
                        <div className="bg-[#EFF6FF] rounded-lg p-2">
                            <MessageCircle className="w-5 h-5 text-[#0055FF]" />
                        </div>

                        <div className="flex-1 min-w-0 text-start">
                            <p className="text-sm font-medium text-[#111111]">
                                {t("messages")}
                            </p>
                            <p className="text-xs text-[#6B7280]">
                                {t("connectFans")}
                            </p>
                        </div>

                        <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0 rtl:rotate-180" />
                    </Link>

                </div>

                {/* Community Guidelines */}
                <div className="bg-white rounded-xl border border-[#E5E7EB] flex flex-col gap-4 p-5">

                    <div className="flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-[#0055FF]" />
                        <h2 className="font-bold text-[15px]">
                            {t("communityGuidelines")}
                        </h2>
                    </div>

                    <div className="border-t border-[#E5E7EB]" />

                    <div className="flex items-start gap-3">
                        <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                        <p className="text-sm text-[#6B7280]">
                            {t("respectFans")}
                        </p>
                    </div>

                    <div className="flex items-start gap-3">
                        <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                        <p className="text-sm text-[#6B7280]">
                            {t("friendlyDiscussions")}
                        </p>
                    </div>

                    <div className="flex items-start gap-3">
                        <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                        <p className="text-sm text-[#6B7280]">
                            {t("sharePassion")}
                        </p>
                    </div>

                </div>

                {/* Footer */}
                <p className="text-center text-xs text-[#9CA3AF]">
                    {t("footerCopyright")}
                </p>

            </aside>

        </div>
    );
}


