(function () {
  'use strict';

  /* ---------------------------------------------------------
     Шаг 5: фильтр как замыкание (factory), без глобальной
     переменной без инкапсуляции.
  --------------------------------------------------------- */
  function createFilterState(initial) {
    let current = initial || 'all';
    return {
      get: function () {
        return current;
      },
      set: function (value) {
        current = value;
      },
    };
  }

  const filterState = createFilterState('all');

  // Чистая функция фильтрации через array-метод filter
  function filterTasks(tasks, filter) {
    if (filter === 'active') {
      return tasks.filter(function (task) {
        return !task.done;
      });
    }
    if (filter === 'completed') {
      return tasks.filter(function (task) {
        return task.done;
      });
    }
    return tasks.slice();
  }

  /* ---------------------------------------------------------
     Шаг 6: персист в localStorage
  --------------------------------------------------------- */
  const STORAGE_KEY = 'tasks-app-state';

  function loadTasksFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      console.error('Не удалось прочитать localStorage:', err);
      return null;
    }
  }

  function saveTasksToStorage(tasks) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (err) {
      console.error('Не удалось сохранить в localStorage:', err);
    }
  }

  /* ---------------------------------------------------------
     Шаг 3: эмуляция сети — Promise + setTimeout,
     со случайным reject примерно 1 раз из 10.
  --------------------------------------------------------- */
  function fetchInitialTasks() {
    return new Promise(function (resolve, reject) {
      setTimeout(function () {
        const shouldFail = Math.random() < 0.1;
        if (shouldFail) {
          reject(
            new Error('Не удалось загрузить список задач. Попробуйте ещё раз.'),
          );
          return;
        }
        resolve([
          { id: generateId(), text: 'Изучить Flexbox', done: true },
          {
            id: generateId(),
            text: 'Разобраться с делегированием событий',
            done: false,
          },
          { id: generateId(), text: 'Настроить localStorage', done: false },
        ]);
      }, 800);
    });
  }

  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2);
  }

  /* ---------------------------------------------------------
     Состояние приложения
  --------------------------------------------------------- */
  let tasks = [];

  /* ---------------------------------------------------------
     DOM-ссылки
  --------------------------------------------------------- */
  const form = document.getElementById('task-form');
  const input = document.getElementById('task-input');
  const list = document.getElementById('task-list');
  const counter = document.getElementById('task-counter');
  const emptyState = document.getElementById('empty-state');
  const loadingState = document.getElementById('loading-state');
  const errorState = document.getElementById('error-state');
  const errorMessageEl = errorState.querySelector('.error-message');
  const retryBtn = document.getElementById('retry-btn');
  const filterButtons = document.querySelectorAll('.filter-btn');

  /* ---------------------------------------------------------
     Шаг 4: рендер через DOM API
  --------------------------------------------------------- */
  function render() {
    const visibleTasks = filterTasks(tasks, filterState.get());

    list.innerHTML = '';

    emptyState.hidden = visibleTasks.length !== 0;

    visibleTasks.forEach(function (task) {
      list.appendChild(createTaskElement(task));
    });

    updateCounter();
  }

  function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = 'task' + (task.done ? ' task--done' : '');
    li.dataset.id = task.id;

    const doneBtn = document.createElement('button');
    doneBtn.type = 'button';
    doneBtn.className = 'task__done-btn';
    doneBtn.dataset.action = 'toggle';
    doneBtn.setAttribute('aria-pressed', String(task.done));
    doneBtn.setAttribute(
      'aria-label',
      task.done
        ? 'Отметить задачу «' + task.text + '» как невыполненную'
        : 'Отметить задачу «' + task.text + '» как выполненную',
    );
    doneBtn.textContent = task.done ? '✓' : '';

    const textSpan = document.createElement('span');
    textSpan.className = 'task__text';
    textSpan.textContent = task.text;

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'task__delete-btn';
    deleteBtn.dataset.action = 'delete';
    deleteBtn.setAttribute('aria-label', 'Удалить задачу «' + task.text + '»');
    deleteBtn.textContent = '✕';

    li.appendChild(doneBtn);
    li.appendChild(textSpan);
    li.appendChild(deleteBtn);

    return li;
  }

  /* Шаг 7: доступный счётчик через aria-live="polite" (уже в разметке) */
  function updateCounter() {
    const remaining = tasks.filter(function (task) {
      return !task.done;
    }).length;
    counter.textContent = 'Осталось задач: ' + remaining;
  }

  /* ---------------------------------------------------------
     Обработчики (только addEventListener, без onclick в HTML)
  --------------------------------------------------------- */

  // Добавление задачи
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) {
      return;
    }
    tasks.push({ id: generateId(), text: text, done: false });
    saveTasksToStorage(tasks);
    input.value = '';
    input.focus();
    render();
  });

  // Шаг 4: делегирование — один обработчик на список
  list.addEventListener('click', function (event) {
    const button = event.target.closest('button[data-action]');
    if (!button) {
      return;
    }
    const taskEl = button.closest('.task');
    const id = taskEl && taskEl.dataset.id;
    if (!id) {
      return;
    }

    if (button.dataset.action === 'toggle') {
      tasks = tasks.map(function (task) {
        return task.id === id
          ? Object.assign({}, task, { done: !task.done })
          : task;
      });
      saveTasksToStorage(tasks);
      render();
    } else if (button.dataset.action === 'delete') {
      tasks = tasks.filter(function (task) {
        return task.id !== id;
      });
      saveTasksToStorage(tasks);
      render();
    }
  });

  // Фильтры
  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterState.set(btn.dataset.filter);
      filterButtons.forEach(function (b) {
        b.setAttribute('aria-pressed', 'false');
      });
      btn.setAttribute('aria-pressed', 'true');
      render();
    });
  });

  // Повтор загрузки после ошибки
  retryBtn.addEventListener('click', function () {
    init();
  });

  /* ---------------------------------------------------------
     Шаг 3: инициализация с async/await и обработкой ошибки
  --------------------------------------------------------- */
  async function init() {
    const cached = loadTasksFromStorage();

    if (cached) {
      tasks = cached;
      loadingState.hidden = true;
      errorState.hidden = true;
      render();
      return;
    }

    loadingState.hidden = false;
    errorState.hidden = true;
    list.hidden = true;

    try {
      const initialTasks = await fetchInitialTasks();
      tasks = initialTasks;
      saveTasksToStorage(tasks);
      loadingState.hidden = true;
      list.hidden = false;
      render();
    } catch (err) {
      loadingState.hidden = true;
      errorState.hidden = false;
      errorMessageEl.textContent = err.message;
    }
  }

  init();
})();
