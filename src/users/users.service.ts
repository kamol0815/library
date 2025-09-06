import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    async create(createUserDto: CreateUserDto) {
        try {
            const user = await this.prisma.user.create({
                data: createUserDto,
            });
            return user;
        } catch (error) {
            if (error.code === 'P2002') {
                throw new ConflictException('Bu email manzil allaqachon mavjud');
            }
            throw error;
        }
    }

    async findAll() {
        return this.prisma.user.findMany({
            include: {
                borrows: {
                    include: {
                        book: true,
                    },
                    orderBy: { borrowDate: 'desc' },
                },
            },
        });
    }

    async findOne(id: number) {
        const user = await this.prisma.user.findUnique({
            where: { id },
            include: {
                borrows: {
                    include: {
                        book: true,
                    },
                    orderBy: { borrowDate: 'desc' },
                },
            },
        });

        if (!user) {
            throw new NotFoundException(`Foydalanuvchi topilmadi (ID: ${id})`);
        }

        return user;
    }

    async getUserHistory(id: number) {
        const user = await this.findOne(id);

        return {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
            },
            borrowHistory: user.borrows.map(borrow => ({
                id: borrow.id,
                book: borrow.book,
                borrowDate: borrow.borrowDate,
                returnDate: borrow.returnDate,
                status: borrow.returnDate ? 'Qaytarilgan' : 'Ijarada',
            })),
            totalBorrows: user.borrows.length,
            activeBorrows: user.borrows.filter(b => !b.returnDate).length,
        };
    }

    async update(id: number, updateUserDto: UpdateUserDto) {
        const existingUser = await this.findOne(id);

        try {
            const updatedUser = await this.prisma.user.update({
                where: { id },
                data: updateUserDto,
            });
            return updatedUser;
        } catch (error) {
            if (error.code === 'P2002') {
                throw new ConflictException('Bu email manzil allaqachon mavjud');
            }
            throw error;
        }
    }

    async remove(id: number) {
        const existingUser = await this.findOne(id);

        // Foydalanuvchining aktiv ijaralarini tekshiramiz
        const activeBorrows = await this.prisma.borrow.findMany({
            where: {
                userId: id,
                returnDate: null,
            },
        });

        if (activeBorrows.length > 0) {
            throw new ConflictException(
                `Bu foydalanuvchida ${activeBorrows.length} ta aktiv ijara mavjud. Avval kitoblarni qaytaring.`
            );
        }

        await this.prisma.user.delete({
            where: { id },
        });

        return { message: 'Foydalanuvchi muvaffaqiyatli o\'chirildi' };
    }
}
