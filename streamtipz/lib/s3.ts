import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3Client = new S3Client({
  region: process.env.AWS_REGION || "auto",
  endpoint: process.env.S3_ENDPOINT, 
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "",
  },
});

const BUCKET_NAME = process.env.S3_BUCKET_NAME || "streamtipz";

export async function uploadAudio(buffer: Buffer, filename: string): Promise<string> {
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: `tts/${filename}`,
    Body: buffer,
    ContentType: "audio/mpeg",
  });
  
  await s3Client.send(command);
  return filename;
}

export async function getPresignedAudioUrl(filename: string): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: `tts/${filename}`,
  });
  // Presign URL valid for 1 hour
  return getSignedUrl(s3Client, command, { expiresIn: 3600 });
}
