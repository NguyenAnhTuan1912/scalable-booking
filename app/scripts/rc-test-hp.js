import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: {
    race_condition_attack: {
      executor: 'per-vu-iterations',
      vus: 100,
      iterations: 1,
      maxDuration: '15s',
    },
  },
  thresholds: {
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
    openedPrograms = programsArray.filter((p) => p.status === 'OPENED');

    if (openedPrograms.length > 0) {
      openedPrograms = [openedPrograms[0]];
    }
  }

  if (resUsers.status === 200) {
    const body = resUsers.json();
    users = Array.isArray(body) ? body : body.data || [];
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
  const targetProgram = data.programs[0];
  const programId = targetProgram.id;

  const randomUser = data.users[Math.floor(Math.random() * data.users.length)];

  const url = `http://localhost:3000/api/programs/${programId}/tickets/hp`;

  const payload = JSON.stringify({
    userId: randomUser.id,
    programId: programId,
    quantity: 1,
    createdBy: 'loadtest-k6-hp-race-condition',
  });

  const params = {
    headers: { 'Content-Type': 'application/json' },
  };

  const res = http.post(url, payload, params);

  check(res, {
    'Server có phản hồi (200/201 hoặc 400)': (r) =>
      r.status === 201 || r.status === 200 || r.status === 400,
    'Trừ số lượng trên RAM siêu tốc (< 25ms)': (r) => r.timings.duration < 25,
  });
}
