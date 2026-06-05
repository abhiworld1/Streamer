import { Server } from "socket.io";
import { createAdapter } from "@socket.io/redis-adapter";
import Redis from "ioredis";

let io: Server;

export function getIO(): Server {
  if (!io) {
    io = new Server({ cors: { origin: "*" } });
    const pub = new Redis(process.env.REDIS_URL || "");
    const sub = pub.duplicate();
    io.adapter(createAdapter(pub, sub));
  }
  return io;
}

export async function emitDonationAlert(donation: any, audioUrl?: string) {
  const io = getIO();
  // Each streamer has a private room keyed to their overlayToken
  io.to(`overlay:${donation.streamer.overlayToken}`).emit("donation", {
    id: donation.id,
    donorName: donation.donorName,
    amount: donation.amount,
    currency: donation.currency,
    message: donation.message,
    audioUrl: audioUrl,
  });
}
