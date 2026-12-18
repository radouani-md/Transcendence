'use client'

import ProductCard from "@/components/ProductCard";
import ProductCardEdit from "@/components/ProductCardEdit";
import { getProduct, postProduct } from "@/lib/api/marketplace";
import { getMyProfile } from "@/lib/api/profile";
import { ProductResponse } from "@/types/product";
import { Product } from "@/types/product";
import { Profile } from "@/types/profile";
import { CloudUpload, Plus, RollerCoaster, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useTranslations } from "use-intl";


export type Role = {
    roles: "FAN" | "CLUB" | "ADMIN";
}

export default function Marcketplace() {
    // const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6Miwicm9sZSI6IkNMVUIiLCJpYXQiOjE3OTcyNzIxMTEsImV4cCI6MTc5NzM1ODUxMX0.AVMK0pA0A8-5KuHxgBTwDHpo4Ncrd2iErazS28b24HI";// club

    const token = 
"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6Miwicm9sZSI6IkNMVUIiLCJpYXQiOjE3OTc1MjAwMjUsImV4cCI6MTc5NzYwNjQyNX0.ZvK5WQz4SfdcirUS93EapREBYYR3Wr-TFLX9qZXTRiU";

    const role: Role = { roles: "CLUB" };
    const [media, setMedia] = useState<File | null>(null);
    const [products, setProduct] = useState<Product[]>([]);
    const [nextCursor, setNextCursor] = useState<number | null>(null);
    const [hasMorePosts, setHasMorePosts] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [titleTxt, setTitleTxt] = useState('')
    const [price, setPrice] = useState('')
    const loadingRef = useRef(false);
    const observerRef = useRef<HTMLDivElement | null>(null);
    const [activeTab, setActiveTab] = useState<"all" | "mine">("all");
    const t = useTranslations();
    const router = useRouter()
    const [profile, setProfile] = useState<Profile | null>(null);


    useEffect(() => {

        if (!token) return;

        getMyProfile(token)
            .then(setProfile)
            .catch(console.error);
    }, []);

    // let activeTab: string = "all";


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
            const data = await getProduct(token, nextCursor);
            setProduct((prev) => [...prev, ...data.newProduct]);
            setNextCursor(data.nextCursor);
            setHasMorePosts(data.hasMoreProduct);
        }
        catch (error) {
            console.error("Failed to fetch products:", error);
        }
        finally {
            loadingRef.current = false;
            setIsLoadingMore(false);
        }
    }



    useEffect(() => {
        if (!token) return;
        let cancelled = false;

        async function fetchProducts() {
            loadingRef.current = true;

            try {
                const data: ProductResponse = await getProduct(token);
                if (cancelled) return;
                setProduct(data.newProduct);
                setNextCursor(data.nextCursor);
                setHasMorePosts(data.hasMoreProduct);

                // setPosts((prev) => { console.log(prev); return prev })

            }
            catch (error) {
                toast.error(t("listProductFailedToast"));
            }
            finally {
                loadingRef.current = false;
            }
        }

        fetchProducts();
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


    async function postProductHandler() {
        if (!token) return;
        if (!media || price === "" || price.length > 7 || !titleTxt.trim()) {
            // console.log(`${media}, ${price}, ${titleTxt}`)
            if (price.length > 7)
                toast.error("Price too large");
            toast.error(t("productFieldsRequiredToast"));
            return;
        }
        try {

            await postProduct(token, media, titleTxt, Number(price));
            setTitleTxt('');
            setPrice('');
            toast.success(t("productListedToast"));
            router.refresh();
        }
        catch (error) {
            console.log("Failed to post Product");
        }
    }

    const visibleProduct = products.filter((product) => {
        if (activeTab === 'all')
            return (true);
        return (product.sellerId === (profile?.id ?? 0) + 1);
    })


    return (
        <div className="flex flex-col gap-6 p-4 lg:p-6">
            <input
                type="file"
                accept="image/*"
                id="photo-upload"
                className="hidden"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file && file?.size > 50 * 1024 * 1024)
                        toast.error(t("productImageTooLargeToast"));
                    else if (file) setMedia(file);

                    if (!file?.type.startsWith('image'))
                        toast.error(t("productImageRequiredToast"));
                }}
            />
            {role.roles !== "ADMIN" && (

                <section className=" bg-white border border-[#E5E7EB]  rounded-xl p-4 flex flex-col gap-4 justify-between w-full">
                    <div className="flex justify-between">
                        <div className="flex items-center gap-3">
                            <div className="bg-[#EFF6FF] p-4 rounded-xl shrink-0">
                                <CloudUpload className="w-5 h-5 text-[#0055FF]" />
                            </div>

                            <div className="flex flex-col gap-1 min-w-0">
                                <h2 className="text-lg font-bold">
                                    {t("sellProduct")}
                                </h2>

                                <p className="text-sm text-[#6B7280] ">
                                    {t("sellProductDescription")}
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => document.getElementById('photo-upload')?.click()}
                            className={`flex items-center justify-center gap-2 bg-[#0055FF] ${media?.type.startsWith('image') ? "border-2 bg-[#0055ff88] border-amber-50" : "border-2 bg-[#000000] border-amber-50"} text-white px-2 sm:px-3 h-10 rounded-lg font-medium text-sm lg:text-base cursor-pointer hover:bg-[#0044CC] transition-colors duration-200 shrink-0`}
                        >
                            <span className=""> {t("uploadProduct")} </span>
                        </button>

                    </div>

                    <div className="flex flex-col gap-2">
                        <label
                            htmlFor="product-name"
                            className="text-sm font-medium text-[#111111]"
                        >
                            {t("productName")}
                        </label>

                        <input
                            id="product-name"
                            value={titleTxt}
                            type="text"
                            onChange={(e) => setTitleTxt(e.target.value)}
                            placeholder={t("productNamePlaceholder")}
                            className="w-full p-3 border border-[#E5E7EB] rounded-lg bg-[#F9FAFB] focus:outline-none focus:ring-2 focus:ring-[#0055FF]"
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <label
                            htmlFor="product-name"
                            className="text-sm font-medium text-[#111111]"
                        >
                            {t("productPrice")}
                        </label>

                        <input
                            id="product-name"
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder={t("productPricePlaceholder")}
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}

                            className="w-full p-3 border border-[#E5E7EB] rounded-lg bg-[#F9FAFB] focus:outline-none focus:ring-2 focus:ring-[#0055FF]"
                        />
                    </div>
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            onClick={postProductHandler}
                            className="bg-[#FF4D00]  text-white px-5 py-2 rounded-lg font-medium cursor-pointer hover:bg-[#E64500] transition-colors duration-200"
                        >
                            {t("submit")}
                        </button>
                    </div>
                </section>
            )}
            {profile?.role !== "ADMIN" && (

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4 mb-4">

                    <div>
                        <h2 className="text-sm font-semibold text-[#111111]">
                            {t("marketplace")}
                        </h2>
                        <p className="text-xs text-gray-500">
                            {t("marketplaceDescription")}
                        </p>
                    </div>

                    <div className="flex gap-1 rounded-lg  bg-[#F3F4F6] p-1">
                        {(["all", "mine"] as const).map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors border border-transparent cursor-pointer ${activeTab === tab
                                    ? "bg-[#0055FF] text-white"
                                    : "text-gray-600 hover:bg-white hover:border hover:border-[#632106]"
                                    }`}
                            >
                                {tab === "all" ? t("allProducts") : t("myProducts")}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {products.length === 0 ? (
                <div className="flex flex-col items-center justify-center bg-transparent     rounded-xl p-10 text-center">

                    <ShoppingBag className="w-12 h-12 text-[#FF4D00] mb-4" />

                    <h2 className="text-xl font-semibold text-[#111111]">
                        {t("noProductsTitle")}
                    </h2>

                    <p className="text-sm text-[#6B7280] mt-2 max-w-sm">
                        {t("noProductsDescription")}
                    </p>

                </div>
            ) : (
                <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 lg:gap-6">
                    {visibleProduct.map((product) =>
                        activeTab === 'all' ? (
                            <ProductCard key={product.id} product={product} profile={profile} />
                        ) : (
                            <ProductCardEdit key={product.id} product={product} profile={profile} />
                        ))}

                </section>
            )}

        </div>
    )
}
/*new branch*/
