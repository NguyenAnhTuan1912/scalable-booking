import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '15s', target: 100 },
    { duration: '30s', target: 300 },
    { duration: '15s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<40'],
  },
};

export function setup() {
  const resPrograms = http.get('http://localhost:3000/api/programs');
  const resUsers = http.get('http://localhost:3000/api/users?limit=1000');

  let openedPrograms = [];
  let users = [];

  if (resPrograms.status === 200) {
    const body = resPrograms.json();
    const programsArray = body.data || []; 
    openedPrograms = programsArray.filter(p => p.status === 'OPENED');
  }

  if (resUsers.status === 200) {
    const body = resUsers.json();
    users = Array.isArray(body) ? body : (body.data || []);
  }

  if (openedPrograms.length === 0) {
    console.log('⚠️ Không tìm thấy chương trình OPENED nào, dùng ID mẫu!');
    openedPrograms = [{ id: 'fallback-program-uuid' }];
  }
  if (users.length === 0) {
    console.log('⚠️ Không tìm thấy User nào, dùng ID mẫu!');
    users = [{ id: 'fallback-user-uuid' }];
  }

  return { programs: openedPrograms, users: users };
}

export default function (data) {
  const randomUser = data.users[Math.floor(Math.random() * data.users.length)];
  const randomProgram = data.programs[Math.floor(Math.random() * data.programs.length)];

  const programId = randomProgram.id;
  const url = `http://localhost:3000/api/programs/${programId}/tickets/hp`;

  // Body khớp hoàn toàn với CreateTicketDto
  const payload = JSON.stringify({
    userId: randomUser.id,
    programId: programId,
    // quantity: Math.floor(Math.random() * 3) + 1, // Mua ngẫu nhiên từ 1 - 3 vé
    quantity: 1,
    createdBy: 'loadtest-k6-hp',
  });

  const params = {
    headers: { 'Content-Type': 'application/json' },
  };

  const res = http.post(url, payload, params);

  // if (res.status > 200) {
  //   console.log(`🚨 API trả về lỗi! Status: ${res.status} | Body: ${res.body}`);
  // }

  check(res, {
    'Status thành công (200 hoặc 201)': (r) => r.status === 201 || r.status === 200,
    'Phản hồi siêu tốc trên RAM (< 25ms)': (r) => r.timings.duration < 25,
  });

  sleep(0.1);
}