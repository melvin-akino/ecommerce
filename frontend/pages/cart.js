import React, { useState, useEffect } from 'react';

export default function Cart() {
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const storedCart = localStorage.getItem('cart');
    if (storedCart) {
      const parsedCart = JSON.parse(storedCart);
      setCart(parsedCart.items || []);
      setTotal(parsedCart.total || 0);
    }
  }, []);

  if (cart.length === 0) {
    return <div className="text-center py-12">Your cart is empty</div>;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Cart Items */}
      <div className="lg:col-span-2">
        <h1 className="text-2xl font-bold mb-6">Shopping Cart</h1>
        <div className="bg-white rounded-lg shadow">
          {cart.map((item, idx) => (
            <div key={idx} className="flex gap-4 p-4 border-b">
              <div className="w-20 h-20 bg-gray-200 rounded"></div>
              <div className="flex-1">
                <h3 className="font-semibold">{item.name}</h3>
                <p className="text-blue-600">₱{item.price.toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p>x{item.quantity}</p>
                <p className="font-semibold">₱{(item.price * item.quantity).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Order Summary */}
      <div className="bg-white rounded-lg shadow p-6 h-fit">
        <h2 className="text-lg font-bold mb-4">Order Summary</h2>
        <div className="space-y-2 mb-4">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>₱{total.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span>Shipping:</span>
            <span>₱100</span>
          </div>
          <div className="flex justify-between">
            <span>Tax (12%):</span>
            <span>₱{Math.round(total * 0.12).toLocaleString()}</span>
          </div>
          <hr className="my-2" />
          <div className="flex justify-between font-bold text-lg">
            <span>Total:</span>
            <span>₱{(total + 100 + Math.round(total * 0.12)).toLocaleString()}</span>
          </div>
        </div>

        <button className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}
