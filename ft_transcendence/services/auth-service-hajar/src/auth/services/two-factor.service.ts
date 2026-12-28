import { Injectable } from "@nestjs/common";
import { randomBytes, createCipheriv, createDecipheriv } from "crypto";
import { generateSecret, generateURI, verify } from "otplib";
import * as QRCode from "qrcode";

@Injectable()
export class TwoFactorService {
  private readonly issuer = "FanZone";

  // Get and validate the encryption key from the backend environment.
  private getEncryptionKey(): Buffer {
    const key = process.env.TWO_FACTOR_ENCRYPTION_KEY;

    if (!key || !/^[0-9a-fA-F]{64}$/.test(key)) {
      throw new Error(
        "TWO_FACTOR_ENCRYPTION_KEY must contain exactly 64 hexadecimal characters",
      );
    }

    // Convert the 64-character hexadecimal key into 32 bytes.
    return Buffer.from(key, "hex");
  }

  // Generate a new authenticator secret and its QR code.
  async generateSetup(email: string): Promise<{
    encryptedSecret: string;
    qrCodeDataUrl: string;
  }> {
    // Generate a cryptographically random Base32 secret.
    const secret = generateSecret();

    // Create the URI understood by Google Authenticator
    // and other compatible authenticator applications.
    const uri = generateURI({
      issuer: this.issuer,
      label: email,
      secret,
      digits: 6,
      period: 30,
      algorithm: "sha1",
    });

    // Convert the URI into an image that the frontend can display.
    const qrCodeDataUrl = await QRCode.toDataURL(uri, {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 256,
    });

    // Encrypt the secret before it is stored in the database.
    const encryptedSecret = this.encryptSecret(secret);

    // Return the encrypted secret for database storage
    // and the QR image for the frontend.
    return {
      encryptedSecret,
      qrCodeDataUrl,
    };
  }

  // Encrypt a TOTP secret using AES-256-GCM.
  encryptSecret(secret: string): string {
    const key = this.getEncryptionKey();

    // Generate a unique 12-byte initialization vector.
    const iv = randomBytes(12);

    const cipher = createCipheriv("aes-256-gcm", key, iv);

    const encrypted = Buffer.concat([
      cipher.update(secret, "utf8"),
      cipher.final(),
    ]);

    // Authentication tag protects the encrypted data from tampering.
    const authTag = cipher.getAuthTag();

    // Store IV, authentication tag and encrypted content together.
    return [
      iv.toString("hex"),
      authTag.toString("hex"),
      encrypted.toString("hex"),
    ].join(":");
  }

  // Decrypt a previously encrypted TOTP secret.
  decryptSecret(encryptedSecret: string): string {
    const key = this.getEncryptionKey();

    const parts = encryptedSecret.split(":");

    if (parts.length !== 3) {
      throw new Error("Invalid encrypted 2FA secret format");
    }

    const [ivHex, authTagHex, encryptedHex] = parts;

    if (
      !/^[0-9a-fA-F]{24}$/.test(ivHex) ||
      !/^[0-9a-fA-F]{32}$/.test(authTagHex) ||
      !/^(?:[0-9a-fA-F]{2})+$/.test(encryptedHex)
    ) {
      throw new Error("Invalid encrypted 2FA secret format");
    }

    const iv = Buffer.from(ivHex, "hex");
    const authTag = Buffer.from(authTagHex, "hex");
    const encrypted = Buffer.from(encryptedHex, "hex");

    const decipher = createDecipheriv("aes-256-gcm", key, iv);

    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);

    return decrypted.toString("utf8");
  }

  // Verify the six-digit code submitted by the user.
  async verifyCode(secret: string, token: string): Promise<boolean> {
    // Reject malformed codes before calling the TOTP library.
    if (!/^\d{6}$/.test(token)) {
      return false;
    }

    // Allow a 30-second clock difference.
    // This prevents a code from being rejected if it expires
    // while the user is entering their password and submitting.
    const result = await verify({
      secret,
      token,
      epochTolerance: 90,
    });

    return result.valid;
  }
  // 2FA: Verify a code and return the time-step in which it was generated.
  async verifyCodeAndGetStep(
    secret: string,
    token: string,
  ): Promise<number | null> {
    // A valid authenticator code must contain exactly six digits.
    if (!/^\d{6}$/.test(token)) {
      return null;
    }

    // Allow a 30-second clock difference.
    const result = await verify({
      secret,
      token,
      epochTolerance: 30,
    });

    // Reject an invalid code.
    if (!result.valid) {
      return null;
    }

    // Current time-step plus the offset returned by otplib.
    const currentStep = Math.floor(Date.now() / 1000 / 30);

    return currentStep + result.delta;
  }
}
