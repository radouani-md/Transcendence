'use client'

import ProductCard from "@/components/ProductCard";
import ProductCardEdit from "@/components/ProductCardEdit";
import { useAuth } from "@/context/AuthContext";
import { getProduct, postProduct } from "@/lib/api/marketplace";
import { getMyProfile } from "@/lib/api/profile";
import { ProductResponse } from "@/types/product";
import { Product } from "@/types/product";
import { Profile } from "@/types/profile";
import { CloudUpload, LoaderCircle, Plus, RollerCoaster, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useTranslations } from "use-intl";


export type Role = {
    roles: "FAN" | "CLUB" | "ADMIN";
}

export default function Marcketplace() {
    const { accessToken, isLoading, user } = useAuth();


    const [media, setMedia] = useState<File | null>(null);
    const [products, setProduct] = useState<Product[]>([]);


    const [nextCursor, setNextCursor] = useState<number | null>(null);
    const [hasMoreProducts, setHasMoreProducts] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [fetchError, setFetchError] = useState(false);

    const loadingRef = useRef(false);
    const observerRef = useRef<HTMLDivElement | null>(null);

    const [titleTxt, setTitleTxt] = useState('');
    const [price, setPrice] = useState('');
    const [activeTab, setActiveTab] = useState<"all" | "mine">("all");


    const t = useTranslations();
    const router = useRouter();



    async function loadMoreProducts() {
        if (
            !accessToken ||
            isLoading ||
            !hasMoreProducts ||
            nextCursor === null ||
            isLoadingMore ||
            loadingRef.current
        ) return;

        loadingRef.current = true;
        setIsLoadingMore(true);

        try {
            const data: ProductResponse = await getProduct(accessToken, nextCursor);

            setProduct((prev) => {
                const newProducts = data.newProduct.filter(
                    (product) => !prev.some((p) => p.id === product.id)
                );

                return [...prev, ...newProducts];
            });
            setNextCursor(data.nextCursor);
            setHasMoreProducts(data.hasMoreProduct);
        }
        catch (error) {
            console.error("Failed to fetch products:", error);
            toast.error(t("listProductFailedToast"));
        }
        finally {
            loadingRef.current = false;
            setIsFetching(false)
            setIsLoadingMore(false);
        }
    }



    useEffect(() => {
        if (!accessToken || isLoading) return;

        let cancelled = false;

        async function fetchProducts() {
            loadingRef.current = true;


            try {
                const data: ProductResponse = await getProduct(accessToken);

                if (cancelled) return;

                setProduct(data.newProduct);
                setNextCursor(data.nextCursor);
                setHasMoreProducts(data.hasMoreProduct);
            }
            catch (error) {
                toast.error(t("listProductFailedToast"));
            }
            finally {
                loadingRef.current = false;
                setIsFetching(false);
            }
        }

        fetchProducts();

        return () => {
            cancelled = true;
        };

    }, [accessToken, isLoading, t]);

    useEffect(() => {
        const element = observerRef.current;

        if (
            !element ||
            !accessToken ||
            isLoading ||
            isFetching ||
            !hasMoreProducts ||
            nextCursor === null ||
            isLoadingMore
        ) return;

        const observer = new IntersectionObserver((entries) => {

            if (entries[0].isIntersecting) {
                loadMoreProducts();
            }
        });

        observer.observe(element);

        return () => {
            observer.disconnect();
        };

    }, [
        nextCursor,
        hasMoreProducts,
        isLoadingMore,
        accessToken,
        isLoading,
    ]);


    async function postProductHandler() {
        if (!accessToken || isLoading) return;
        if (!media || price === "" || price.length > 7 || !titleTxt.trim()) {
            if (price.length > 7)
                toast.info("Price too large");
            toast.info(t("productFieldsRequiredToast"));
            return;
        }
        try {

            await postProduct(accessToken, media, titleTxt, Number(price));
            setTitleTxt('');
            setPrice('');
            setMedia(null);
            toast.success(t("productListedToast"));
            router.refresh();
        }
        catch (error) {
            console.log("Failed to post Product");
        }
    }

    const visibleProduct = products.filter((product) => {
        if (activeTab === 'all') {
            return product;
        }
        return (product.sellerId === (user?.id));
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
                        toast.info(t("productImageTooLargeToast"));
                    else if (file) setMedia(file);

                    if (!file?.type.startsWith('image'))
                        toast.info(t("productImageRequiredToast"));
                }}
            />
            {user?.role !== "ADMIN" && (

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
                            className={`w-full p-3 border border-[#E5E7EB] rounded-lg bg-[#F9FAFB] focus:outline-none ${titleTxt.length > 30 ? "border-2 border-[#EF4444]" : "focus:ring-2 focus:ring-[#0055FF]"}`}
                            maxLength={33} //add this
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
                            className={`w-full p-3 border border-[#E5E7EB] rounded-lg bg-[#F9FAFB] focus:outline-none ${price.length > 7 ? "border-2 border-[#EF4444]" : "focus:ring-2 focus:ring-[#0055FF]"}`}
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
            {user?.role !== "ADMIN" && (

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

            {!isFetching &&
                !hasMoreProducts &&
                visibleProduct.length === 0 ? (

                <div className="flex flex-col items-center justify-center bg-transparent rounded-xl p-10 text-center">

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
                        activeTab === "all" ? (
                            <ProductCard
                                key={product.id}
                                product={product}
                            />

                        ) : (
                            <ProductCardEdit
                                key={product.id}
                                product={product}
                            />

                        )
                    )}

                    <div ref={observerRef} className="h-1 w-full" />
                </section>
            )}

            {/* Infinite scroll */}
            <div ref={observerRef} className="h-1 w-full" />

            {/* Loading indicator */}
            {(isLoadingMore || isFetching) && (
                <div className="flex justify-center items-center py-6">
                    <LoaderCircle className="size-7 text-[#0055FF] animate-spin" />
                </div>
            )}

        </div>
    )
}
/*new branch*/
