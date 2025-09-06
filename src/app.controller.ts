import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @Get()
  getApiInfo() {
    return {
      message: 'Kutubxona Boshqaruv Tizimi API',
      version: '1.0.0',
      endpoints: {
        books: {
          'POST /books': 'Yangi kitob qo\'shish',
          'GET /books': 'Barcha kitoblarni ko\'rish',
          'GET /books/:id': 'ID bo\'yicha kitobni ko\'rish',
          'PATCH /books/:id': 'Kitob ma\'lumotlarini tahrirlash',
          'DELETE /books/:id': 'Kitobni o\'chirish',
        },
        users: {
          'POST /users': 'Yangi foydalanuvchi qo\'shish',
          'GET /users': 'Foydalanuvchilar ro\'yxati',
          'GET /users/:id': 'Foydalanuvchi ma\'lumotlari',
          'PATCH /users/:id': 'Foydalanuvchi ma\'lumotlarini yangilash',
          'DELETE /users/:id': 'Foydalanuvchini o\'chirish',
          'GET /users/:id/history': 'Foydalanuvchi ijara tarixi (BONUS)',
        },
        borrows: {
          'POST /borrows': 'Kitobni foydalanuvchiga berish',
          'POST /borrows/return/:borrowId': 'Kitobni qaytarish',
          'GET /borrows/active': 'Hozirda ijaraga olingan kitoblar',
          'GET /borrows': 'Barcha ijara tarixini ko\'rish',
        },
      },
    };
  }
}
