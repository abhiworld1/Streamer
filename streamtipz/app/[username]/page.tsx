import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import DonationForm from "./DonationForm";

export default async function TippingPage({ params }: { params: { username: string } }) {
  const streamer = await prisma.streamer.findUnique({
    where: { username: params.username },
  });

  if (!streamer) return notFound();

  return (
    <div className="min-h-screen bg-[#0a0a0a] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-[#0a0a0a] to-[#0a0a0a] flex items-center justify-center p-4 selection:bg-purple-500/30">
      <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-700">
        
        {/* Streamer Profile Header */}
        <div className="text-center mb-8 relative">
          <div className="absolute inset-0 bg-purple-500/20 blur-[60px] rounded-full -z-10" />
          {streamer.profileImage ? (
            <img 
              src={streamer.profileImage} 
              alt={streamer.displayName} 
              className="w-28 h-28 rounded-full mx-auto shadow-2xl border border-white/10 object-cover" 
            />
          ) : (
             <div className="w-28 h-28 rounded-full mx-auto bg-gradient-to-tr from-purple-600 via-pink-500 to-amber-500 shadow-2xl border border-white/20 flex items-center justify-center">
                <span className="text-4xl text-white font-bold">{streamer.displayName.charAt(0).toUpperCase()}</span>
             </div>
          )}
          <h1 className="mt-6 text-3xl font-bold text-white tracking-tight drop-shadow-sm">{streamer.displayName}</h1>
          <p className="text-purple-300/80 font-medium mt-1">Support the stream!</p>
        </div>

        {/* Donation Form Card */}
        <div className="bg-white/[0.02] backdrop-blur-3xl border border-white/10 rounded-[2rem] p-8 shadow-2xl">
          <DonationForm streamerId={streamer.id} />
        </div>
        
        <p className="text-center text-gray-500 text-xs mt-8 font-medium">
          Powered by StreamTipz
        </p>
      </div>
    </div>
  );
}
