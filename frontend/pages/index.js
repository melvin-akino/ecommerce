import React, { useEffect, useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products?page=1`);
        const data = await res.json();
        setFeatured(data.products.slice(0, 6));
      } catch (error) {
        console.error('Failed to load products', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeatured();
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20 rounded-lg mb-16">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Welcome to E-Shop PH</h1>
          <p className="text-xl mb-8">Discover thousands of quality products with fast shipping</p>
          <Link href="/shop">
            <a className="bg-white text-blue-600 px-6 py-2 rounded font-bold">Shop Now</a>
          </Link>
        </div>
      </section>

      {/* Featured Products */}
      <section>
        <h2 className="text-3xl font-bold mb-8">Featured Products</h2>
        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((product) => (
              <Link key={product.id} href={`/products/${product.id}`}>
                <a className="bg-white rounded-lg shadow hover:shadow-lg p-4">
                  <div className="bg-gray-200 h-48 mb-4 rounded"></div>
                  <h3 className="font-semibold mb-2">{product.name}</h3>
                  <p className="text-blue-600 font-bold text-lg">₱{product.price.toLocaleString()}</p>
                </a>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
