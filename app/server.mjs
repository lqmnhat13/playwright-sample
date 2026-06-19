import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const appDirectory = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT ?? 3000);

const initialTasks = () => [
  { id: 1, title: 'Học locator trong Playwright', completed: false },
  { id: 2, title: 'Viết test case đầu tiên', completed: true },
];

let tasks = initialTasks();
let nextId = 3;

const sendJson = (response, status, data) => {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(data));
};

const readBody = async request => {
  let body = '';
  for await (const chunk of request) body += chunk;
  return body ? JSON.parse(body) : {};
};

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? '/', `http://${request.headers.host}`);

  if (url.pathname === '/health') {
    return sendJson(response, 200, { status: 'ok' });
  }

  if (url.pathname === '/api/reset' && request.method === 'POST') {
    tasks = initialTasks();
    nextId = 3;
    return sendJson(response, 200, { message: 'Dữ liệu đã được đặt lại' });
  }

  if (url.pathname === '/api/tasks' && request.method === 'GET') {
    return sendJson(response, 200, tasks);
  }

  if (url.pathname === '/api/tasks' && request.method === 'POST') {
    const body = await readBody(request);
    const title = String(body.title ?? '').trim();

    if (!title) {
      return sendJson(response, 400, { message: 'Tên công việc là bắt buộc' });
    }

    const task = { id: nextId++, title, completed: false };
    tasks.push(task);
    return sendJson(response, 201, task);
  }

  const taskMatch = url.pathname.match(/^\/api\/tasks\/(\d+)$/);
  if (taskMatch && request.method === 'PATCH') {
    const task = tasks.find(item => item.id === Number(taskMatch[1]));
    if (!task) return sendJson(response, 404, { message: 'Không tìm thấy công việc' });

    const body = await readBody(request);
    if (typeof body.completed === 'boolean') task.completed = body.completed;
    if (typeof body.title === 'string' && body.title.trim()) task.title = body.title.trim();
    return sendJson(response, 200, task);
  }

  if (taskMatch && request.method === 'DELETE') {
    const index = tasks.findIndex(item => item.id === Number(taskMatch[1]));
    if (index === -1) return sendJson(response, 404, { message: 'Không tìm thấy công việc' });

    tasks.splice(index, 1);
    response.writeHead(204);
    return response.end();
  }

  const requestedPath = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  const filePath = join(appDirectory, 'public', requestedPath);

  try {
    const file = await readFile(filePath);
    const contentTypes = {
      '.html': 'text/html; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.js': 'text/javascript; charset=utf-8',
    };
    response.writeHead(200, {
      'Content-Type': contentTypes[extname(filePath)] ?? 'application/octet-stream',
    });
    response.end(file);
  } catch {
    sendJson(response, 404, { message: 'Không tìm thấy trang' });
  }
});

export const startServer = (serverPort = port) => new Promise((resolve, reject) => {
  server.once('error', reject);
  server.listen(serverPort, '127.0.0.1', () => {
    server.off('error', reject);
    console.log(`Todo app đang chạy tại http://127.0.0.1:${serverPort}`);
    resolve(server);
  });
});

const shutdown = () => server.close(() => process.exit(0));
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await startServer();
}
