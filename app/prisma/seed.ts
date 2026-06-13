import 'dotenv/config';

import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import { PrismaClient, ProgramUnitCost, ProgramStatus } from '@prisma/client';
import Redis from 'ioredis'; // 🌟 THÊM THƯ VIỆN REDIS CLIENT

// 1. Tạo kết nối pool bằng thư viện 'pg'
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

// 2. Khởi tạo adapter
const adapter = new PrismaPg(pool);

// 3. Truyền adapter vào PrismaClient
const prisma = new PrismaClient({ adapter });

// 4. Khởi tạo kết nối Redis (Tự động lấy từ .env hoặc fallback về localhost)
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

// Cấu hình số lượng User cần tạo để Load Test
const TOTAL_USERS_FOR_LOAD_TEST = 1000;

async function main() {
  console.log('🔄 1. Bắt đầu quá trình RESET dữ liệu...');
  try {
    await prisma.$executeRawUnsafe(`TRUNCATE TABLE "ticket" CASCADE;`);
  } catch (e) {}
  await prisma.program.deleteMany({});
  await prisma.user.deleteMany({});

  // 🌟 DỌN SẠCH REDIS: Đảm bảo không còn sót lại ticket count cũ của các ID đã bị xóa
  await redis.flushdb();
  console.log('✨ Đã dọn sạch cả Database Postgres lẫn RAM Redis.');
  console.log('--------------------------------------------------');

  console.log('🌱 2. Bắt đầu quá trình GENERATE dữ liệu Load Test...');

  console.log(
    `👥 Đang chuẩn bị mảng dữ liệu gồm ${TOTAL_USERS_FOR_LOAD_TEST} khách mua vé...`,
  );
  const usersData: any[] = [];

  for (let i = 1; i <= TOTAL_USERS_FOR_LOAD_TEST; i++) {
    usersData.push({
      fullName: `Khách Hàng Thử Nghiệm ${i}`,
      createdBy: 'loadtest-script',
    });
  }

  const createdUsers = await prisma.user.createMany({
    data: usersData,
    skipDuplicates: true,
  });
  console.log(`✅ Đã tạo thành công ${createdUsers.count} Users vào Database.`);

  console.log('🎭 Đang tạo danh sách chương trình ca nhạc, kịch nghệ...');

  const programsData = [
    {
      name: 'Nhạc Kịch Đại Lộ Danh Vọng: Những Người Khốn Khổ',
      description:
        'Vở nhạc kịch kinh điển được dàn dựng với quy mô hơn 100 nghệ sĩ...',
      unitPrice: '550000',
      unitCode: ProgramUnitCost.vnd,
      ticketCount: 1500,
      status: ProgramStatus.CLOSED,
      ticketPerUser: 4,
      startOrderAt: new Date('2026-06-01T00:00:00Z'),
      endOrderAt: new Date('2026-06-25T23:59:59Z'),
      createdBy: 'system-admin',
    },
    {
      name: 'Live Concert: Thanh Âm Mùa Hè 2026',
      description:
        'Đêm nhạc hội tụ các ngôi sao Indie và Pop hàng đầu xu hướng hiện nay.',
      unitPrice: '800000',
      unitCode: ProgramUnitCost.vnd,
      ticketCount: 1000000,
      status: ProgramStatus.OPENED,
      ticketPerUser: 5000,
      startOrderAt: new Date('2026-06-05T12:00:00Z'),
      endOrderAt: new Date('2026-06-30T12:00:00Z'),
      createdBy: 'system-admin',
    },
    {
      name: 'Đêm Nhạc Thính Phòng: Giai Điệu Vĩnh Cửu',
      description:
        'Hòa tấu giao hưởng cổ điển kết hợp các bản tình ca vượt thời gian.',
      unitPrice: '1200000',
      unitCode: ProgramUnitCost.vnd,
      ticketCount: 30000,
      status: ProgramStatus.PLANNED,
      ticketPerUser: 2,
      startOrderAt: new Date('2026-07-01T09:00:00Z'),
      endOrderAt: new Date('2026-07-15T21:00:00Z'),
      createdBy: 'system-admin',
    },
    {
      name: 'Kịch Nói Tâm Lý: Bí Mật Sau Bức Màn Nhung',
      description:
        'Vở kịch chính kịch đầy kịch tính và nút thắt bất ngờ tại sân khấu kịch trung tâm.',
      unitPrice: '250000',
      unitCode: ProgramUnitCost.vnd,
      ticketCount: 4000000,
      status: ProgramStatus.OPENED,
      ticketPerUser: 5000,
      startOrderAt: new Date('2026-06-01T00:00:00Z'),
      endOrderAt: new Date('2026-06-28T18:00:00Z'),
      createdBy: 'system-admin',
    },
  ];

  const createdPrograms = await prisma.program.createMany({
    data: programsData,
    skipDuplicates: true,
  });
  console.log(
    `✅ Đã tạo thành công ${createdPrograms.count} Chương trình biểu diễn nghệ thuật.`,
  );
  console.log('--------------------------------------------------');

  // 🌟 3. ĐỒNG BỘ SỐ LƯỢNG VÉ LÊN REDIS (Dành riêng cho luồng High-Performance)
  console.log(
    '🧠 3. Đang lấy ID từ Postgres để đồng bộ Ticket Count sang RAM Redis...',
  );

  // Query ngược lại để lấy danh sách kèm ID (Chỉ lấy các chương trình đang OPENED để test)
  const openedPrograms = await prisma.program.findMany({
    where: { status: ProgramStatus.OPENED },
  });

  for (const program of openedPrograms) {
    /**
     * ⚠️ LƯU Ý: Hãy kiểm tra chuỗi Key này xem có khớp 100% với chuỗi key
     * mà bạn đang viết trong NestJS Service để check stock không nhé!
     */
    const redisKey = `program:${program.id}:slots`;

    // Nạp số lượng vé lên RAM
    await redis.set(redisKey, program.ticketCount);
    console.log(
      `   👉 Đã nạp RAM [${redisKey}] -> Giá trị: ${program.ticketCount} vé`,
    );
  }

  console.log('✅ Đồng bộ dữ liệu lên Redis hoàn tất!');
}

main()
  .then(async () => {
    await prisma.$disconnect();
    await redis.quit(); // 🌟 ĐÓNG KẾT NỐI REDIS SẠCH SẼ
    console.log('🏁 Script sinh dữ liệu hoàn tất. Sẵn sàng cho Load Test!');
  })
  .catch(async (e) => {
    console.error('🚨 Lỗi chạy seed:', e);
    await prisma.$disconnect();
    await redis.quit(); // 🌟 ĐÓNG KẾT NỐI REDIS PHÒNG KHI LỖI SẬP SCRIPT
    process.exit(1);
  });
