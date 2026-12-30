import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { unlink } from 'node:fs/promises';
import { catchError } from 'rxjs';

// The upload is saved before the other checks. If one of them refuses the request, delete the file.
@Injectable()
export class RemoveRejectedFileInterceptor implements NestInterceptor {
    intercept(context: ExecutionContext, next: CallHandler) {
        return next.handle().pipe(
            catchError(async (error) => {
                const file = context.switchToHttp().getRequest().file;
                // The service may have already deleted it.
                if (file) await unlink(file.path).catch(() => undefined);
                throw error;
            }),
        );
    }
}
