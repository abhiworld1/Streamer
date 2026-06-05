import Razorpay from "razorpay";
import { prisma } from "@/lib/prisma";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(req: Request) {
  const { streamerId, amount, donorName, message } = await req.json();

  const order = await razorpay.orders.create({
    amount: amount * 100, // paise
    currency: "INR",
    receipt: `donation_${Date.now()}`,
  });

  // Store pending donation
  await prisma.donation.create({
    data: {
      streamerId,
      donorName,
      message,
      amount,
      currency: "INR",
      gateway: "RAZORPAY",
      paymentId: order.id,
      status: "PENDING",
    },
  });

  return Response.json({ orderId: order.id, key: process.env.RAZORPAY_KEY_ID });
}
