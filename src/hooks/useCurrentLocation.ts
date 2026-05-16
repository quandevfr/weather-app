import { useEffect, useState } from "react";

type Location = {
  lat: number;
  lon: number;
};

export const useCurrentLocation = () => {
  const isSupported = !!navigator.geolocation;
  const [location, setLocation] = useState<Location | null>(null);
  const [error, setError] = useState<string | null>(
    isSupported ? null : "Geolocation không được hỗ trợ",
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );
  }, []);

  return { location, error, loading };
};
