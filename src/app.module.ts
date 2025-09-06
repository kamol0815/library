import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { BooksModule } from './books/books.module';
import { UsersModule } from './users/users.module';
import { BorrowsModule } from './borrows/borrows.module';

@Module({
  imports: [PrismaModule, BooksModule, UsersModule, BorrowsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
