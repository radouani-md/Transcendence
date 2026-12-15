'use client'

import productImage from "../../public/images/kora3.jpg"
import Image from "next/image";
import { ProfilePicture } from "./ProfilePicture";
import { Product } from "@/types/product";
import { deleteProduct, updateProduct } from "@/lib/api/marketplace";
import { toast, ToastContainer } from "react-toastify";
import { useRef, useState } from "react";
import { CloudUpload, MessageCircle, SquarePen } from "lucide-react";
import { MdClear } from "react-icons/md";
import { AiFillHeart } from "react-icons/ai";
import { useTranslations } from "next-intl";


type ProductCardProps = {
    product: Product;
};

const ProductCardEdit = ({ product }: ProductCardProps) => {
    // const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NCwicm9sZSI6IkNMVUIiLCJpYXQiOjE3OTczNTQ2NDAsImV4cCI6MTc5NzQ0MTA0MH0.ReENANnY7V_7PTKfK3s8iNxHdsvDNJE9OW6VyuSNZyI";// club
    const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NSwicm9sZSI6IkZBTiIsImlhdCI6MTc5NzM2NTcxMiwiZXhwIjoxNzk3NDUyMTEyfQ.TWbkoKSAt51XfeB21CYMInL88UYt0SjZYSQuIBt8weQ";

    const [IsDeleted, setIsDeleted] = useState(false);
    const [media, setMedia] = useState<File | null>(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const dialogRef = useRef<HTMLDialogElement | null>(null);
    const observerRef = useRef<HTMLDivElement | null>(null);
    const [titleTxt, setTitleTxt] = useState('')
    const [price, setPrice] = useState('')
    const toastId = `product-${product.id}`;
    const t = useTranslations();



    async function UpdateProductHandler() {
        if (!token)
            return;
        if (!media && price === "" && !titleTxt.trim()) {
            toast.error(t("productEditRequiredToast"), {
                containerId: toastId,
                autoClose: 3000,
            });
            return;
        }
        try {
            await updateProduct(token, product.id, titleTxt, price === "" ? undefined : Number(price), media ?? undefined)
            setTitleTxt("");
            setPrice("");
            dialogRef.current?.close();

            toast.success(t("productUpdatedToast"))

        }
        catch (error) {
            console.log('Failled to update Product');
        }
    }



    async function deleteProductHandler() {

        if (!token) return;
        try {
            await deleteProduct(token, product.id);
            toast.success(t("productDeletedToast"), {
                closeButton: false,
                autoClose: 3000,

            })
            setIsDeleted(true);
        }
        catch (error) {
            toast.error(t("deleteProductFailedToast"))
        }

    }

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
                            onClick={() => {deleteProductHandler(); closeToast()}}
                            className="bg-red-500 text-white px-3 py-2 rounded-lg cursor-pointer hover:bg-[#fb2c36d2]"
                        >
                            {t("delete")}
                        </button>
                    </div>
                </div>
            ),
            {
                position: "bottom-right",
                autoClose: 3000,
                closeButton: true,
            }
        );
    };



    return (

        <article className={`bg-white rounded-xl border border-[#E5E7EB] overflow-hidden ${IsDeleted ? "hidden" : ""}`}>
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
                    <div className="flex gap-2">
                        <button
                            className=" bg-[#0055FF]  text-white text-sm h-8 w-15 px-2 py-1 rounded-lg font-medium cursor-pointer hover:bg-[#0055ffc2] transition-colors duration-200"
                            onClick={() => { dialogRef.current?.showModal() }}
                        >
                            {t("edit")}
                        </button>
                        <button
                            className=" text-white hover:bg-[#ff2222b7]  bg-[#ff2222] text-sm h-8 w-15 px-2 py-1 rounded-lg font-medium cursor-pointer transition-colors duration-200"
                            onClick={confirmDelete}
                        >
                            {t("delete")}
                        </button>
                        <dialog
                            ref={dialogRef}
                            className="current-settings-dialoge m-auto w-[80%] rounded-2xl max-w-4xl h-[80vh] max-h-187.5 sm:w-[85%] lg:w-4xl sm:h-[80dvh]"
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

                                    <SquarePen className="size-6" />
                                    <h2 className="font-bold text-[16px]"> {t("editProduct")} </h2>
                                    <button
                                        onClick={() => dialogRef.current?.close()}
                                        className="cursor-pointer"
                                    >
                                        <MdClear className="size-6" />

                                    </button>

                                </div>

                                <section className=" bg-white border border-[#E5E7EB] rounded-xl p-4 flex flex-col gap-4 justify-between w-full">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        id="photo-upload"
                                        className="hidden"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file && file?.size > 50 * 1024 * 1024)
                                                toast.error(t("productImageTooLargeToast"), {
                                                    containerId: toastId
                                                });
                                            else if (file) setMedia(file);

                                            if (!file?.type.startsWith('image'))
                                                toast.error(t("productImageRequiredToast"), {
                                                    containerId: toastId
                                                });
                                        }}
                                    />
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
                                            className={`flex items-center justify-center gap-2 bg-[#0055FF] ${media?.type.startsWith('image') ? "border-2 bg-[#0055ff88] border-amber-50" : "border-2 bg-[#000000] border-amber-50"} text-white min-w-0 max-w-full px-2 sm:px-3 h-10 rounded-lg font-medium text-xs sm:text-sm lg:text-base cursor-pointer hover:bg-[#0044CC] transition-colors duration-200`}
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
                                            htmlFor="product-price"
                                            className="text-sm font-medium text-[#111111]"
                                        >
                                            {t("productPrice")}
                                        </label>

                                        <input
                                            id="product-price"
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
                                            onClick={UpdateProductHandler}
                                            className="bg-[#FF4D00]  text-white px-5 py-2 rounded-lg font-medium cursor-pointer hover:bg-[#E64500] transition-colors duration-200"
                                        >
                                            {t("submit")}
                                        </button>
                                    </div>
                                </section>
                                <div ref={observerRef} />


                            </div>
                        </dialog>

                    </div>
                </div>
            </div>
        </article>

    )
}


export default ProductCardEdit;