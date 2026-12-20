import type {Response,Request,NextFunction} from "express"
import expressAsyncHandler from "express-async-handler";
import ErrorHandler from "../utils/ErrorHandler.ts";
import shopModel from "../models/shop.model.js";
import userModel from "../models/user.model.js";
import {uploadOnCloudinary, deleteAssestFromCloudinary} from '../utils/cloudinary.ts';
import mongoose, { Mongoose, Schema } from "mongoose";
import itemModel from "../models/item.model.js";
import type { updateShopDataType} from "../types/ShopType.js";
import type { cloudinaryImageType } from "../types/cloudinaryTypes.js";


// get all restaurants in case the restaunts not found based on current location :

export const getAllRestaurants = expressAsyncHandler(async (req : Request, res: Response, next : NextFunction) : Promise<void> => {

    const shop = await shopModel.find().populate([{path : "owner"}, {path : "item" , populate : {path : "category"}}])

    if(!shop || shop.length < 1) {
        return next(new ErrorHandler(404, "No restaurants found!"));
    };

    res.status(200).json({
        success : true,
        message : 'Restaurants have been fetched',
        data : shop
    })
})

// Fetch shop from the user POV. Because user can see all the restaurants from all the restaurant owners :
export const getRestaurantBasedOnLocation = expressAsyncHandler(async(req : Request, res : Response, next: NextFunction): Promise<void> => {
    const {city} : {city? : string} = req.query


    const getRestaurants = await shopModel.find({
        city : {$regex : `${city}`, $options : "i" }
    }).populate([{path : "owner"}, {path : "item" , populate : {path : "category"}}])

    if(getRestaurants.length < 1) {
        return next(new ErrorHandler(404, "We'r not there yet!"));
    }

    res.status(200).json({
        success : true,
        message : `Restaurants have been fetched`,
        data : getRestaurants
    })
});

// Fetch restaurants list according to owner only :
export const fetchOwnerRestaurants = expressAsyncHandler(async(req : Request, res : Response, next : NextFunction) :Promise<void> => {
    const userId : string = req.userId ;

    const getRestaurants = await shopModel.find({owner : userId}).sort({createdAt: -1}).populate({path:"owner", select:"-password -otp -otpExpiration"}).populate("item");

    if(getRestaurants.length < 0 ) {
        return next(new ErrorHandler(404, 'No restaurant found, Please create one!'));
    };

    res.status(200).json( {
        success : true ,
        message : `Restaurants have been fetched`,
        data : getRestaurants
    })
})

// Create Shop :
export const createShop = expressAsyncHandler(async(req : Request, res : Response, next : NextFunction) : Promise<void> => {

    const {shopName, city, state, address1,address2,street, description, status, costForTwo, budgetFriendly, isVegRestaurant, shopContact} = req.body;

    const userId : string = req.userId ;

    const image : Express.Multer.File | undefined = req.file ;

    if(!shopName || !city || !state || !address1 || !image || !description || !status || !costForTwo || !budgetFriendly || !shopContact) {
        return next(new ErrorHandler(400, 'All fields are required!'));
    }

    const user = await userModel.findById({_id : userId});

    if(user?.role !== 'restaurantOwner') {
       return next(new ErrorHandler(401, 'Only restaurant owner can create a Shop!'));
    }

    const cloudinaryImgURL = await uploadOnCloudinary(image.path);

    // now create a shop :
    const shop = new shopModel({
        shopName,
        city,
        state,
        shopContact,
        address1,
        address2: address2 ? address2 : "",
        street: street ? street : "",
        description,
        status,
        costForTwo,
        isVegRestaurant,
        budgetFriendly,
        image : {
            url : cloudinaryImgURL?.url,
            public_id : cloudinaryImgURL?.public_id,
            resources_type: cloudinaryImgURL?.resource_type
        },
        owner : user._id
    });

    await shop.save() ;

     res.status(201).json({
        success : true,
        message : `New shop has been created`,
        shop
    })
});

