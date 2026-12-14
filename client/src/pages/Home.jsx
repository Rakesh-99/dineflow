import CategorySlider from "@/components/CategorySlider"
import HeroContents from "@/components/HeroContents"
import RestaurantNotFound from "@/components/RestaurantNotFound"
import UserRestaurant from "@/components/UserRestaurants"
import { useSelector } from "react-redux"
import useGetCurrentLocation from "@/hooks/useGetCurrentLocation"
import useGetCityBasedRestaurants from "@/hooks/useGetCityBaseRestaurants"



const Home = () => {
  useGetCurrentLocation();
  useGetCityBasedRestaurants()
  const { userCityBasedRestaurants } = useSelector((state) => state.currentOwnerRestaurants);




  return (
    <>
      <div className="max-w-7xl m-auto">

        {/* hero content component :  */}
        <HeroContents />

        {/* Category Slider component :  */}

        {
          !userCityBasedRestaurants ?

            <>
              <RestaurantNotFound />
            </>
            :

            <>

              <CategorySlider />
              {/* user restaurant :  */}
              <UserRestaurant />
            </>
        }

      </div>
    </>
  )
}

export default Home
