// components/layout/Header.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ChevronDown } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import Logo from "../../../public/sundar-logo-big.png";
import Image from "next/image";

interface NavChild {
  name: string;
  path: string;
}

interface NavItem {
  name: string;
  path: string;
  children?: NavChild[];
}

const navItems: NavItem[] = [
  { name: "Home", path: "/" },
  { name: "About", path: "/about" },
  { name: "Services", path: "/services" },
  { name: "Experience", path: "/experience" },
  {
    name: "Insights",
    path: "/insights",
    children: [
      { name: "Blogs", path: "/insights/blogs" },
      { name: "Publications", path: "/insights/publications" },
    ],
  },
];

export function Header() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isInsightsOpen, setIsInsightsOpen] = useState(false);
  const [isMobileInsightsOpen, setIsMobileInsightsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const closeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Prevent body scroll when menu open
  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileMenuOpen]);

  // Close desktop dropdown on outside click / Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsInsightsOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsInsightsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Close mobile menu whenever route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsMobileInsightsOpen(false);
  }, [pathname]);

  const clearCloseTimeout = () => {
    if (closeTimeout.current) {
      clearTimeout(closeTimeout.current);
      closeTimeout.current = null;
    }
  };

  const handleDesktopOpen = () => {
    clearCloseTimeout();
    setIsInsightsOpen(true);
  };

  const handleDesktopClose = () => {
    clearCloseTimeout();
    closeTimeout.current = setTimeout(() => setIsInsightsOpen(false), 150);
  };

  // A parent item is "active" if the path matches exactly or any child matches
  const isItemActive = (item: NavItem) => {
    if (item.children) {
      return (
        pathname === item.path ||
        item.children.some(
          (child) =>
            pathname === child.path ||
            (child.path !== "/" && pathname.startsWith(child.path + "/")),
        )
      );
    }
    return pathname === item.path;
  };

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        // 📱 Mobile always background
        "bg-card shadow-xs md:shadow-none",
        // 💻 Desktop scroll effect
        isScrolled
          ? "md:bg-card/95 md:backdrop-blur-md md:shadow-soft md:py-3"
          : "md:bg-card/95 md:py-5 py-4",
      )}
    >
      {/* NAV BAR */}
      <nav className="container-wide flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="relative w-10 h-10 md:w-12 md:h-12">
            <Image
              src={Logo}
              alt="Sundara Moorthy Logo"
              fill
              className="object-contain"
              priority
            />
          </div>
          <span className="font-serif text-base md:text-lg font-semibold text-foreground whitespace-nowrap">
            Sundara Moorthy
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          {navItems.map((item) =>
            item.children ? (
              /* ---- Dropdown parent ---- */
              <div
                key={item.path}
                ref={dropdownRef}
                className="relative"
                onMouseEnter={handleDesktopOpen}
                onMouseLeave={handleDesktopClose}
              >
                <button
                  type="button"
                  onClick={() => setIsInsightsOpen((v) => !v)}
                  aria-expanded={isInsightsOpen}
                  aria-haspopup="true"
                  className={cn(
                    "inline-flex items-center gap-1 text-sm font-medium transition-colors duration-200 relative py-1",
                    isItemActive(item)
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item.name}
                  <ChevronDown
                    size={14}
                    className={cn(
                      "transition-transform duration-200",
                      isInsightsOpen && "rotate-180",
                    )}
                  />
                  {isItemActive(item) && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
                  )}
                </button>

                {/* Dropdown menu */}
                <div
                  className={cn(
                    "absolute left-1/2 -translate-x-1/2 top-full pt-3 transition-all duration-200",
                    isInsightsOpen
                      ? "opacity-100 visible translate-y-0"
                      : "opacity-0 invisible -translate-y-1 pointer-events-none",
                  )}
                >
                  <div className="min-w-[190px] rounded-xl border border-border bg-card shadow-medium p-2">
                    {item.children.map((child) => {
                      const childActive = pathname === child.path;
                      return (
                        <Link
                          key={child.path}
                          href={child.path}
                          onClick={() => setIsInsightsOpen(false)}
                          className={cn(
                            "block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors",
                            childActive
                              ? "bg-primary/10 text-primary"
                              : "text-muted-foreground hover:text-primary hover:bg-muted/50",
                          )}
                        >
                          {child.name}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              /* ---- Regular link ---- */
              <Link
                key={item.path}
                href={item.path}
                className={cn(
                  "text-sm font-medium transition-colors duration-200 relative py-1",
                  pathname === item.path
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.name}
                {pathname === item.path && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
                )}
              </Link>
            ),
          )}
        </div>

        {/* Desktop CTA */}
        <div className="hidden md:block">
          <Button variant="warm" size="lg" className="text-white">
            <Link href="/contact">Connect</Link>
          </Button>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2"
          onClick={() => setIsMobileMenuOpen(true)}
          aria-label="Open menu"
        >
          <Menu size={24} />
        </button>
      </nav>

      {/* ================= MOBILE MENU ================= */}
      <div
        className={cn(
          "md:hidden fixed inset-0 bg-card z-50 transition-transform duration-300",
          isMobileMenuOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex flex-col h-full">
          {/* 🔥 Mobile Menu Header (Logo + Close) */}
          <div className="flex items-center justify-between px-6 py-4 border-b">
            <Link
              href="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-2"
            >
              <div className="relative w-10 h-10">
                <Image
                  src={Logo}
                  alt="Sundara Moorthy Logo"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <span className="font-serif text-base font-semibold">
                Sundara Moorthy
              </span>
            </Link>

            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="p-2"
              aria-label="Close menu"
            >
              <X size={24} />
            </button>
          </div>

          {/* Menu Items */}
          <div className="flex flex-col gap-4 px-6 py-6 overflow-y-auto">
            {navItems.map((item) =>
              item.children ? (
                /* ---- Mobile accordion parent ---- */
                <div key={item.path} className="flex flex-col">
                  <button
                    type="button"
                    onClick={() => setIsMobileInsightsOpen((v) => !v)}
                    aria-expanded={isMobileInsightsOpen}
                    className={cn(
                      "flex items-center justify-between text-base font-medium py-3 px-4 rounded-lg transition-colors",
                      isItemActive(item)
                        ? "text-primary bg-primary/10"
                        : "text-muted-foreground hover:text-primary hover:bg-muted/50",
                    )}
                  >
                    {item.name}
                    <ChevronDown
                      size={18}
                      className={cn(
                        "transition-transform duration-200",
                        isMobileInsightsOpen && "rotate-180",
                      )}
                    />
                  </button>

                  {/* Submenu */}
                  <div
                    className={cn(
                      "overflow-hidden transition-all duration-300",
                      isMobileInsightsOpen
                        ? "max-h-40 opacity-100 mt-1"
                        : "max-h-0 opacity-0",
                    )}
                  >
                    <div className="flex flex-col gap-1 pl-4">
                      {item.children.map((child) => (
                        <Link
                          key={child.path}
                          href={child.path}
                          className={cn(
                            "text-sm font-medium py-2.5 px-4 rounded-lg transition-colors",
                            pathname === child.path
                              ? "text-primary bg-primary/10"
                              : "text-muted-foreground hover:text-primary hover:bg-muted/50",
                          )}
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          {child.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  key={item.path}
                  href={item.path}
                  className={cn(
                    "text-base font-medium py-3 px-4 rounded-lg transition-colors",
                    pathname === item.path
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-primary hover:bg-muted/50",
                  )}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ),
            )}

            <Button
              variant="secondary"
              size="lg"
              className="mt-4 w-full text-white"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <Link href="/contact">Book a Consultation</Link>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