// edit shop controller :
export const updateShop = expressAsyncHandler(async(req : Request, res : Response, next : NextFunction) : Promise<void>=> {

    const { shopName , address1, address2, street, city, state, description, status, costForTwo, budgetFriendly,shopContact} = req.body ;

    const userId : string = req.userId;
    const {shopId}  = req.params;

    if(!shopId) {
      return next(new ErrorHandler(400, "Missing shopId"))
    }
    if(!mongoose.Types.ObjectId.isValid(shopId as string)){
        return next(new ErrorHandler(400, 'Invalid Shop id!'))
    }
    const file = req.file;

    let cloudinaryImgURL : cloudinaryImageType | null | undefined ;

    if(file) {
        cloudinaryImgURL  = await uploadOnCloudinary(file.path);
    }

    const user = await userModel.findById(userId);

    if(!user) {
        return next(new ErrorHandler(404, 'User not found!'));
    }

    if(user.role !== 'restaurantOwner') {
        return next(new ErrorHandler(401, 'Your are not authorzied to update the restaurant!'));
    }

    const updatedData : Partial<updateShopDataType> = {} ;
    if (shopName) updatedData.shopName = shopName;
    if (address1) updatedData.address1 = address1;
    if (address2 !== undefined) updatedData.address2 = address2;
    if (street !== undefined) updatedData.street = street;
    if (description) updatedData.description = description;
    if (city) updatedData.city = city;
    if (state) updatedData.state = state;

    if (costForTwo !== undefined) {
        updatedData.costForTwo = costForTwo;
    }

    if (budgetFriendly !== undefined) {
        updatedData.budgetFriendly = budgetFriendly;
    }

    if (shopContact) updatedData.shopContact = shopContact;

    if (status) updatedData.status = status;

    if (cloudinaryImgURL) {
        updatedData.image  = {
            url: cloudinaryImgURL.url,
            resource_type: cloudinaryImgURL.resource_type ,
            public_id: cloudinaryImgURL.public_id
        };
    }
    const shop = await shopModel.findOneAndUpdate(
        {_id: shopId, owner : user._id},
        {$set : updatedData},
        {returnDocument: 'after'}
    ).populate({path:"owner", select:"-password -otp -otpExpiration"})

    if(!shop) {
        return next(new ErrorHandler(401, `Either the requested shop does't exist or you are unauthorized`))
    }

    res.status(201).json({
        success : true,
        message : `Shop has been updated`,
        data : shop
    })
});


export const getOwnerRestaurantByID = expressAsyncHandler(async(req : Request, res : Response, next : NextFunction) :Promise<void> => {
    const {shopId} = req.params;

    if(!mongoose.Types.ObjectId.isValid(shopId as string )){
        return next(new ErrorHandler(401, 'Invalid shop Id!'))
    };
    const userId = req.userId;

    const shop = await shopModel.findOne({owner : userId, _id : shopId}).populate({path:"owner", select:"-password -otp -otpExpiration"}).populate("item");

    if(!shop) {
        return next(new ErrorHandler(404, 'Shop not found!'))
    };
    res.status(200).json({
        success : true,
        message : 'Restaurant has been fetched',
        data : shop
    })
});


// delete shop along with its menus  :
export const deleteRestaurant = expressAsyncHandler(async(req : Request, res : Response, next : NextFunction) : Promise<void> => {
    const userId : string = req.userId;
    const {shopId} = req.params;

    if(!mongoose.Types.ObjectId.isValid(shopId as string )){
        return next(new ErrorHandler(401, 'Invalid shop id!'));
    };

    const restaurant = await shopModel.findOneAndDelete({owner : userId, _id: shopId});
    if(!restaurant) {
        return next(new ErrorHandler(404, "Restaurant not found!"));
    }
    // deleting restaurant image from cloudinry :
    await deleteAssestFromCloudinary([restaurant?.image?.public_id as string ]);

    const items = await itemModel.find({_id : {$in: restaurant.item}})

    // deleting menu item images :
    const getItemImagePublicIDs = items.map((item)=> item?.image?.public_id as string);
    await deleteAssestFromCloudinary(getItemImagePublicIDs);

    const itemIDs = items.map((item)=> item._id);

    // deleteing items that are associated with restaurant :
    await itemModel.deleteMany({_id : {$in: itemIDs}});

    res.status(200).json({
        success : true,
        message : "Restaurant and it's menu items have been deleted",
        deletedRestaurant : restaurant
    })
})
