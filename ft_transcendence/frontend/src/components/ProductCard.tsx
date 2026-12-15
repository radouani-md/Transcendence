'use client'

import productImage from "../../public/images/kora3.jpg"
import Image from "next/image";
import { ProfilePicture } from "./ProfilePicture";
import { Product } from "@/types/product";
import { useState } from "react";
import { toast } from "react-toastify";
import { postBuyingProducts } from "@/lib/api/marketplace";
import { useTranslations } from "next-intl";


type ProductCardProps = {
    product: Product;
};

const ProductCard = ({ product }: ProductCardProps) => {

    const [isBought, setIsBought] = useState(product.isBought);
    // const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NCwicm9sZSI6IkNMVUIiLCJpYXQiOjE3OTczNTQ2NDAsImV4cCI6MTc5NzQ0MTA0MH0.ReENANnY7V_7PTKfK3s8iNxHdsvDNJE9OW6VyuSNZyI";// club
    const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NSwicm9sZSI6IkZBTiIsImlhdCI6MTc5NzM2NTcxMiwiZXhwIjoxNzk3NDUyMTEyfQ.TWbkoKSAt51XfeB21CYMInL88UYt0SjZYSQuIBt8weQ";

    const t = useTranslations();

    async function handelBuying() {
        if (!token)
            return;
        //if () mo9aranat user m3a his product ERROR: The seller can't buy his product
        try {
            await postBuyingProducts(token, product.id);
            setIsBought(true);
            toast.success(t("productPurchasedToast"));

        }
        catch (error) {
            toast.error(t("purchaseProductFailedToast"));
            return;
        }
    }

    function redirecting() {
        console.log("Nadi");
        toast.success("Messageing");
    }


    return (

        <article className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden">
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
                        {t("productSeller")} Mohammed Radouani
                    </span>
                </div>
                <div className="flex justify-between">
                    <p className="lg:text-[14px] font-bold text-[#0055FF] mt-1 md:text-[14px] ">
                        {product.price} {t("currencyMAD")}
                    </p>
                    <button
                        className={` text-sm h-8 px-2 py-1 rounded-lg font-medium cursor-pointer  ${isBought ? "bg-[#0055FF] text-white hover:bg-[#0055ffe0]" : "hover:bg-[#E64500] bg-[#FF4D00]  text-white"} transition-colors duration-200`}
                        onClick={() => {
                            isBought ?
                                redirecting()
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