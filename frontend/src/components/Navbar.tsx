'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/authStore';
import { Menu, X, User, LogOut } from 'lucide-react';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
  };

  return (
    <nav className="bg-bg-secondary/80 backdrop-blur-md border-b border-accent-cyan/20 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="text-2xl font-bold bg-gradient-to-r from-accent-cyan to-accent-magenta bg-clip-text text-transparent">
              Pick Pick
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/" className="text-text-primary hover:text-accent-cyan transition-colors">
              Home
            </Link>
            <Link href="/ride/request" className="text-text-primary hover:text-accent-cyan transition-colors">
              Book Ride
            </Link>
            <Link href="/driver/register" className="text-text-primary hover:text-accent-cyan transition-colors">
              Drive
            </Link>
            
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 text-text-secondary">
                  <User className="w-4 h-4" />
                  <span className="text-sm">{user?.fullName}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="text-text-primary hover:text-accent-cyan"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link href="/auth/login">
                  <Button variant="ghost" className="text-text-primary hover:text-accent-cyan">
                    Login
                  </Button>
                </Link>
                <Link href="/auth/register">
                  <Button className="bg-accent-cyan hover:bg-accent-cyan/80 text-bg-dark">
                    Get Started
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-text-primary"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-bg-secondary/95 backdrop-blur-md rounded-lg mt-2">
              <Link
                href="/"
                className="block px-3 py-2 text-text-primary hover:text-accent-cyan transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                href="/ride/request"
                className="block px-3 py-2 text-text-primary hover:text-accent-cyan transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Book Ride
              </Link>
              <Link
                href="/driver/register"
                className="block px-3 py-2 text-text-primary hover:text-accent-cyan transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Drive
              </Link>
              
              {isAuthenticated ? (
                <div className="pt-4 border-t border-accent-cyan/20">
                  <div className="flex items-center px-3 py-2 text-text-secondary">
                    <User className="w-4 h-4 mr-2" />
                    <span className="text-sm">{user?.fullName}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    className="w-full justify-start text-text-primary hover:text-accent-cyan"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </Button>
                </div>
              ) : (
                <div className="pt-4 border-t border-accent-cyan/20 space-y-2">
                  <Link href="/auth/login" className="block" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start text-text-primary hover:text-accent-cyan">
                      Login
                    </Button>
                  </Link>
                  <Link href="/auth/register" className="block" onClick={() => setIsMenuOpen(false)}>
                    <Button className="w-full bg-accent-cyan hover:bg-accent-cyan/80 text-bg-dark">
                      Get Started
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
