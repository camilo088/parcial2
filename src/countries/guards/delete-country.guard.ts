import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class DeleteCountryGuard implements CanActivate {
  
  private readonly expectedToken = 'parcial-delete-token';

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const token = request.headers['x-delete-token'];

    if (!token || token !== this.expectedToken) {
      throw new UnauthorizedException(
        'Missing or invalid x-delete-token header',
      );
    }

    return true;
  }
}