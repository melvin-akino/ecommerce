import React from 'react';
import Link from 'next/link';

export default function Layout({ children }) {
  return (
    <div>
      {/* Header */}
      <header className="bg-white shadow sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/">
            <a className="text-2xl font-bold text-blue-600">E-Shop PH</a>
          </Link>
          <nav className="hidden md:flex space-x-6">
            <Link href="/"><a>Home</a></Link>
            <Link href="/shop"><a>Shop</a></Link>
          </nav>
          <div className="flex space-x-4">
            <select className="text-sm border rounded px-2 py-1">
              <option>EN</option>
              <option>FIL</option>
            </select>
            <Link href="/cart"><a className="text-blue-600 hover:text-blue-800">Cart</a></Link>
            <Link href="/login"><a className="text-blue-600 hover:text-blue-800">Login</a></Link>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-4 py-8">{children}</main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-16 py-12">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-4 gap-8">
          <div>
            <h3 className="font-bold mb-4">About</h3>
            <p className="text-sm text-gray-400">Your trusted online marketplace in the Philippines</p>
          </div>
          <div>
            <h3 className="font-bold mb-4">Quick Links</h3>
            <ul className="text-sm text-gray-400 space-y-2">
              <li><Link href="/shop"><a>Shop</a></Link></li>
              <li><Link href="#"><a>About Us</a></Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold mb-4">Support</h3>
            <ul className="text-sm text-gray-400 space-y-2">
              <li><Link href="#"><a>FAQ</a></Link></li>
              <li><Link href="#"><a>Contact</a></Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold mb-4">Contact</h3>
            <p className="text-sm text-gray-400">support@ecommerce.ph</p>
          </div>
        </div>
        <hr className="my-8 border-gray-700" />
        <div className="text-center text-gray-400 text-sm">
          © 2024 E-Shop PH. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
