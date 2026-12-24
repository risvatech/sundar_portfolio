"use client";
import { ChevronRight, Menu } from "lucide-react";
import { useState } from "react";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import { useApiMutation } from "@/app/hooks/useApiMutation";
import { useAuth } from "@/app/context/AuthContext";

export default function Header({ onMenuClick }) {
  const router = useRouter();
  const [openMenu, setOpenMenu] = useState(false);
  const { logoutMutation } = useAuth();
  //
  // const logoutMutation = useApiMutation({
  //   url: "/auth/logout",
  //   method: "post",
  //   onSuccessExtra: () => {
  //     router.push("/cms");
  //     window.location.href = "/cms";
  //   },
  //   onErrorExtra: (error) => {
  //     console.error("Logout failed:", error);
  //   },
  // });

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync({});
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <header className="border-b border-gray-200 bg-white shadow-sm">
      <div className="flex h-16 items-center justify-between px-6">
        <div className="flex items-center">
          <button
            onClick={onMenuClick}
            className="text-gray-400 hover:text-gray-600 lg:hidden"
            data-testid="button-hamburger-menu"
          >
            <Menu className="h-6 w-6" />
          </button>

          <nav className="ml-6 lg:ml-0">
            <ol className="flex items-center space-x-2 text-sm">
              <li>
                <a
                  // href="/"
                  className="text-gray-500 hover:text-gray-700"
                  data-testid="link-breadcrumb-home"
                ></a>
              </li>
              <li>
                <ChevronRight className="h-3 w-3 text-gray-300" />
              </li>
              <li
                className="font-medium text-gray-900"
                data-testid="text-breadcrumb-current"
              ></li>
            </ol>
          </nav>
        </div>

        <div className="flex items-center space-x-4">
          <Button onClick={handleLogout}>Log Out</Button>
        </div>
      </div>
    </header>
  );
}
