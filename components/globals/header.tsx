"use client";
import Link from "next/link";
import { Button } from "../ui/button";
import { Container } from "./container";
import { useEffect, useState } from "react";
// Assuming you have Lucide or similar for icons, otherwise use strings/SVGs
import { Menu, X } from "lucide-react";

export const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { label: "home", href: "/" },
    { label: "How It Works", href: "#how-it-works" },
    { label: "browse skills", href: "/#browse-skills" },
    { label: "community", href: "/#community" },
    { label: "about", href: "/#about" },
  ];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Prevent scrolling when mobile menu is open
  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "unset";
  }, [isOpen]);

  return (
    <header
      className={`sticky transition-all duration-300 z-50 top-0 ${
        scrolled
          ? "backdrop-blur-md bg-primary/90 text-white shadow-md"
          : "bg-white text-slate-900"
      }`}
    >
      <Container>
        <nav className="flex items-center py-4 justify-between">
          {/* Logo */}
          <Link href="/" className="font-bold text-xl tracking-tight">
            SkillBank
          </Link>

          {/* Desktop Navigation */}
          <ul className="hidden md:flex items-center space-x-8">
            {navLinks.map((item, i) => (
              <li
                key={i}
                className="capitalize font-medium hover:bg-primary py-1 px-2 hover:text-white  rounded-2xl transition-colors"
              >
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-4">
            <Button
              className={`cursor-pointer ${scrolled ? "bg-white text-primary-foreground hover:bg-slate-100" : "text-white"}`}
            >
              Sign Up
            </Button>

            {/* Mobile Toggle Button */}
            <button
              className="md:hidden p-2"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle Menu"
            >
              {isOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </nav>

        {/* Mobile Menu Overlay */}
        <div
          className={`fixed inset-0 top-[72px] bg-white z-40 transition-transform duration-300 md:hidden ${
            isOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <ul className="flex flex-col items-start p-6 space-y-6 text-slate-900 h-full">
            {navLinks.map((item, i) => (
              <li
                key={i}
                className="text-2xl font-semibold capitalize w-full border-b border-slate-100 pb-4"
              >
                <Link href={item.href} onClick={() => setIsOpen(false)}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </header>
  );
};
