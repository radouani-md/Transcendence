import { Newspaper } from "lucide-react";
import PostCard from "@/components/PostCard";
import type { Ref } from "react";

type Post = React.ComponentProps<typeof PostCard>["post"];

type PostsFeedProps = {
    posts: Post[];
    observerRef: Ref<HTMLDivElement>;
    t: (key: "noPostsTitle" | "noPostsDescription") => string;
};

export default function PostsFeed({ posts, observerRef, t }: PostsFeedProps) {
    return (
        <>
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
                    <PostCard key={post.id} post={post} />
                ))
            )}

            <div ref={observerRef} />
        </>
    );
}