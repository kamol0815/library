import {
    Controller,
    Get,
    Post,
    Body,
    ValidationPipe,
    ParseIntPipe,
    Param,
} from '@nestjs/common';
import { BorrowsService } from './borrows.service';
import { BorrowBookDto } from './dto/borrow-book.dto';

@Controller('borrows')
export class BorrowsController {
    constructor(private readonly borrowsService: BorrowsService) { }

    @Post()
    borrowBook(@Body(ValidationPipe) borrowBookDto: BorrowBookDto) {
        return this.borrowsService.borrowBook(borrowBookDto);
    }

    @Post('return/:borrowId')
    returnBook(@Param('borrowId', ParseIntPipe) borrowId: number) {
        return this.borrowsService.returnBook(borrowId);
    }

    @Get('active')
    getBorrowedBooks() {
        return this.borrowsService.getBorrowedBooks();
    }

    @Get()
    getAllBorrows() {
        return this.borrowsService.getAllBorrows();
    }
}
