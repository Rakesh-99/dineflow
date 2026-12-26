import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BsSearch } from "react-icons/bs";
import RestaurantListings from "@/components/RestaurantListings";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { GiModernCity } from "react-icons/gi";
import { BiBuildingHouse } from "react-icons/bi";
import { CiLocationOn } from "react-icons/ci";
import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import { toast } from "sonner";
import axios from "axios";
const URL = import.meta.env.VITE_BACKEND_SHOP_API_URL;
import { addNewRestaurant } from "@/redux/features/currentOwnerRestaurants.slice";
import { Loader, Phone, Plus, ShieldCheck, ShieldX } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

const OwnerRestaurant = () => {
  const { theme } = useSelector((state) => state.themeSlice);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const { userAddress } = useSelector((state) => state.currentuserSlice);


  const [restaurantData, setRestaurantData] = useState({
    shopName: "",
    shopContact : "",
    costForTwo: "",
    budgetFriendly: true,
    city: userAddress?.city,
    state: userAddress?.state,
    address1: userAddress?.address1,
    address2: userAddress?.address2,
    street : userAddress?.street,
    description: "",
    status: true,
    image: null,
  });




  const inputChangeHandler = (e) => {
    const { name, value } = e.target;

    setRestaurantData((prev) => ({
      ...prev,
      [name]: value
    }))
  };

  const fileChangeHandler = (e) => {
    const file = e.target.files[0];

    if (!file) {
      return false;
    }
    setRestaurantData((prev) => ({
      ...prev,
      image: file
    }))
  };

  // status tab change handler :
  const statusTabChangeHandler = (e) => {
    if (e === "active") {
      setRestaurantData((prev) => ({
        ...prev,
        status: true
      }))
    } else {
      setRestaurantData((prev) => ({
        ...prev,
        status: false
      }))
    }
  };

 // budgetTabHandler :
const budgetTabHandler = (e) => {
 if (e === "yes") {
      setRestaurantData((prev) => ({
        ...prev,
        budgetFriendly: true
      }))
    } else {
      setRestaurantData((prev) => ({
        ...prev,
        budgetFriendly: false
      }))
    }
};

  const formSubmitHandler = (restaurantData) => {


    const { shopName, city, address1,address2,street,  state, description, status, image, costForTwo, budgetFriendly, shopContact } = restaurantData;

    const formData = new FormData();
    // preparing the formdata :
    formData.append("shopName", shopName);
    formData.append("shopContact", shopContact)
    formData.append("costForTwo", costForTwo)
    formData.append("budgetFriendly", budgetFriendly)
    formData.append("city", city);
    formData.append("address1", address1);
    formData.append("address2", address2);
    formData.append("street", street);
    formData.append("state", state);
    formData.append("description", description);
    formData.append("status", status);
    formData.append("image", image);

    // api call :
    (async function createNewRestaurant() {
      try {
        setLoading(true);
        const { data } = await axios.post(`${URL}/create-shop`, formData, { withCredentials: true });
        if (data.success) {
          setLoading(false);
          dispatch(addNewRestaurant(data.shop));
          toast.success("Restaurant has been created");
          setRestaurantData({
            shopName: "",
            shopContact : "",
            costForTwo: "",
            budgetFriendly: true,
            city: "",
            state: "",
            address1: "",
            address2: "",
            street: "",
            description: "",
            status: true,
            image: null,
          });
        }
      } catch (error) {
        setLoading(false);
        console.log(`Could not create restaurant ${error}`);
      }
    })();
  };

  return (
    <>
      <div className="w-full flex flex-col">
        {/* header :  */}
        <div className=" flex justify-around gap-7 mt-10 flex-col-reverse items-center lg:flex-row">
          {/* search bar :  */}
          <div className="relative flex  items-center ">
            <BsSearch className="absolute left-3" size={15} color="gray" />
            <Input className={`lg:w-80 w-60 py-4 rounded outline-none px-10 placeholder:text-xs placeholder:font-medium ${theme === "dark" ? "border-zinc-600" : "border-zinc-100"}`} placeholder="Search Restaurants by name" />
          </div>

          {/* Add restaurant functionalities :  Form for creating new restaurant :  */}
          <Sheet>
            <SheetTrigger asChild>
              <Button className={`bg-customOrange text-white gap-1  rounded flex  items-center text-[10px] font-semibold  cursor-pointer`}>
                <Plus size={15} />
                <span>Add Restaurant</span>
              </Button>
            </SheetTrigger>
            <SheetContent className={`max-w-xl! overflow-y-scroll! ${theme === "light" ? "bg-gray-100" : "bg-zinc-800 border-zinc-800 text-gray-100"}`}>
              <SheetHeader>
                <SheetTitle className={`${theme === "dark" && "text-zinc-300"}`}>Create a new Restaurant</SheetTitle>
                <SheetDescription className={`text-xs ${theme === "dark" && "text-zinc-500"}`}>Add a new restaurant and Click save when you&apos;re done.</SheetDescription>
              </SheetHeader>
              <div className="grid flex-1 auto-rows-min gap-3 px-4">
                <div className="grid gap-1">
                  <Label className={`text-xs`} htmlFor="sheet-demo-name">
                    Shop Name *
                  </Label>
                  <div className="relative flex items-center">
                    <BiBuildingHouse color="gray" className="absolute ml-2" />
                    <Input className={`rounded outline-none placeholder:text-xs px-8  ${theme === "light" ? "border-gray-200" : "border-zinc-600"}`} placeholder="Enter your shop name" id="sheet-demo-name" name="shopName" value={restaurantData.shopName} onChange={inputChangeHandler} />
                  </div>
                </div>

                  <div className="grid gap-1">
                  <Label className={`text-xs`} htmlFor="sheet-demo-name">
                    Restaurant contact number *
                  </Label>
                  <div className="relative flex items-center">
                    <Phone size={14} color="gray" className="absolute ml-2" />
                    <Input className={`rounded outline-none placeholder:text-xs px-8  ${theme === "light" ? "border-gray-200" : "border-zinc-600"}`} placeholder="7377089649" id="sheet-demo-name" name="shopContact" value={restaurantData.shopContact} onChange={inputChangeHandler} />
                  </div>
                </div>

                <div className="grid gap-1">
                  <Label className={`text-xs`} htmlFor="sheet-demo-name">
                    Cost for two *
                  </Label>
                  <div className="relative flex items-center">
                    <BiBuildingHouse color="gray" className="absolute ml-2" />
                    <Input className={`rounded outline-none placeholder:text-xs px-8  ${theme === "light" ? "border-gray-200" : "border-zinc-600"}`} placeholder="Enter your shop name" id="sheet-demo-name" name="costForTwo" value={restaurantData.costForTwo} onChange={inputChangeHandler} />
                  </div>
                </div>


                <div className="grid gap-1">
                  <Label className={`text-xs`} htmlFor="sheet-demo-username">
                    Budget Friendly ?  *
                  </Label>

                  <div className="relative flex items-center">
                    <CiLocationOn color="gray" className="absolute ml-2" />
                    <Tabs defaultValue="yes" onValueChange={budgetTabHandler}>
                      <TabsList className={`${theme === "dark" ? "bg-zinc-700" : "bg-zinc-200"}`}>
                        <TabsTrigger value="yes">
                          <ShieldCheck />
                          Yes
                        </TabsTrigger>
                        <TabsTrigger value="no">
                          <ShieldX />
                          No
                        </TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </div>
                </div>

                <div className="grid gap-1">
                  <Label className={`text-xs`} htmlFor="sheet-demo-username">
                    State *
                  </Label>
                  <div className="relative flex items-center">
                    <GiModernCity color="gray" className="absolute ml-2" />
                    <Input className={`rounded outline-none placeholder:text-xs px-8 ${theme === "light" ? "border-gray-200" : "border-zinc-600"}`} placeholder="Enter State" id="sheet-demo-username" name="state" value={restaurantData?.state} onChange={inputChangeHandler} />
                  </div>
                </div>

                <div className="grid gap-1">
                  <Label className={`text-xs`} htmlFor="sheet-demo-username">
                    City *
                  </Label>
                  <div className="relative flex items-center">
                    <GiModernCity color="gray" className="absolute ml-2" />
                    <Input className={`rounded outline-none placeholder:text-xs px-8 ${theme === "light" ? "border-gray-200" : "border-zinc-600"}`} placeholder="Enter State" id="sheet-demo-username" name="state" value={restaurantData?.city} onChange={inputChangeHandler} />
                  </div>
                </div>

                <div className="grid gap-1">
                  <Label className={`text-xs`} htmlFor="sheet-demo-username">
                    Street *
                  </Label>
                  <div className="relative flex items-center">
                    <GiModernCity color="gray" className="absolute ml-2" />
                    <Input className={`rounded outline-none placeholder:text-xs px-8 ${theme === "light" ? "border-gray-200" : "border-zinc-600"}`} placeholder="Enter State" id="sheet-demo-username" name="street" value={restaurantData?.street} onChange={inputChangeHandler} />
                  </div>
                </div>

                <div className="grid gap-1">
                  <Label className={`text-xs`} htmlFor="sheet-demo-username">
                    Address line 1 *
                  </Label>

                  <div className="relative flex items-center">
                    <CiLocationOn color="gray" className="absolute ml-2" />
                    <Input className={`rounded outline-none placeholder:text-xs px-8 ${theme === "light" ? "border-gray-200 " : "border-zinc-600"}`} placeholder="Enter the address" id="sheet-demo-username" name="address1" value={restaurantData?.address1} onChange={inputChangeHandler} />
                  </div>
                </div>

                 <div className="grid gap-1">
                  <Label className={`text-xs`} htmlFor="sheet-demo-username">
                    Address line 2 *
                  </Label>

                  <div className="relative flex items-center">
                    <CiLocationOn color="gray" className="absolute ml-2" />
                    <Input className={`rounded outline-none placeholder:text-xs px-8 ${theme === "light" ? "border-gray-200 " : "border-zinc-600"}`} placeholder="Enter the address" id="sheet-demo-username" name="address2" value={restaurantData?.address2} onChange={inputChangeHandler} />
                  </div>
                </div>

                <div className="grid gap-1">
                  <Label className={`text-xs`} htmlFor="sheet-demo-username">
                    About Your Resturant *
                  </Label>

                  <div className="relative flex">
                    <Textarea placeholder="Write about your restaurant" className={`rounded outline-none placeholder:text-xs px- ${theme === "light" ? "border-gray-200 " : "border-zinc-600"}`} name="description" value={restaurantData.description} onChange={inputChangeHandler} />
                  </div>
                </div>

                <div className="grid gap-1">
                  <Label className={`text-xs`} htmlFor="sheet-demo-username">
                    Status *
                  </Label>

                  <div className="relative flex items-center">
                    <CiLocationOn color="gray" className="absolute ml-2" />
                    <Tabs defaultValue="active" onValueChange={statusTabChangeHandler}>
                      <TabsList className={`${theme === "dark" ? "bg-zinc-700" : "bg-zinc-200"}`}>
                        <TabsTrigger value="active">
                          <ShieldCheck />
                          Active
                        </TabsTrigger>
                        <TabsTrigger value="inactive">
                          <ShieldX />
                          InActive
                        </TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label className={`text-xs`} htmlFor="sheet-demo-username">
                    Upload your Restaurant image *
                  </Label>
                  <Input type={`file`} className={`rounded outline-none ${theme === "light" ? "border-gray-200" : "border-zinc-600"}`} id="sheet-demo-username" name="image" onChange={fileChangeHandler} />
                </div>
              </div>
              <SheetFooter className={`flex! lg:flex-row! lg:justify-end  justify-center flex-col-reverse`}>
                <SheetClose asChild>
                  <Button ariant="outline" className={`rounded ${theme === "dark" && "bg-zinc-700 border-zinc-500"}`}>
                    Close
                  </Button>
                </SheetClose>

                <Button disabled={loading} onClick={() => formSubmitHandler(restaurantData)} className={`bg-customOrange rounded transition-all duration-200 py-4`} type="submit">
                  {loading ? (
                    <div className="flex items-center gap-3">
                      <Loader className="animate-spin" />
                      <span className="text-xs">Please wait!</span>
                    </div>
                  ) : (
                    "Create Restaurant"
                  )}
                </Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>

        {/* main content :  */}

        <div className="mt-10">
          <RestaurantListings />
        </div>
      </div>
    </>
  );
};

export default OwnerRestaurant;
