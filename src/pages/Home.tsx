/* eslint-disable react-hooks/exhaustive-deps */
// Libs
import { Droplets, LocateFixed, Thermometer, Wind } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { Spinner } from "@/components/ui/spinner";

// Components
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Card, CardContent } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Others
import { cn } from "@/lib/utils";
import { getCurrentDate, getCurrentTime, getWeekday } from "@/utils/helper";
import axiosClient from "@/api/axiosClient";
import type {
  WeatherDailyData,
  WeatherDailyDataItem,
  WeatherData,
} from "@/utils/type";

// Images
import ClearIcon from "@/assets/weatherIcons/clear-icon.svg";
import FewClouds from "@/assets/weatherIcons/few-clouds-icon.svg";
import ScatteredClouds from "@/assets/weatherIcons/scattered-clouds-icon.svg";
import Rain from "@/assets/weatherIcons/rain-icon.svg";
import Snow from "@/assets/weatherIcons/clear-icon.svg";
import Thunderstorm from "@/assets/weatherIcons/thunderstorm-icon.svg";
import BgClear from "@/assets/background/bg-clear.jpg";

type WeatherParams = { city: string } | { lat: number; lng: number };

const Home = () => {
  const [weatherData, setWeatherData] = useState<WeatherData>();
  const [weatherDailyData, setWeatherDailyData] = useState<
    WeatherDailyDataItem[]
  >([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const now = new Date();
  const currentDate = getCurrentDate(now);
  const currentTime = getCurrentTime(now);
  const inputRef = useRef<HTMLInputElement>(null);
  const DEFAULT_CITY = "hanoi";
  //   "01d": BgClear,
  //   "01n": BgClear,
  //   "02d": BgFewClouds,
  //   "02n": BgFewClouds,
  //   "03d": BgScatteredClouds,
  //   "03n": BgScatteredClouds,
  //   "04d": BgScatteredClouds,
  //   "04n": BgScatteredClouds,
  //   "09d": BgRain,
  //   "09n": BgRain,
  //   "10d": BgRain,
  //   "10n": BgRain,
  //   "11d": BgThunderstorm,
  //   "11n": BgThunderstorm,
  //   "13d": BgSnow,
  //   "13n": BgSnow,
  //   "50d": BgScatteredClouds,
  //   "50n": BgScatteredClouds,
  // };

  const allIcons: Record<string, string> = {
    "01d": ClearIcon,
    "01n": ClearIcon,
    "02d": FewClouds,
    "02n": FewClouds,
    "03d": ScatteredClouds,
    "03n": ScatteredClouds,
    "04d": ScatteredClouds,
    "04n": ScatteredClouds,
    "09d": Rain,
    "09n": Rain,
    "10d": Rain,
    "10n": Rain,
    "11d": Thunderstorm,
    "11n": Thunderstorm,
    "13d": Snow,
    "13n": Snow,
    "50d": ScatteredClouds,
    "50n": ScatteredClouds,
  };

  const getFullWeatherData = async (params: WeatherParams) => {
    const queryString =
      "city" in params
        ? `q=${params.city}`
        : `lat=${params.lat}&lon=${params.lng}`;
    const commonParams = `units=metric&lang=vi&appid=${import.meta.env.VITE_API_ID}`;

    const [currentRes, forecastRes] = await Promise.all([
      axiosClient.get(`weather?${queryString}&${commonParams}`),
      axiosClient.get(`forecast?${queryString}&${commonParams}`),
    ]);

    return {
      currentData: currentRes.data,
      forecastData: forecastRes.data,
    };
  };

  const updateWeatherUI = (data: {
    currentData: WeatherData;
    forecastData: WeatherDailyData;
  }) => {
    setWeatherData({
      ...data.currentData,
      main: {
        ...data.currentData.main,
        temp: Math.floor(data.currentData.main.temp),
      },
    });

    const daily = data.forecastData.list
      .filter((item: WeatherDailyDataItem) => item.dt_txt.includes("12:00:00"))
      .map((item: WeatherDailyDataItem) => ({
        ...item,
        main: {
          ...item.main,
          temp: Math.floor(item.main.temp),
          temp_max: Math.floor(item.main.temp_max),
          temp_min: Math.floor(item.main.temp_min),
        },
        weather: [...item.weather],
        clouds: { ...item.clouds },
        wind: { ...item.wind },
        rain: { ...item.rain },
        sys: { ...item.sys },
      }));
    setWeatherDailyData(daily);
  };

  const initWeather = async () => {
    setIsLoading(true);

    if (inputRef.current) inputRef.current.value = "";

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          const data = await getFullWeatherData({
            lat: latitude,
            lng: longitude,
          });
          updateWeatherUI(data);
          setIsLoading(false);
        },
        async (error) => {
          console.warn("User denied location or error:", error.message);
          const data = await getFullWeatherData({ city: DEFAULT_CITY });
          updateWeatherUI(data);
          setIsLoading(false);
        },
      );
    } else {
      const data = await getFullWeatherData({ city: DEFAULT_CITY });
      updateWeatherUI(data);
      setIsLoading(false);
    }
  };

  const handleCurrentLocationClick = async () => {
    if (isLoading) return;

    if (!("geolocation" in navigator)) {
      toast.error("Trình duyệt của bạn không hỗ trợ định vị.");
      return;
    }

    try {
      const permissionStatus = await navigator.permissions.query({
        name: "geolocation",
      });

      if (permissionStatus.state === "denied") {
        toast.warn(
          "Ứng dụng chưa có quyền vị trí. Bạn hãy mở lại ở biểu tượng ổ khóa 🔒 phía trên thanh trình duyệt và thử lại nhé.",
        );
        return;
      }
    } catch (error) {
      console.error(error);
    }

    await initWeather();
  };

  const handleKeyDown = async (cityName: string) => {
    if (isLoading) return;

    if (!cityName) {
      toast.info("Vui lòng nhập tên thành phố!");
      return;
    }

    const data = await getFullWeatherData({ city: cityName });
    updateWeatherUI(data);
  };

  useEffect(() => {
    const fetchData = async () => {
      await initWeather();
    };

    const interval = setInterval(() => {
      fetchData();
    }, 600000);

    fetchData();

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className={cn(
        "flex items-center justify-center w-full min-h-dvh min-h-screen p-8",
        "transition-all ease-linear duration-300",
        "bg-cover bg-center bg-no-repeat bg",
      )}
      style={{ backgroundImage: `url(${BgClear})` }}
    >
      <Card
        className={cn(
          "relative p-0 rounded-2xl md:rounded-4xl bg-black/30 backdrop-blur-xs md:max-w-[70vw] xl:max-w-[65vw]",
          "transition-all ease-linear duration-300",
        )}
      >
        <CardContent className="z-10 p-6 sm:p-10">
          <Field orientation="vertical" className="flex items-center">
            {/* Top: Location, search */}
            <div className="flex flex-wrap-reverse items-start justify-between gap-4 md:flex-nowrap">
              <div className="w-full">
                <div className="text-4xl font-medium text-white text-start">
                  {!weatherData?.name ? (
                    <Skeleton className="w-full h-8 md:w-48" />
                  ) : (
                    weatherData.name
                  )}
                </div>

                <div className="mt-3 text-white text-start text-wrap">
                  {`${currentDate} | ${currentTime}`}
                </div>
              </div>

              <div className="flex items-center justify-end w-full gap-3">
                <ButtonGroup className="max-md:flex-1">
                  <Input
                    id="input-button-group"
                    placeholder="Thành phố..."
                    className="bg-white border-none focus-visible:ring-0"
                    ref={inputRef}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleKeyDown(inputRef.current?.value || "");
                      }
                    }}
                  />
                  <Button
                    className="border-primary"
                    onClick={() => handleKeyDown(inputRef.current?.value || "")}
                  >
                    Tìm
                  </Button>
                </ButtonGroup>

                <Button
                  size="icon"
                  className="border-primary"
                  onClick={handleCurrentLocationClick}
                >
                  {isLoading ? (
                    <Spinner data-icon="inline-start" />
                  ) : (
                    <LocateFixed />
                  )}
                </Button>
              </div>
            </div>

            {/* Middle: Temp, wind, ... */}
            <div className="flex items-center justify-between gap-4 mt-10 max-lg:mt-6 max-lg:items-start max-lg:flex-col-reverse">
              {!weatherData?.main.temp &&
              !weatherData?.weather[0].description ? (
                <div className="flex flex-col w-full gap-2 basis-1/3">
                  <Skeleton className="w-full h-8 md:w-48" />
                  <Skeleton className="w-full h-4 md:w-48" />
                </div>
              ) : (
                <div className="flex flex-col items-start justify-start gap-3 basis-1/3">
                  <div className="font-medium text-white max-lg:text-7xl text-9xl">
                    {`${weatherData.main.temp}°`}
                  </div>

                  <div className="text-lg font-medium text-white max-lg:mb-0 max-lg:text-base max-lg:font-normal">
                    <div className="text-white first-letter:capitalize text-wrap text-start">
                      {weatherData.weather[0].description}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end w-full gap-8 basis-2/3 max-lg:justify-center max-lg:flex-col">
                {!weatherData?.weather[0].icon ? (
                  <Skeleton className="w-40 h-40 rounded-full" />
                ) : (
                  <img
                    src={allIcons[weatherData.weather[0].icon]}
                    alt="weather icon"
                    className="size-40 max-lg:size-36 2xl:size-56"
                  />
                )}

                {weatherData && (
                  <div className="flex flex-col gap-4 max-lg:hidden">
                    {!weatherData.main.feels_like &&
                    !weatherData.main.humidity &&
                    !weatherData?.wind.speed ? (
                      <div className="flex flex-col gap-2">
                        <Skeleton className="w-48 h-4" />
                        <Skeleton className="w-48 h-4" />
                        <Skeleton className="w-48 h-4" />
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-start gap-2 text-white">
                          <Thermometer />
                          <div className="">{`Cảm giác như: ${weatherData.main.feels_like}°C`}</div>
                        </div>

                        <div className="flex items-center justify-start gap-2 text-white">
                          <Droplets />
                          <div className="">{`Độ ẩm: ${weatherData.main.humidity}%`}</div>
                        </div>

                        <div className="flex items-center justify-start gap-2 text-white">
                          <Wind />
                          <div className="">{`Tốc độ gió: ${weatherData.wind.speed} km/h`}</div>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom: Weather this week */}
            {weatherDailyData?.length > 0 ? (
              <Card
                className={cn(
                  "bg-white/40 py-4 px-16 mt-10 ring-0 flex items-center justify-center backdrop-blur-2xs max-md:rounded-xl",
                )}
              >
                <Carousel
                  opts={{
                    align: "start",
                    containScroll: "trimSnaps",
                  }}
                  className="w-full"
                  orientation="horizontal"
                >
                  <CarouselContent className="-ml-4">
                    {weatherDailyData.map(
                      (item: WeatherDailyDataItem, index: number) => (
                        <CarouselItem
                          key={index}
                          className=" basis-full md:basis-1/2 lg:basis-1/3 xl:basis-1/4"
                        >
                          <Card className="h-[210px] py-5 ring-0 bg-white/50 backdrop-blur-md overflow-hidden">
                            <CardContent className="flex flex-col items-center justify-start gap-2 px-5">
                              <div className="font-medium">
                                {getWeekday(item.dt)}
                              </div>

                              <div className="size-16">
                                <img
                                  src={allIcons[item.weather[0].icon]}
                                  alt="weather icon"
                                />
                              </div>

                              <div className="font-medium">
                                {item.main.temp_min !== item.main.temp_max
                                  ? `${item.main.temp_min}°C - ${item.main.temp_max}°C`
                                  : `${item.main.temp}°C`}
                              </div>

                              <Tooltip>
                                <TooltipTrigger>
                                  <div className="w-full text-xs truncate first-letter:capitalize">
                                    {item.weather[0].description}
                                  </div>
                                </TooltipTrigger>

                                <TooltipContent>
                                  {item.weather[0].description}
                                </TooltipContent>
                              </Tooltip>
                            </CardContent>
                          </Card>
                        </CarouselItem>
                      ),
                    )}
                  </CarouselContent>

                  <CarouselPrevious variant={"default"} />

                  <CarouselNext variant={"default"} />
                </Carousel>
              </Card>
            ) : (
              <div className="mt-10">
                <Skeleton className="w-full h-8" />
              </div>
            )}

            <div className="mt-6 text-white">
              © {new Date().getFullYear()} Được phát triển bởi Đơn Sắc ❤️
            </div>
          </Field>
        </CardContent>
      </Card>
    </div>
  );
};

export default Home;
