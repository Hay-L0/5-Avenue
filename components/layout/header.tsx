"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { ScrambleText } from "@/components/ui/scramble-text";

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
      "Bring your personality, ideas and opinions. Appear in our productions, join the creative team or share something with the community.",
    links: [
      {
        label: "Be part of a production",
        description: "Apply to appear in 5th Avenue content.",
        href: "/participate",
      },
      {
        label: "Join the production team",
        description: "Get involved behind the scenes.",
        href: "/participate",
      },
      {
        label: "Share your thoughts",
        description: "Leave a comment or suggestion.",
        href: "/community",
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
        href: "/contact",
      },
      {
        label: "Community comments",
        description: "Share your opinion with the Avenue.",
        href: "/community",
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
        {/* Brand */}
        <Link
          href="/"
          className="brand color-nav__brand"
          aria-label={`${siteConfig.name} home`}
          onClick={() => {
            setActiveMenu(null);
            setMobileOpen(false);
            setMobileActive(null);
          }}
        >
          <Image
            src="/5th-av.png"
            alt="The 5th Avenue logo"
            width={48}
            height={48}
            priority
            className="color-nav__brand-logo object-contain"
          />
        </Link>

        {/* Desktop navigation */}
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
                onClick={() => activateMenu(item.key)}
              >
                <ScrambleText trigger="hover" duration={450}>
                  {item.label}
                </ScrambleText>

                <span className="color-nav__trigger-line" aria-hidden="true" />
              </button>
            );
          })}
        </nav>

        {/* Mobile menu toggle */}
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

      {/* Desktop dropdown */}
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
              <span className="color-nav__eyebrow">
                <ScrambleText trigger="mount" duration={500}>
                  {activeItem.eyebrow}
                </ScrambleText>
              </span>

              <h2>
                <ScrambleText trigger="mount" duration={850}>
                  {activeItem.heading}
                </ScrambleText>
              </h2>

              <p>
                <ScrambleText trigger="hover" duration={650}>
                  {activeItem.description}
                </ScrambleText>
              </p>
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
                    <strong>
                      <ScrambleText trigger="hover" duration={450}>
                        {link.label}
                      </ScrambleText>
                    </strong>

                    <small>
                      <ScrambleText trigger="hover" duration={550}>
                        {link.description}
                      </ScrambleText>
                    </small>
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
            <ScrambleText trigger="mount" duration={500}>
              {activeItem.number}
            </ScrambleText>
          </span>
        </div>
      )}

      {/* Mobile navigation */}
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
                    <ScrambleText trigger="hover" duration={400}>
                      {item.number}
                    </ScrambleText>
                  </span>

                  <span>
                    <ScrambleText trigger="hover" duration={500}>
                      {item.label}
                    </ScrambleText>
                  </span>

                  <span className="color-nav__mobile-symbol" aria-hidden="true">
                    {isExpanded ? "−" : "+"}
                  </span>
                </button>

                <div
                  id={`mobile-links-${item.key}`}
                  className="color-nav__mobile-links"
                  hidden={!isExpanded}
                >
                  <p>
                    <ScrambleText trigger="hover" duration={650}>
                      {item.description}
                    </ScrambleText>
                  </p>

                  {item.links.map((link) => (
                    <Link
                      key={link.label}
                      href={link.href}
                      onClick={() => {
                        setMobileOpen(false);
                        setMobileActive(null);
                      }}
                    >
                      <ScrambleText trigger="hover" duration={500}>
                        {link.label}
                      </ScrambleText>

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
