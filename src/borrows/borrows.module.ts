import { Module } from '@nestjs/common';
import { BorrowsService } from './borrows.service';
import { BorrowsController } from './borrows.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { BooksModule } from '../books/books.module';
import { UsersModule } from '../users/users.module';

@Module({
    imports: [PrismaModule, BooksModule, UsersModule],
    controllers: [BorrowsController],
    providers: [BorrowsService],
})
export class BorrowsModule { }
