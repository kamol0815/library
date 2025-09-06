import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
    private readonly logger = new Logger(BooksService.name);

    constructor(private prisma: PrismaService) { }

    async create(createBookDto: CreateBookDto) {
        const book = await this.prisma.book.create({
            data: createBookDto,
        });
        this.logger.log(`Yangi kitob qo'shildi: ${book.title} (ID: ${book.id})`);
        return book;
    }

    async findAll() {
        return this.prisma.book.findMany({
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOne(id: number) {
        const book = await this.prisma.book.findUnique({
            where: { id },
            include: {
                borrows: {
                    include: {
                        user: true,
                    },
                    orderBy: { borrowDate: 'desc' },
                },
            },
        });

        if (!book) {
            throw new NotFoundException(`Kitob topilmadi (ID: ${id})`);
        }

        return book;
    }

    async update(id: number, updateBookDto: UpdateBookDto) {
        const existingBook = await this.findOne(id);

        const updatedBook = await this.prisma.book.update({
            where: { id },
            data: updateBookDto,
        });

        this.logger.log(`Kitob yangilandi: ${updatedBook.title} (ID: ${id})`);
        return updatedBook;
    }

    async remove(id: number) {
        const existingBook = await this.findOne(id);

        await this.prisma.book.delete({
            where: { id },
        });

        this.logger.log(`Kitob o'chirildi: ${existingBook.title} (ID: ${id})`);
        return { message: 'Kitob muvaffaqiyatli o\'chirildi' };
    }

    async updateAvailability(id: number, isAvailable: boolean) {
        return this.prisma.book.update({
            where: { id },
            data: { isAvailable },
        });
    }
}
