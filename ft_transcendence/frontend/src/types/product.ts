

export type ProductBuyer = {
  id: number;
  productId: number;
  buyerId: number;

//   createdAt 
}


export type Product = {
    id: number;
    sellerId: string;
    username: string;
    fullName: string;
    title: string;
    price: string;
    imageUrl: string;
    status: "AVAILABLE" | "SOLD" | "HIDDEN";
    buyers: ProductBuyer[]
    isBought: boolean;
    createdAt: string;
    updatedAt: string;
};

export type ProductResponse = {
    newProduct: Product[];
    hasMoreProduct: boolean;
    nextCursor: number | null;
};