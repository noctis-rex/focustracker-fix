document.addEventListener('DOMContentLoaded', () => {
    const app = new App();
    app.init();
});

class App {
    constructor() {
        this.api = new Api();
        this.tasks = [];
        this.timeBlocks = [];
        this.achievements = [];
        this.user = {};
        this.pomodoro = new Pomodoro(this);

        // DOM Elements
        this.elements = {
            // Task elements
            priorityTasks: document.getElementById('priority-tasks'),
            regularTasks: document.getElementById('regular-tasks'),
            priorityTasksCount: document.getElementById('priority-tasks-count'),
            addTaskBtn: document.getElementById('add-task-btn'),
            taskModal: document.getElementById('task-modal'),
            taskForm: document.getElementById('task-form'),
            cancelTaskBtn: document.getElementById('cancel-task'),
            saveTaskBtn: document.getElementById('save-task'),

            // Time block elements
            timeBlocksContainer: document.getElementById('time-blocks-container'),
            addBlockBtn: document.getElementById('add-block-btn'),
            timeBlockModal: document.getElementById('time-block-modal'),
            timeBlockForm: document.getElementById('time-block-form'),
            cancelTimeBlockBtn: document.getElementById('cancel-time-block'),
            saveTimeBlockBtn: document.getElementById('save-time-block'),

            // Pomodoro timer elements
            timerDisplay: document.getElementById('timer-display'),
            timerState: document.getElementById('timer-state'),
            startTimerBtn: document.getElementById('start-timer'),
            resetTimerBtn: document.getElementById('reset-timer'),
            timerPresets: document.querySelectorAll('.timer-preset'),

            // Achievements elements
            achievementsContainer: document.getElementById('achievements-container'),

            // Settings elements
            settingsBtn: document.getElementById('settings-btn'),
            settingsModal: document.getElementById('settings-modal'),
            closeSettingsBtn: document.getElementById('close-settings'),
            darkModeToggle: document.getElementById('dark-mode-toggle'),

            // Stats elements
            statsBtn: document.getElementById('stats-btn'),
            statsModal: document.getElementById('stats-modal'),
            closeStatsBtn: document.getElementById('close-stats'),
        };
    }

    async init() {
        this.addEventListeners();
        await this.loadData();
        this.render();
    }

    async loadData() {
        try {
            [this.tasks, this.timeBlocks, this.achievements, this.user] = await Promise.all([
                this.api.getTasks(),
                this.api.getTimeBlocks(),
                this.api.getAchievements(),
                this.api.getUserProfile(),
            ]);
        } catch (error) {
            console.error('Failed to load data', error);
        }
    }

    render() {
        this.renderTasks();
        this.renderTimeBlocks();
        this.renderAchievements();
        this.renderUser();
    }

