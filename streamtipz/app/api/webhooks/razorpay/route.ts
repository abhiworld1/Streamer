import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { ttsQueue } from "@/lib/queue";

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get("x-razorpay-signature")!;

  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!)
    .update(body)
    .digest("hex");

  if (sig !== expected) return new Response("Invalid signature", { status: 400 });

  const event = JSON.parse(body);

  if (event.event === "payment.captured") {
    const paymentId = event.payload.payment.entity.order_id;

    const donation = await prisma.donation.update({
      where: { paymentId },
      data: { status: "COMPLETED" },
      include: { streamer: true },
    });

    // Send to BullMQ to process TTS and emit
    await ttsQueue.add("process-donation", { donation });
  }

  return Response.json({ ok: true });
}
