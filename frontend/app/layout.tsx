'use client';

import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { Pill, LayoutDashboard, PlusCircle, Calendar, User, LogOut, LogIn } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const router = useRouter();

  const pathname = usePathname();
 
   useEffect(() => {
    const checkAuth = () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      setIsLoggedIn(!!token);
    };
 
    checkAuth();
    // Re-check when window is focused or storage changes
    window.addEventListener('storage', checkAuth);
    window.addEventListener('focus', checkAuth);
    return () => {
      window.removeEventListener('storage', checkAuth);
      window.removeEventListener('focus', checkAuth);
    };
  }, [pathname]); // Re-run when URL changes

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    router.push('/');
    window.location.reload();
  };

  return (
    <html lang="en" suppressHydrationWarning={true}>
      <head>
        <title>MedAssist AI | Smart Medication Adherence</title>
        <meta name="description" content="AI-powered medication reminders and prescription guidance." />
      </head>
      <body className={`${inter.className} min-h-screen flex flex-col`} suppressHydrationWarning>
        <nav className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex h-16 items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-blue-600 p-1.5 text-white">
                  <Pill size={24} />
                </div>
                <Link href="/" className="text-xl font-bold tracking-tight text-slate-900">
                  MedAssist<span className="text-blue-600">AI</span>
                </Link>
              </div>
              
              <div className="hidden md:block">
                <div className="flex items-center gap-6">
                  <Link href="/" className="nav-link flex items-center gap-2">
                    Home
                  </Link>
                  {isLoggedIn ? (
                    <>
                      <Link href="/dashboard" className="nav-link flex items-center gap-2">
                        <LayoutDashboard size={18} /> Dashboard
                      </Link>
                      <Link href="/add" className="nav-link flex items-center gap-2">
                        <PlusCircle size={18} /> Add Medication
                      </Link>
                      <Link href="/schedule" className="nav-link flex items-center gap-2">
                        <Calendar size={18} /> Schedule
                      </Link>
                      <Link href="/profile" className="nav-link flex items-center gap-2">
                        <User size={18} /> Profile
                      </Link>
                      <button 
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-rose-600 hover:bg-rose-50 transition-all"
                      >
                        <LogOut size={18} /> Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link href="/login" className="nav-link flex items-center gap-2">
                        <LogIn size={18} /> Sign In
                      </Link>
                      <Link href="/register" className="btn-primary py-2 px-6 text-sm">
                        Get Started
                      </Link>
                    </>
                  )}
                </div>
              </div>

              <div className="md:hidden">
                <button className="rounded-lg p-2 text-slate-600 hover:bg-slate-100">
                  <LayoutDashboard size={24} />
                </button>
              </div>
            </div>
          </div>
        </nav>
        
        <main className="flex-1">
          {children}
        </main>

        <footer className="border-t bg-white py-8">
          <div className="container mx-auto px-4 text-center text-sm text-slate-500">
            <p>© 2026 MedAssist AI. Dedicated to better patient outcomes.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
