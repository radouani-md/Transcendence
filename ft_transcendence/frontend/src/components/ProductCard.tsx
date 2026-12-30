'use client'

import productImage from "../../public/images/kora3.jpg"
import Image from "next/image";
import { Product } from "@/types/product";
import { useState } from "react";
import { toast } from "react-toastify";
import { postBuyingProducts } from "@/lib/api/marketplace";
import { useTranslations } from "next-intl";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { sendMessage } from "@/lib/api/profile";


type ProductCardProps = {
    product: Product;
};

const ProductCard = ({ product }: ProductCardProps) => {

    const [isBought, setIsBought] = useState(product.isBought);
    const { accessToken, isLoading, user } = useAuth();
    const router = useRouter();


    const t = useTranslations();

    // Open the chat with the seller, to discuss the quantity and the details.
    async function handelMessage() {
        try {
            const conversation = await sendMessage(accessToken, product.sellerId);
            router.push(
                `/chat?userId=${encodeURIComponent(product.sellerId)}&conversationId=${encodeURIComponent(conversation.id)}`,
            );
        } catch (err) {
            console.error("Failed to open conversation:", err);
        }
    }

    async function handelBuying() {
        if (!accessToken || isLoading)
            return;
        //if () mo9aranat user m3a his product ERROR: The seller can't buy his product
        try {
            await postBuyingProducts(accessToken, product.id);
            setIsBought(true);
            toast.success(t("productPurchasedToast"));
            await handelMessage();
        }
        catch (error) {
            toast.error(t("purchaseProductFailedToast"));
            return;
        }
    }


    return (

        <article className="bg-white rounded-xl border  border-[#E5E7EB] overflow-hidden">
            <Image
                src={`/${product.imageUrl}`}   //1200 × 400
                width={0}
                height={0}
                unoptimized
                alt="Football product"
                className="w-full h-48 object-cover"
            />
            <div className="flex flex-col gap-4 p-4">
                <div className="bg-[#f1f6f5] w-13 text-[#6b7280b7] text-[12px] text-center rounded-full font-medium">
                    <span> {t("newProductBadge")} </span>
                </div>
                <h3 className="text-sm font-semibold text-[#111111] truncate">
                    {product.title}
                </h3>
                <div className="flex items-center gap-2 min-w-0">
                    {/* <ProfilePicture path="" size="size-8" /> */}

                    <span className="text-xs text-[#6B7280] truncate">
                        {t("productSeller")} {product.fullName}
                    </span>
                </div>
                <div className="flex justify-between">
                    <p className="lg:text-[14px] font-bold text-[#0055FF] mt-1 md:text-[14px] ">
                        {product.price} {t("currencyMAD")}
                    </p>
                    <button
                        disabled={user?.id === product.sellerId}
                        className={` text-sm h-8 px-2 py-1 rounded-lg font-medium cursor-pointer disabled:bg-[#FFD6C4] disabled:text-[#A63B0A] disabled:cursor-not-allowed transition-colors duration-200  ${isBought ? "bg-[#0055FF] text-white hover:bg-[#0055ffe0]" : "hover:bg-[#E64500] bg-[#FF4D00]  text-white"} transition-colors duration-200`}
                        onClick={() => {
                            isBought ?
                                handelMessage()
                                :
                                handelBuying()
                        }}
                    >
                        {isBought ? t("sendMessage") : t("buy")}
                    </button>
                </div>
            </div>
        </article>

    )
}


export default ProductCard;