import {
    Injectable,
    NotFoundException,
    BadRequestException,
    Logger
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BooksService } from '../books/books.service';
import { UsersService } from '../users/users.service';
import { BorrowBookDto } from './dto/borrow-book.dto';

@Injectable()
export class BorrowsService {
    private readonly logger = new Logger(BorrowsService.name);

    constructor(
        private prisma: PrismaService,
        private booksService: BooksService,
        private usersService: UsersService,
    ) { }

    async borrowBook(borrowBookDto: BorrowBookDto) {
        const { userId, bookId } = borrowBookDto;

        const user = await this.usersService.findOne(userId);
        const book = await this.booksService.findOne(bookId);

        if (!book.isAvailable) {
            throw new BadRequestException('Bu kitob hozirda mavjud emas');
        }

        const existingBorrow = await this.prisma.borrow.findFirst({
            where: {
                userId,
                bookId,
                returnDate: null,
            },
        });

        if (existingBorrow) {
            throw new BadRequestException('Bu kitob allaqachon shu foydalanuvchida');
        }

        const borrow = await this.prisma.borrow.create({
            data: {
                userId,
                bookId,
            },
            include: {
                user: true,
                book: true,
            },
        });

        await this.booksService.updateAvailability(bookId, false);

        this.logger.log(
            `Kitob ijaraga berildi: "${book.title}" -> ${user.name} (Borrow ID: ${borrow.id})`
        );

        return borrow;
    }

    async returnBook(borrowId: number) {
        const borrow = await this.prisma.borrow.findUnique({
            where: { id: borrowId },
            include: {
                user: true,
                book: true,
            },
        });

        if (!borrow) {
            throw new NotFoundException(`Ijara topilmadi (ID: ${borrowId})`);
        }

        if (borrow.returnDate) {
            throw new BadRequestException('Bu kitob allaqachon qaytarilgan');
        }

        const returnedBorrow = await this.prisma.borrow.update({
            where: { id: borrowId },
            data: {
                returnDate: new Date(),
            },
            include: {
                user: true,
                book: true,
            },
        });

        await this.booksService.updateAvailability(borrow.bookId, true);

        this.logger.log(
            `Kitob qaytarildi: "${borrow.book.title}" <- ${borrow.user.name} (Borrow ID: ${borrowId})`
        );

        return returnedBorrow;
    }

    async getBorrowedBooks() {
        return this.prisma.borrow.findMany({
            where: {
                returnDate: null,
            },
            include: {
                user: true,
                book: true,
            },
            orderBy: {
                borrowDate: 'desc',
            },
        });
    }

    async getAllBorrows() {
        return this.prisma.borrow.findMany({
            include: {
                user: true,
                book: true,
            },
            orderBy: {
                borrowDate: 'desc',
            },
        });
    }
}
