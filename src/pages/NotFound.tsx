// Libs
import { useNavigate } from "react-router";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";

// Components
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";
import notFoundAnimate from "@/assets/404-not-found.json";

const NotFound = () => {
  const navigate = useNavigate();
  return (
    <div
      className={cn(
        "flex items-center justify-center w-full min-h-screen p-8 min-h-dvh",
      )}
    >
      <Empty className="p-0">
        <div className="w-full max-w-[1200px] max-md:max-w-full mx-auto select-auto">
          <DotLottieReact
            data={notFoundAnimate}
            autoplay
            loop
            renderConfig={{
              devicePixelRatio: window.devicePixelRatio,
            }}
          />
        </div>

        <EmptyHeader>
          <EmptyTitle>
            Trang này không tồn tại. Vui lòng quay lại trang chủ!
          </EmptyTitle>
        </EmptyHeader>

        <EmptyContent>
          <EmptyDescription>
            <Button onClick={() => navigate("/")}>Trang chủ</Button>
          </EmptyDescription>
        </EmptyContent>
      </Empty>
    </div>
  );
};

export default NotFound;
