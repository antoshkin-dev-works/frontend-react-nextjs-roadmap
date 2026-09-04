'use strict';

function loadTasks() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const isError = Math.random() < 0.1;

      if (isError) {
        reject(new Error('Не удалось загрузить задачи'));
        return;
      }
      resolve([{ id: 1, text: 'Пример задачи', done: false }]);
    }, 700);
  });
}

async function init() {
  const statusEl = document.querySelector('.status');
  statusEl.textContent = 'Загрузка...';

  try {
    const tasks = await loadTasks();
    statusEl.textContent = `Загружено задач: ${tasks.length}`;
    console.log(tasks);
  } catch (error) {
    statusEl.textContent = error.message;
  }
}

init();
