import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Kutubxona Boshqaruv Tizimi API ga xush kelibsiz!';
  }
}
