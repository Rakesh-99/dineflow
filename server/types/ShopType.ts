
export type updateShopDataType = {
  shopName: string;
  address1: string;
  address2?: string;
  street?: string;
  city: string;
  state: string;
  description: string;
  status: "active" | "inactive";
  costForTwo: number;
  budgetFriendly: boolean;
  shopContact: string;
  image: {
    url: string;
    resource_type: "image" | "video" | "raw" | "auto";
    public_id: string;
  };
};
