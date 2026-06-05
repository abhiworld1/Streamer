"use client";
import { useState } from "react";
import Script from "next/script";

export default function DonationForm({ streamerId }: { streamerId: string }) {
  const [amount, setAmount] = useState<number>(100);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/donations/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ streamerId, amount, donorName: name, message }),
      });
      const data = await res.json();

      const options = {
        key: data.key,
        amount: amount * 100,
        currency: "INR",
        name: "StreamTipz",
        description: "Support the Streamer",
        order_id: data.orderId,
        handler: function (response: any) {
          alert("Payment Successful! The streamer will see your alert shortly.");
          setAmount(100);
          setName("");
          setMessage("");
        },
        theme: { color: "#9333ea" },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
      alert("Payment failed to initialize");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      <form onSubmit={handleDonate} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5 ml-1">Display Name</label>
          <input 
            required 
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all shadow-inner" 
            placeholder="AwesomeViewer99"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5 ml-1">Donation Amount (INR)</label>
          <div className="relative">
            <span className="absolute left-4 top-3.5 text-gray-400 font-medium">₹</span>
            <input 
              required 
              type="number" 
              min="1"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full bg-black/40 border border-white/10 rounded-2xl pl-9 pr-4 py-3.5 text-white font-medium focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all shadow-inner" 
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5 ml-1">Message (Read on stream)</label>
          <textarea 
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all resize-none shadow-inner" 
            placeholder="Love the stream! Keep it up!"
            rows={3}
          />
        </div>

        <button 
          type="submit" 
          disabled={loading}
          className="w-full mt-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold py-4 rounded-2xl shadow-[0_0_20px_rgba(147,51,234,0.3)] transition-all transform hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        >
          {loading ? "Processing..." : `Donate ₹${amount}`}
        </button>
      </form>
    </>
  );
}
