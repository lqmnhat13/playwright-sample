const form = document.querySelector('#task-form');
const input = document.querySelector('#task-title');
const error = document.querySelector('#error-message');
const taskList = document.querySelector('#task-list');
const taskCount = document.querySelector('#task-count');

const request = async (url, options) => {
  const response = await fetch(url, options);
  const body = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(body?.message ?? 'Đã có lỗi xảy ra');
  return body;
};

const renderTasks = tasks => {
  taskList.innerHTML = '';
  taskCount.textContent = `${tasks.length} công việc`;

  for (const task of tasks) {
    const item = document.createElement('li');
    item.dataset.taskId = task.id;
    item.innerHTML = `
      <label>
        <input type="checkbox" ${task.completed ? 'checked' : ''} />
        <span class="${task.completed ? 'completed' : ''}">${task.title}</span>
      </label>
      <button class="delete" aria-label="Xóa ${task.title}">Xóa</button>
    `;

    item.querySelector('input').addEventListener('change', async event => {
      await request(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: event.target.checked }),
      });
      await loadTasks();
    });

    item.querySelector('.delete').addEventListener('click', async () => {
      await request(`/api/tasks/${task.id}`, { method: 'DELETE' });
      await loadTasks();
    });

    taskList.append(item);
  }
};

const loadTasks = async () => renderTasks(await request('/api/tasks'));

form.addEventListener('submit', async event => {
  event.preventDefault();
  error.textContent = '';

  try {
    await request('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: input.value }),
    });
    input.value = '';
    await loadTasks();
  } catch (problem) {
    error.textContent = problem.message;
  }
});

await loadTasks();
