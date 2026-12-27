import { BadRequestException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { diskStorage } from 'multer';

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export const imageUploadOptions = {
  storage: diskStorage({
    destination: './marketplace-upload',
    filename: (_req, file, cb) => {
      cb(null, `${randomUUID()}.${EXTENSIONS[file.mimetype]}`);
    },
  }),
  fileFilter: (
    _req: unknown,
    file: Express.Multer.File,
    cb: (error: Error | null, accept: boolean) => void,
  ) => {
    if (file.mimetype in EXTENSIONS) cb(null, true);
    else cb(new BadRequestException('Only JPG, PNG and WEBP are allowed'), false);
  },
  limits: { fileSize: 5 * 1024 * 1024 },
};