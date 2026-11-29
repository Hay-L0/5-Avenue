
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

const navigation = [
  {
    key: "home",
    label: "Home",
    number: "01",
    color: "#FF5A5F",
    foreground: "#171717",
    eyebrow: "Welcome to The 5th Avenue",
    heading: "A different point of view.",
    description: "Start at the beginning and discover what makes this place distinct.",
    links: [
      { label: "Back to the beginning", description: "Return to the homepage.", href: "/" },
      { label: "Get to know us", description: "A little more about The 5th Avenue.", href: "#about" }
    ]
  },
  {
    key: "work",
    label: "Work",
    number: "02",
    color: "#3A86FF",
    foreground: "#FFFFFF",
    eyebrow: "Selected highlights",
    heading: "Ideas, made tangible.",
    description: "Explore the details, experiences and things taking shape at The 5th Avenue.",
    links: [
      { label: "Explore the highlights", description: "Take a closer look at what we do.", href: "#highlights" },
      { label: "See our approach", description: "Discover the thinking behind the experience.", href: "#about" }
    ]
  },
  {
    key: "about",
    label: "About",
    number: "03",
    color: "#B8F400",
    foreground: "#171717",
    eyebrow: "The story so far",
    heading: "More than a destination.",
    description: "Get to know the thinking and intention behind The 5th Avenue.",
    links: [
      { label: "Our story", description: "The people and ideas behind the name.", href: "#about" },
      { label: "What sets us apart", description: "A closer look at the details.", href: "#highlights" }
    ]
  },
  {
    key: "services",
    label: "Services",
    number: "04",
    color: "#8338EC",
    foreground: "#FFFFFF",
    eyebrow: "What we can do together",
    heading: "Let's make it happen.",
    description: "Have something in mind? Start a conversation and tell us what you need.",
    links: [
      { label: "Explore the experience", description: "See the highlights of The 5th Avenue.", href: "#highlights" },
      { label: "Discuss your needs", description: "Tell us what you're looking for.", href: "#contact" }
    ]
  },
  {
    key: "contact",
    label: "Contact",
    number: "05",
    color: "#FFB703",
    foreground: "#171717",
    eyebrow: "Your move",
    heading: "Good things start here.",
    description: "Have a question, an idea or simply want to say hello? We're listening.",
    links: [
      { label: "Start a conversation", description: "Find your way to our contact section.", href: "#contact" },
      { label: "Back to the homepage", description: "Take another look around.", href: "/" }
    ]
  }
] as const;

type MenuKey = (typeof navigation)[number]["key"];

export function Header() {
  const headerRef = useRef<HTMLElement>(null);
  const [activeMenu, setActiveMenu] = useState<MenuKey | null>(null);
  const [previousColor, setPreviousColor] = useState("#171717");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileActive, setMobileActive] = useState<MenuKey | null>(null);

  const activateMenu = (key: MenuKey) => {
    setActiveMenu((current) => {
      if (current === key) return current;
      const previous = navigation.find((item) => item.key === current);
      setPreviousColor(previous?.color ?? "#171717");
      return key;
    });
  };

  const toggleMenu = (key: MenuKey) => {
    if (activeMenu === key) {
      setActiveMenu(null);
      return;
    }
    activateMenu(key);
  };

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        setActiveMenu(null);
        setMobileOpen(false);
        setMobileActive(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveMenu(null);
        setMobileOpen(false);
        setMobileActive(null);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const activeItem = navigation.find((item) => item.key === activeMenu);

  return (
    <header
      ref={headerRef}
      className="site-header color-nav"
      onMouseLeave={() => setActiveMenu(null)}
    >
      <div className="header-inner color-nav__inner">
        <Link
          href="/"
          className="brand color-nav__brand"
          aria-label={`${siteConfig.name} home`}
          onClick={() => {
            setActiveMenu(null);
            setMobileOpen(false);
          }}
        >
          <span>{siteConfig.name}</span>
          <small>{siteConfig.tagline}</small>
        </Link>

        <nav className="color-nav__desktop" aria-label="Main navigation">
          {navigation.map((item) => {
            const isActive = activeMenu === item.key;

            return (
              <button
                key={item.key}
                type="button"
                className={`color-nav__trigger${isActive ? " is-active" : ""}`}
                style={{ "--item-color": item.color } as CSSProperties}
                aria-expanded={isActive}
                aria-controls="color-nav-panel"
                onMouseEnter={() => activateMenu(item.key)}
                onFocus={() => activateMenu(item.key)}
                onClick={() => toggleMenu(item.key)}
              >
                {item.label}
                <span className="color-nav__trigger-line" aria-hidden="true" />
              </button>
            );
          })}
        </nav>

        <button
          className="color-nav__mobile-toggle"
          type="button"
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileOpen}
          aria-controls="color-nav-mobile"
          onClick={() => {
            setMobileOpen((open) => !open);
            setMobileActive(null);
            setActiveMenu(null);
          }}
        >
          {mobileOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>

      {activeItem && (
        <div
          key={activeItem.key}
          id="color-nav-panel"
          className="color-nav__panel"
          style={{
            "--panel-color": activeItem.color,
            "--panel-foreground": activeItem.foreground,
            "--panel-previous": previousColor
          } as CSSProperties}
        >
          <div className="color-nav__panel-inner">
            <div className="color-nav__panel-copy">
              <span className="color-nav__eyebrow">{activeItem.eyebrow}</span>
              <h2>{activeItem.heading}</h2>
              <p>{activeItem.description}</p>
            </div>

            <div className="color-nav__panel-links">
              {activeItem.links.map((link, index) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="color-nav__panel-link"
                  style={{ "--link-index": index } as CSSProperties}
                  onClick={() => setActiveMenu(null)}
                >
                  <span>
                    <strong>{link.label}</strong>
                    <small>{link.description}</small>
                  </span>
                  <ArrowUpRight size={21} strokeWidth={1.7} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
          <span className="color-nav__panel-number" aria-hidden="true">
            {activeItem.number}
          </span>
        </div>
      )}

      {mobileOpen && (
        <nav
          id="color-nav-mobile"
          className="color-nav__mobile-menu"
          aria-label="Mobile navigation"
        >
          {navigation.map((item) => {
            const isExpanded = mobileActive === item.key;

            return (
              <section
                key={item.key}
                className={`color-nav__mobile-band${isExpanded ? " is-expanded" : ""}`}
                style={{
                  "--item-color": item.color,
                  "--item-foreground": item.foreground
                } as CSSProperties}
              >
                <button
                  type="button"
                  className="color-nav__mobile-band-trigger"
                  aria-expanded={isExpanded}
                  aria-controls={`mobile-links-${item.key}`}
                  onClick={() =>
                    setMobileActive((current) =>
                      current === item.key ? null : item.key
                    )
                  }
                >
                  <span className="color-nav__mobile-number">{item.number}</span>
                  <span>{item.label}</span>
                  <span className="color-nav__mobile-symbol" aria-hidden="true">
                    {isExpanded ? "−" : "+"}
                  </span>
                </button>

                <div
                  id={`mobile-links-${item.key}`}
                  className="color-nav__mobile-links"
                  hidden={!isExpanded}
                >
                  <p>{item.description}</p>
                  {item.links.map((link) => (
                    <Link
                      key={link.label}
                      href={link.href}
                      onClick={() => {
                        setMobileOpen(false);
                        setMobileActive(null);
                      }}
                    >
                      {link.label}
                      <ArrowUpRight size={18} aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </nav>
      )}
    </header>
  );
}