    renderTasks() {
        this.elements.priorityTasks.innerHTML = '';
        this.elements.regularTasks.innerHTML = '';
        let priorityCount = 0;

        this.tasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            if (task.priority === 'high') {
                this.elements.priorityTasks.appendChild(taskElement);
                priorityCount++;
            } else {
                this.elements.regularTasks.appendChild(taskElement);
            }
        });

        this.elements.priorityTasksCount.textContent = `${priorityCount} tasks`;
    }

    createTaskElement(task) {
        const div = document.createElement('div');
        div.className = 'task-item bg-gray-50 dark:bg-gray-800 p-3 rounded-lg flex items-center justify-between';
        div.dataset.id = task.id;

        div.innerHTML = `
            <div class="flex items-center">
                <input type="checkbox" class="form-checkbox h-5 w-5 text-indigo-600 rounded-full" ${task.completed ? 'checked' : ''}>
                <div class="ml-3">
                    <p class="font-medium">${task.title}</p>
                    <p class="text-sm text-gray-500 dark:text-gray-400">${task.description || ''}</p>
                </div>
            </div>
            <div class="task-actions opacity-0 transition-opacity">
                <button class="edit-task-btn text-gray-500 hover:text-indigo-600"><i class="fas fa-pencil-alt"></i></button>
                <button class="delete-task-btn text-gray-500 hover:text-red-600"><i class="fas fa-trash-alt"></i></button>
            </div>
        `;

        return div;
    }

    renderTimeBlocks() {
        this.elements.timeBlocksContainer.innerHTML = '';
        this.timeBlocks.forEach(block => {
            const blockElement = this.createTimeBlockElement(block);
            this.elements.timeBlocksContainer.appendChild(blockElement);
        });
    }

    createTimeBlockElement(block) {
        const div = document.createElement('div');
        div.className = 'time-block-item bg-white dark:bg-gray-800 p-3 rounded-lg mb-2';
        div.dataset.id = block.id;

        div.innerHTML = `
            <div class="flex items-center">
                <div>
                    <p class="font-medium">${block.title}</p>
                    <p class="text-sm text-gray-500 dark:text-gray-400">${block.start_time} - ${block.end_time}</p>
                </div>
                <div class="flex items-center">
                    <span class="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full">${block.category}</span>
                    <button class="edit-block-btn ml-2 text-gray-500 hover:text-indigo-600"><i class="fas fa-pencil-alt"></i></button>
                    <button class="delete-block-btn text-gray-500 hover:text-red-600"><i class="fas fa-trash-alt"></i></button>
                </div>
            </div>
        `;

        return div;
    }

    renderAchievements() {
        this.elements.achievementsContainer.innerHTML = '';
        this.achievements.forEach(achievement => {
            const achievementElement = this.createAchievementElement(achievement);
            this.elements.achievementsContainer.appendChild(achievementElement);
        });
    }

    createAchievementElement(achievement) {
        const div = document.createElement('div');
        div.className = `achievement-item text-center p-3 rounded-lg ${achievement.achieved ? 'bg-green-100 dark:bg-green-900' : 'bg-gray-100 dark:bg-gray-800'}`;
        div.dataset.id = achievement.id;

        div.innerHTML = `
            <p class="text-2xl">${achievement.icon}</p>
            <p class="text-sm font-medium mt-1">${achievement.name}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400">${achievement.achieved ? 'Completed' : 'In Progress'}</p>
        `;

        return div;
    }

    renderUser() {
        if (this.user.dark_mode) {
            document.body.classList.add('dark-mode');
        }
    }

    addEventListeners() {
        this.elements.addTaskBtn.addEventListener('click', () => this.showTaskModal());
        this.elements.cancelTaskBtn.addEventListener('click', () => this.hideTaskModal());
        this.elements.saveTaskBtn.addEventListener('click', () => this.saveTask());

        this.elements.addBlockBtn.addEventListener('click', () => this.showTimeBlockModal());
        this.elements.cancelTimeBlockBtn.addEventListener('click', () => this.hideTimeBlockModal());
        this.elements.saveTimeBlockBtn.addEventListener('click', () => this.saveTimeBlock());

        this.elements.settingsBtn.addEventListener('click', () => this.showSettingsModal());
        this.elements.closeSettingsBtn.addEventListener('click', () => this.hideSettingsModal());
        this.elements.darkModeToggle.addEventListener('click', () => this.toggleDarkMode());

        this.elements.statsBtn.addEventListener('click', () => this.showStatsModal());
        this.elements.closeStatsBtn.addEventListener('click', () => this.hideStatsModal());

        this.elements.startTimerBtn.addEventListener('click', () => this.pomodoro.start());
        this.elements.resetTimerBtn.addEventListener('click', () => this.pomodoro.reset());

        this.elements.timerPresets.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const minutes = e.target.dataset.minutes;
                this.pomodoro.setDuration(minutes);
            });
        });

        this.elements.priorityTasks.addEventListener('click', (e) => this.handleTaskActions(e));
        this.elements.regularTasks.addEventListener('click', (e) => this.handleTaskActions(e));
        this.elements.timeBlocksContainer.addEventListener('click', (e) => this.handleTimeBlockActions(e));
    }

    handleTaskActions(e) {
        const target = e.target.closest('button');
        if (!target) return;

        const taskElement = e.target.closest('.task-item');
        const taskId = taskElement.dataset.id;

        if (target.classList.contains('edit-task-btn')) {
            this.showTaskModal(taskId);
        } else if (target.classList.contains('delete-task-btn')) {
            this.deleteTask(taskId);
        }
    }

    handleTimeBlockActions(e) {
        const target = e.target.closest('button');
        if (!target) return;

        const blockElement = e.target.closest('.time-block-item');
        const blockId = blockElement.dataset.id;

        if (target.classList.contains('edit-block-btn')) {
            this.showTimeBlockModal(blockId);
        } else if (target.classList.contains('delete-block-btn')) {
            this.deleteTimeBlock(blockId);
        }
    }

    showTaskModal(taskId = null) {
        this.elements.taskForm.reset();
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            document.getElementById('task-id').value = task.id;
            document.getElementById('task-name').value = task.title;
            document.getElementById('task-priority').value = task.priority;
            document.getElementById('task-due').value = task.due_date ? task.due_date.split('T')[0] : '';
            document.getElementById('task-time-estimate').value = task.time_estimate;
            document.getElementById('task-category').value = task.category;
            document.getElementById('task-reminder').checked = task.reminder_set;
        }
        this.elements.taskModal.classList.remove('hidden');
    }

    hideTaskModal() {
        this.elements.taskModal.classList.add('hidden');
    }

    async saveTask() {
        const id = document.getElementById('task-id').value;
        const data = {
            title: document.getElementById('task-name').value,
            priority: document.getElementById('task-priority').value,
            due_date: document.getElementById('task-due').value,
            time_estimate: document.getElementById('task-time-estimate').value,
            category: document.getElementById('task-category').value,
            reminder_set: document.getElementById('task-reminder').checked,
        };

        try {
            if (id) {
                await this.api.updateTask(id, data);
            } else {
                await this.api.createTask(data);
            }
            this.hideTaskModal();
            await this.loadData();
            this.renderTasks();
        } catch (error) {
            console.error('Failed to save task', error);
        }
    }

    async deleteTask(taskId) {
        if (!confirm('Are you sure you want to delete this task?')) return;

        try {
            await this.api.deleteTask(taskId);
            await this.loadData();
            this.renderTasks();
        } catch (error) {
            console.error('Failed to delete task', error);
        }
    }

    showTimeBlockModal(blockId = null) {
        this.elements.timeBlockForm.reset();
        const block = this.timeBlocks.find(b => b.id === blockId);
        if (block) {
            document.getElementById('time-block-id').value = block.id;
            document.getElementById('time-block-title').value = block.title;
            document.getElementById('time-block-description').value = block.description;
            document.getElementById('time-block-start').value = block.start_time;
            document.getElementById('time-block-end').value = block.end_time;
            document.getElementById('time-block-category').value = block.category;
            document.getElementById('time-block-intensity').value = block.intensity;
        }
        this.elements.timeBlockModal.classList.remove('hidden');
    }

    hideTimeBlockModal() {
        this.elements.timeBlockModal.classList.add('hidden');
    }

    async saveTimeBlock() {
        const id = document.getElementById('time-block-id').value;
        const data = {
            title: document.getElementById('time-block-title').value,
            description: document.getElementById('time-block-description').value,
            start_time: document.getElementById('time-block-start').value,
            end_time: document.getElementById('time-block-end').value,
            category: document.getElementById('time-block-category').value,
            intensity: document.getElementById('time-block-intensity').value,
        };

        try {
            if (id) {
                await this.api.updateTimeBlock(id, data);
            } else {
                await this.api.createTimeBlock(data);
            }
            this.hideTimeBlockModal();
            await this.loadData();
            this.renderTimeBlocks();
        } catch (error) {
            console.error('Failed to save time block', error);
        }
    }

    async deleteTimeBlock(blockId) {
        if (!confirm('Are you sure you want to delete this time block?')) return;

        try {
            await this.api.deleteTimeBlock(blockId);
            await this.loadData();
            this.renderTimeBlocks();
        } catch (error) {
            console.error('Failed to delete time block', error);
        }
    }

    showSettingsModal() {
        this.elements.settingsModal.classList.remove('hidden');
    }

    hideSettingsModal() {
        this.elements.settingsModal.classList.add('hidden');
    }

    toggleDarkMode() {
        document.body.classList.toggle('dark-mode');
        const isDarkMode = document.body.classList.contains('dark-mode');
        this.api.updateUserProfile({ dark_mode: isDarkMode });
    }

    showStatsModal() {
        this.elements.statsModal.classList.remove('hidden');
        this.renderCharts();
    }

    hideStatsModal() {
        this.elements.statsModal.classList.add('hidden');
    }

    renderCharts() {
        // Chart.js implementation would go here
    }
}

class Pomodoro {
    constructor(app) {
        this.app = app;
        this.duration = 25 * 60;
        this.timer = null;
        this.isRunning = false;
    }

    setDuration(minutes) {
        this.duration = minutes * 60;
        this.app.elements.timerDisplay.textContent = `${minutes}:00`;
    }

    start() {
        if (this.isRunning) {
            this.pause();
        } else {
            this.isRunning = true;
            this.app.elements.startTimerBtn.innerHTML = '<i class="fas fa-pause mr-1"></i> Pause';
            let remaining = this.duration;
            this.timer = setInterval(() => {
                const minutes = Math.floor(remaining / 60);
                const seconds = remaining % 60;
                this.app.elements.timerDisplay.textContent = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
                remaining--;
                if (remaining < 0) {
                    this.reset();
                    alert('Pomodoro session finished!');
                }
            }, 1000);
        }
    }

    pause() {
        this.isRunning = false;
        this.app.elements.startTimerBtn.innerHTML = '<i class="fas fa-play mr-1"></i> Start';
        clearInterval(this.timer);
    }

    reset() {
        this.pause();
        this.setDuration(25);
    }
}
