import { Worker } from "bullmq";
import Redis from "ioredis";
import { prisma } from "../lib/prisma";
import { uploadAudio, getPresignedAudioUrl } from "../lib/s3";
import { emitDonationAlert } from "../lib/socket";
import * as googleTTS from "google-tts-api";

const connection = new Redis(process.env.REDIS_URL || "", {
  maxRetriesPerRequest: null,
});

console.log("Starting TTS Worker...");

export const worker = new Worker(
  "tts-queue",
  async (job) => {
    const donation = job.data.donation;
    console.log(`Processing donation: ${donation.id}`);

    // Fetch streamer's alert settings
    const settings = await prisma.alertSettings.findUnique({
      where: { streamerId: donation.streamerId },
    });

    let audioUrl: string | undefined;

    if (
      settings &&
      settings.ttsEnabled &&
      donation.amount >= settings.ttsMinAmount &&
      donation.message
    ) {
      try {
        console.log(`Generating TTS for donation ${donation.id}...`);
        
        // 1. Generate TTS using google-tts-api
        const base64Audio = await googleTTS.getAudioBase64(donation.message, {
          lang: settings.ttsVoice || "en-US",
          slow: false,
          host: "https://translate.google.com",
          timeout: 10000,
        });

        const buffer = Buffer.from(base64Audio, "base64");
        const filename = `donation-${donation.id}.mp3`;

        // 2. Upload to S3/R2
        await uploadAudio(buffer, filename);

        // 3. Get Presigned URL
        audioUrl = await getPresignedAudioUrl(filename);
      } catch (error) {
        console.error(`Failed to generate/upload TTS for donation ${donation.id}:`, error);
        // Continue and emit without audio if TTS fails
      }
    }

    // Emit the alert to the OBS overlay via Socket.io
    await emitDonationAlert(donation, audioUrl);
    
    // Update donation record
    await prisma.donation.update({
      where: { id: donation.id },
      data: { ttsPlayed: true }
    });

    return { success: true, donationId: donation.id };
  },
  { connection }
);

worker.on("completed", (job) => {
  console.log(`Job ${job.id} completed!`);
});

worker.on("failed", (job, err) => {
  console.error(`Job ${job?.id} failed with ${err.message}`);
});
