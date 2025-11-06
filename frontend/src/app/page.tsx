'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Car, MapPin, Clock, Shield } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 bg-gradient-futuristic">
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]"></div>
      </div>

      {/* Floating elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            y: [0, -20, 0],
            rotate: [0, 5, 0],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-20 left-10 w-32 h-32 bg-accent-cyan/20 rounded-full blur-xl"
        />
        <motion.div
          animate={{
            y: [0, 20, 0],
            rotate: [0, -5, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-40 right-20 w-40 h-40 bg-accent-magenta/20 rounded-full blur-xl"
        />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Navigation */}
        <nav className="flex items-center justify-between p-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-2xl font-bold bg-gradient-to-r from-accent-cyan to-accent-magenta bg-clip-text text-transparent"
          >
            Pick Pick
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex space-x-4"
          >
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
          </motion.div>
        </nav>

        {/* Hero Section */}
        <main className="flex-1 flex items-center justify-center px-6">
          <div className="max-w-6xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-accent-cyan via-accent-magenta to-accent-purple bg-clip-text text-transparent">
                Ride the Future
              </h1>
              <p className="text-xl md:text-2xl text-text-secondary mb-8 max-w-3xl mx-auto">
                Experience the next generation of ride-hailing in Ethiopia.
                Fast, safe, and connected.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
            >
              <Link href="/ride/request">
                <Button
                  size="lg"
                  className="bg-accent-cyan hover:bg-accent-cyan/80 text-bg-dark px-8 py-4 text-lg btn-futuristic"
                >
                  Book a Ride
                </Button>
              </Link>
              <Link href="/driver/register">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-accent-magenta text-accent-magenta hover:bg-accent-magenta hover:text-bg-dark px-8 py-4 text-lg"
                >
                  Drive with Us
                </Button>
              </Link>
            </motion.div>

            {/* Features */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-4xl mx-auto"
            >
              <div className="glass p-6 rounded-xl">
                <Car className="w-12 h-12 text-accent-cyan mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Premium Rides</h3>
                <p className="text-text-secondary">Choose from standard, executive, or motorcycle rides</p>
              </div>

              <div className="glass p-6 rounded-xl">
                <MapPin className="w-12 h-12 text-accent-magenta mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Live Tracking</h3>
                <p className="text-text-secondary">Real-time location updates for every ride</p>
              </div>

              <div className="glass p-6 rounded-xl">
                <Clock className="w-12 h-12 text-accent-purple mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Quick Booking</h3>
                <p className="text-text-secondary">Book a ride in seconds with smart matching</p>
              </div>

              <div className="glass p-6 rounded-xl">
                <Shield className="w-12 h-12 text-accent-cyan mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Safe & Secure</h3>
                <p className="text-text-secondary">Verified drivers and secure payment options</p>
              </div>
            </motion.div>
          </div>
        </main>

        {/* Footer */}
        <footer className="text-center p-6 text-text-secondary">
          <p>&copy; 2024 Pick Pick Ethiopia. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
}
