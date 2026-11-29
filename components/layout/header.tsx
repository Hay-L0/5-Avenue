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
    color: "#FFD400",
    foreground: "#101010",
    eyebrow: "Welcome to 5th Avenue",
    heading: "Campus culture. Unfiltered.",
    description:
      "Your starting point for the conversations, people and entertainment shaping the Bells University experience.",
    links: [
      {
        label: "Back to the homepage",
        description: "Explore the latest from 5th Avenue.",
        href: "/#home",
      },
      {
        label: "Latest drops",
        description: "See what's new across our content.",
        href: "/#latest-drops",
      },
    ],
  },
  {
    key: "watch",
    label: "Watch",
    number: "02",
    color: "#FFFFFF",
    foreground: "#101010",
    eyebrow: "Watch the latest",
    heading: "Press play. Join the conversation.",
    description:
      "Catch our videos, social highlights and moments from around the campus community.",
    links: [
      {
        label: "Latest videos",
        description: "Explore the newest 5th Avenue productions.",
        href: "/#latest-drops",
      },
      {
        label: "Social highlights",
        description: "Find our content across social platforms.",
        href: "/#socials",
      },
    ],
  },
  {
    key: "shows",
    label: "Shows",
    number: "03",
    color: "#FFD400",
    foreground: "#101010",
    eyebrow: "Find your kind of entertainment",
    heading: "Different shows. One campus.",
    description:
      "From debates and interviews to game shows, challenges and comedy, there's always something to get into.",
    links: [
      {
        label: "Debates & interviews",
        description: "Opinions, questions and real conversations.",
        href: "/#shows",
      },
      {
        label: "Games, challenges & comedy",
        description: "The fun side of campus life.",
        href: "/#shows",
      },
    ],
  },
  {
    key: "participate",
    label: "Participate",
    number: "04",
    color: "#FFFFFF",
    foreground: "#101010",
    eyebrow: "This is your platform too",
    heading: "Don't just watch. Be part of it.",
    description:
      "Bring your personality, ideas and opinions. Find out how to take part in a 5th Avenue production.",
    links: [
      {
        label: "Join a production",
        description: "Put yourself forward to be featured.",
        href: "/#participate",
      },
      {
        label: "Suggest an idea",
        description: "Share a topic, game or challenge.",
        href: "/#participate",
      },
    ],
  },
  {
    key: "about",
    label: "About",
    number: "05",
    color: "#FFD400",
    foreground: "#101010",
    eyebrow: "Get to know the brand",
    heading: "Made for the Bells community.",
    description:
      "5th Avenue is a digital media and entertainment brand creating room for creativity, conversations and fun.",
    links: [
      {
        label: "Our story",
        description: "Learn what 5th Avenue is all about.",
        href: "/#about",
      },
      {
        label: "Contact & enquiries",
        description: "Get in touch with the team.",
        href: "/#contact",
      },
    ],
  },
] as const;

type MenuKey = (typeof navigation)[number]["key"];

export function Header() {
  const headerRef = useRef<HTMLElement>(null);
  const [activeMenu, setActiveMenu] = useState<MenuKey | null>(null);
  const [previousColor, setPreviousColor] = useState("#101010");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileActive, setMobileActive] = useState<MenuKey | null>(null);

  const activateMenu = (key: MenuKey) => {
    setActiveMenu((current) => {
      if (current === key) return current;
      const previous = navigation.find((item) => item.key === current);
      setPreviousColor(previous?.color ?? "#101010");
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
          style={
            {
              "--panel-color": activeItem.color,
              "--panel-foreground": activeItem.foreground,
              "--panel-previous": previousColor,
            } as CSSProperties
          }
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
                  <ArrowUpRight
                    size={21}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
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
                style={
                  {
                    "--item-color": item.color,
                    "--item-foreground": item.foreground,
                  } as CSSProperties
                }
              >
                <button
                  type="button"
                  className="color-nav__mobile-band-trigger"
                  aria-expanded={isExpanded}
                  aria-controls={`mobile-links-${item.key}`}
                  onClick={() =>
                    setMobileActive((current) =>
                      current === item.key ? null : item.key,
                    )
                  }
                >
                  <span className="color-nav__mobile-number">
                    {item.number}
                  </span>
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
