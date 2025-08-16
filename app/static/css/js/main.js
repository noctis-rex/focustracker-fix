// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    // Set current date
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('current-date').textContent = now.toLocaleDateString('en-US', options);
    
    // Initialize API service
    const api = new APIService();
    
    // Global state
    let tasks = [];
    let timeBlocks = [];
    let achievements = [];
    let userProfile = null;
    let taskCompletionChart = null;
    
    // DOM Elements
    const priorityTasksContainer = document.getElementById('priority-tasks');
    const regularTasksContainer = document.getElementById('regular-tasks');
    const timeBlocksContainer = document.getElementById('time-blocks-container');
    const achievementsContainer = document.getElementById('achievements-container');
    const dailyProgressBar = document.getElementById('daily-progress-bar');
    const dailyProgressText = document.getElementById('daily-progress-text');
    const priorityTasksCount = document.getElementById('priority-tasks-count');
    
    // Modal elements
    const taskModal = document.getElementById('task-modal');
    const timeBlockModal = document.getElementById('time-block-modal');
    const settingsModal = document.getElementById('settings-modal');
    const statsModal = document.getElementById('stats-modal');
    
    // Task modal elements
    const taskForm = document.getElementById('task-form');
    const taskIdInput = document.getElementById('task-id');
    const taskNameInput = document.getElementById('task-name');
    const taskPriorityInput = document.getElementById('task-priority');
    const taskDueInput = document.getElementById('task-due');
    const taskTimeEstimateInput = document.getElementById('task-time-estimate');
    const taskCategoryInput = document.getElementById('task-category');
    const taskReminderInput = document.getElementById('task-reminder');
    
    // Time block modal elements
    const timeBlockForm = document.getElementById('time-block-form');
    const timeBlockIdInput = document.getElementById('time-block-id');
    const timeBlockTitleInput = document.getElementById('time-block-title');
    const timeBlockDescriptionInput = document.getElementById('time-block-description');
    const timeBlockStartInput = document.getElementById('time-block-start');
    const timeBlockEndInput = document.getElementById('time-block-end');
    const timeBlockCategoryInput = document.getElementById('time-block-category');
    const timeBlockIntensityInput = document.getElementById('time-block-intensity');
    
    // Settings modal elements
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    const notificationTaskReminders = document.getElementById('notification-task-reminders');
    const notificationFocusAlerts = document.getElementById('notification-focus-alerts');
    const notificationAchievements = document.getElementById('notification-achievements');
    const weeklyGoalInput = document.getElementById('weekly-goal');
    
    // Stats modal elements
    const focusProgressCircle = document.getElementById('focus-progress-circle');
    const focusPercentageElement = document.getElementById('focus-percentage');
    const focusHoursElement = document.getElementById('focus-hours');
    const weeklyGoalValueElement = document.getElementById('weekly-goal-value');
    const recentAchievementsElement = document.getElementById('recent-achievements');
    
    // Initialize the app
    initApp();
    
    function initApp() {
        // Check for saved dark mode preference
        const savedDarkMode = localStorage.getItem('darkMode');
        if (savedDarkMode === 'enabled') {
            document.body.classList.add('dark-mode');
            darkModeToggle.classList.add('active');
        }
        
        // Load user data
        loadUserData();
        
        // Setup event listeners
        setupEventListeners();
        
        // Initialize particles
        initParticles();
    }
    
    function loadUserData() {
        // Load user profile
        api.getUserProfile()
            .then(profile => {
                userProfile = profile;
                updateNotificationPreferences();
                weeklyGoalInput.value = userProfile.weekly_goal;
                
                // Load tasks
                return api.getTasks();
            })
            .then(tasksData => {
                tasks = tasksData;
                renderTasks();
                updateDailyProgress();
                
                // Load time blocks
                return api.getTimeBlocks();
            })
            .then(blocksData => {
                timeBlocks = blocksData;
                renderTimeBlocks();
                
                // Load achievements
                return api.getAchievements();
            })
            .then(achievementsData => {
                achievements = achievementsData;
                renderAchievements();
                
                // Load analytics data
                return api.getAnalyticsStats();
            })
            .then(analyticsData => {
                updateAnalyticsStats(analyticsData);
            })
            .catch(error => {
                console.error('Error loading user data:', error);
                showError('Failed to load data. Please check your connection.');
            });
    }
    
    function setupEventListeners() {
        // Task modal
        document.getElementById('add-task-btn').addEventListener('click', openTaskModal);
        document.getElementById('cancel-task').addEventListener('click', () => closeTaskModal());
        document.getElementById('save-task').addEventListener('click', saveTask);
        
        // Time block modal
        document.getElementById('add-block-btn').addEventListener('click', openTimeBlockModal);
        document.getElementById('cancel-time-block').addEventListener('click', () => closeTimeBlockModal());
        document.getElementById('save-time-block').addEventListener('click', saveTimeBlock);
        
        // Settings modal
        darkModeToggle.addEventListener('click', toggleDarkMode);
        document.getElementById('settings-btn').addEventListener('click', () => {
            settingsModal.classList.remove('hidden');
        });
        document.getElementById('close-settings').addEventListener('click', saveSettings);
        
        // Stats modal
        document.getElementById('stats-btn').addEventListener('click', () => {
            loadAnalyticsStats();
            statsModal.classList.remove('hidden');
        });
        document.getElementById('close-stats').addEventListener('click', () => {
            statsModal.classList.add('hidden');
        });
        
        // Navigation tabs
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                const tabName = tab.getAttribute('data-tab');
                // In a real app, this would switch views
                console.log(`Navigating to ${tabName}`);
            });
        });
        
        // Pomodoro timer
        setupPomodoroTimer();
    }
    
    function updateNotificationPreferences() {
        if (!userProfile) return;
        
        notificationTaskReminders.checked = userProfile.notification_preferences.task_reminders;
        notificationFocusAlerts.checked = userProfile.notification_preferences.focus_alerts;
        notificationAchievements.checked = userProfile.notification_preferences.achievements;
    }
    
    function saveSettings() {
        // Update user profile
        const updatedProfile = {
            dark_mode: darkModeToggle.classList.contains('active'),
            notification_preferences: {
                task_reminders: notificationTaskReminders.checked,
                focus_alerts: notificationFocusAlerts.checked,
                achievements: notificationAchievements.checked
            },
            weekly_goal: parseInt(weeklyGoalInput.value)
        };
        
        api.updateUserProfile(updatedProfile)
            .then(profile => {
                userProfile = profile;
                settingsModal.classList.add('hidden');
                showSuccess('Settings saved successfully!');
            })
            .catch(error => {
                console.error('Error saving settings:', error);
                showError('Failed to save settings. Please try again.');
            });
    }
    
    function toggleDarkMode() {
        document.body.classList.toggle('dark-mode');
        darkModeToggle.classList.toggle('active');
        
        // Save preference
        if (document.body.classList.contains('dark-mode')) {
            localStorage.setItem('darkMode', 'enabled');
        } else {
            localStorage.setItem('darkMode', 'disabled');
        }
    }
    
    function renderTasks() {
        // Clear containers
        priorityTasksContainer.innerHTML = '';
        regularTasksContainer.innerHTML = '';
        
        // Filter and sort tasks
        const highPriorityTasks = tasks.filter(task => task.priority === 'high' && !task.completed);
        const otherTasks = tasks.filter(task => task.priority !== 'high' && !task.completed);
        
        // Render high priority tasks
        highPriorityTasks.forEach(task => {
            priorityTasksContainer.appendChild(createTaskElement(task));
        });
        
        // Render other tasks
        otherTasks.forEach(task => {
            regularTasksContainer.appendChild(createTaskElement(task));
        });
        
        // Update priority task count
        priorityTasksCount.textContent = `${highPriorityTasks.length} tasks`;
    }
    
    function createTaskElement(task) {
        const taskElement = document.createElement('div');
        taskElement.className = 'task-item bg-white dark:bg-[#00172D] border border-gray-200 dark:border-[#0F2A3F] rounded-lg p-3 hover:shadow-sm transition';
        
        let priorityClass = '';
        let priorityIcon = '';
        
        switch(task.priority) {
            case 'high':
                priorityClass = 'text-red-500';
                priorityIcon = 'fa-exclamation-circle';
                break;
            case 'medium':
                priorityClass = 'text-yellow-500';
                priorityIcon = 'fa-exclamation';
                break;
            case 'low':
                priorityClass = 'text-blue-500';
                priorityIcon = 'fa-arrow-down';
                break;
            default:
                priorityClass = 'text-gray-400';
                priorityIcon = 'fa-circle';
        }
        
        taskElement.innerHTML = `
            <div class="flex items-center justify-between">
                <div class="flex items-center space-x-3">
                    <button class="task-complete w-5 h-5 border-2 border-gray-300 dark:border-[#0F2A3F] rounded-full hover:border-indigo-500 transition ${task.completed ? 'bg-indigo-500 border-indigo-500' : ''}">
                        ${task.completed ? '<i class="fas fa-check text-white text-xs"></i>' : ''}
                    </button>
                    <div>
                        <p class="font-medium ${task.completed ? 'line-through text-gray-400' : ''} dark:text-[#A0FEFF]">${task.name}</p>
                        <div class="flex items-center space-x-2 text-xs text-gray-500 dark:text-[#7DF9FF]">
                            <i class="fas ${priorityIcon} ${priorityClass}"></i>
                            ${task.due_date ? `<span><i class="far fa-calendar-alt"></i> ${new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>` : ''}
                            ${task.time_estimate ? `<span class="flex items-center"><i class="far fa-clock"></i> ${task.time_estimate}m</span>` : ''}
                        </div>
                    </div>
                </div>
                <div class="task-actions opacity-0 transition flex space-x-1">
                    <button class="task-edit p-1 text-gray-400 hover:text-indigo-500 dark:hover:text-[#00B7FF]">
                        <i class="fas fa-pencil-alt"></i>
                    </button>
                    <button class="task-delete p-1 text-gray-400 hover:text-red-500">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            </div>
        `;
        
        // Add event listeners
        const completeBtn = taskElement.querySelector('.task-complete');
        completeBtn.addEventListener('click', () => toggleTaskCompletion(task));
        
        const editBtn = taskElement.querySelector('.task-edit');
        editBtn.addEventListener('click', () => openTaskModal(task));
        
        const deleteBtn = taskElement.querySelector('.task-delete');
        deleteBtn.addEventListener('click', () => deleteTask(task));
        
        return taskElement;
    }
    
    function toggleTaskCompletion(task) {
        const completed = !task.completed;
        
        api.toggleTaskCompletion(task.id, completed)
            .then(updatedTask => {
                // Update task in our local array
                const taskIndex = tasks.findIndex(t => t.id === task.id);
                if (taskIndex !== -1) {
                    tasks[taskIndex] = updatedTask;
                    renderTasks();
                    updateDailyProgress();
                    
                    // Update achievement progress
                    if (completed) {
                        updateAchievementProgress('All Tasks Done', 1);
                    }
                }
            })
            .catch(error => {
                console.error('Error updating task:', error);
                showError('Failed to update task. Please try again.');
            });
    }
    
    function openTaskModal(task = null) {
        // Reset form
        taskForm.reset();
        taskIdInput.value = '';
        
        if (task) {
            // Edit existing task
            taskIdInput.value = task.id;
            taskNameInput.value = task.title;
            taskPriorityInput.value = task.priority;
            if (task.due_date) {
                taskDueInput.value = task.due_date.split('T')[0];
            }
            taskTimeEstimateInput.value = task.time_estimate || '';
            taskCategoryInput.value = task.category || '';
            taskReminderInput.checked = task.reminder_set || false;
        } else {
            // Set default values for new task
            const today = new Date().toISOString().split('T')[0];
            taskDueInput.value = today;
        }
        
        taskModal.classList.remove('hidden');
        taskNameInput.focus();
    }
    
    function closeTaskModal() {
        taskModal.classList.add('hidden');
    }
    
    function saveTask() {
        const taskData = {
            title: taskNameInput.value,
            description: '',
            priority: taskPriorityInput.value,
            due_date: taskDueInput.value ? `${taskDueInput.value}T00:00:00Z` : null,
            time_estimate: taskTimeEstimateInput.value ? parseInt(taskTimeEstimateInput.value) : null,
            category: taskCategoryInput.value || null,
            reminder_set: taskReminderInput.checked
        };
        
        const taskId = taskIdInput.value;
        
        if (taskId) {
            // Update existing task
            api.updateTask(taskId, taskData)
                .then(updatedTask => {
                    const taskIndex = tasks.findIndex(t => t.id === taskId);
                    if (taskIndex !== -1) {
                        tasks[taskIndex] = updatedTask;
                    } else {
                        tasks.push(updatedTask);
                    }
                    renderTasks();
                    updateDailyProgress();
                    closeTaskModal();
                    showSuccess('Task updated successfully!');
                })
                .catch(error => {
                    console.error('Error updating task:', error);
                    showError('Failed to update task. Please check your input.');
                });
        } else {
            // Create new task
            api.createTask(taskData)
                .then(newTask => {
                    tasks.push(newTask);
                    renderTasks();
                    updateDailyProgress();
                    closeTaskModal();
                    showSuccess('Task created successfully!');
                })
                .catch(error => {
                    console.error('Error creating task:', error);
                    showError('Failed to create task. Please check your input.');
                });
        }
    }
    
    function deleteTask(task) {
        if (confirm('Are you sure you want to delete this task?')) {
            api.deleteTask(task.id)
                .then(() => {
                    tasks = tasks.filter(t => t.id !== task.id);
                    renderTasks();
                    updateDailyProgress();
                    showSuccess('Task deleted successfully!');
                })
                .catch(error => {
                    console.error('Error deleting task:', error);
                    showError('Failed to delete task. Please try again.');
                });
        }
    }
    
    function renderTimeBlocks() {
        // Clear container
        timeBlocksContainer.innerHTML = '';
        
        if (timeBlocks.length === 0) {
            timeBlocksContainer.innerHTML = `
                <div class="text-center py-4 text-gray-500 dark:text-[#7DF9FF]">
                    <i class="fas fa-clock text-3xl mb-2 opacity-50"></i>
                    <p>No time blocks scheduled</p>
                </div>
            `;
            return;
        }
        
        // Render time blocks
        timeBlocks.forEach(block => {
            const blockElement = document.createElement('div');
            blockElement.className = 'flex items-center justify-between mb-2 p-2 bg-gray-50 dark:bg-[#0F2A3F] rounded-lg';
            
            blockElement.innerHTML = `
                <div>
                    <p class="font-medium dark:text-[#A0FEFF]">${block.title}</p>
                    <p class="text-sm ${getBlockColor(block)}">${block.start_time} - ${block.end_time}</p>
                </div>
                <div class="flex space-x-2">
                    <button class="p-1 text-blue-600 dark:text-[#00B7FF] hover:bg-blue-100 dark:hover:bg-[#0F2A3F] rounded-full edit-time-block" data-id="${block.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="p-1 text-blue-600 dark:text-[#00B7FF] hover:bg-blue-100 dark:hover:bg-[#0F2A3F] rounded-full complete-time-block" data-id="${block.id}" data-completed="${block.completed}">
                        <i class="fas ${block.completed ? 'fa-undo' : 'fa-check'}"></i>
                    </button>
                </div>
            `;
            
            timeBlocksContainer.appendChild(blockElement);
        });
        
        // Add event listeners to buttons
        document.querySelectorAll('.edit-time-block').forEach(button => {
            button.addEventListener('click', (e) => {
                const blockId = e.currentTarget.getAttribute('data-id');
                const block = timeBlocks.find(b => b.id === blockId);
                openTimeBlockModal(block);
            });
        });
        
        document.querySelectorAll('.complete-time-block').forEach(button => {
            button.addEventListener('click', (e) => {
                const blockId = e.currentTarget.getAttribute('data-id');
                const completed = e.currentTarget.getAttribute('data-completed') === 'true';
                toggleTimeBlockCompletion(blockId, !completed);
            });
        });
    }
    
    function getBlockColor(block) {
        const intensity = block.intensity || 3;
        if (intensity >= 4) return 'text-purple-600 dark:text-[#00B7FF]';
        if (intensity >= 3) return 'text-blue-600 dark:text-[#00B7FF]';
        return 'text-gray-600 dark:text-[#7DF9FF]';
    }
    
    function openTimeBlockModal(block = null) {
        // Reset form
        timeBlockForm.reset();
        timeBlockIdInput.value = '';
        
        if (block) {
            // Edit existing time block
            timeBlockIdInput.value = block.id;
            timeBlockTitleInput.value = block.title;
            timeBlockDescriptionInput.value = block.description || '';
            timeBlockStartInput.value = block.start_time.split('T')[1].substring(0, 5);
            timeBlockEndInput.value = block.end_time.split('T')[1].substring(0, 5);
            timeBlockCategoryInput.value = block.category;
            timeBlockIntensityInput.value = block.intensity;
        } else {
            // Set default values for new time block
            const now = new Date();
            const startTime = now.toTimeString().substring(0, 5);
            const endTime = new Date(now.getTime() + 60 * 60 * 1000).toTimeString().substring(0, 5);
            
            timeBlockStartInput.value = startTime;
            timeBlockEndInput.value = endTime;
        }
        
        timeBlockModal.classList.remove('hidden');
        timeBlockTitleInput.focus();
    }
    
    function closeTimeBlockModal() {
        timeBlockModal.classList.add('hidden');
    }
    
    function saveTimeBlock() {
        // Format date for current date
        const today = new Date().toISOString().split('T')[0];
        
        const blockData = {
            title: timeBlockTitleInput.value,
            description: timeBlockDescriptionInput.value,
            start_time: `${today}T${timeBlockStartInput.value}:00Z`,
            end_time: `${today}T${timeBlockEndInput.value}:00Z`,
            category: timeBlockCategoryInput.value,
            intensity: parseInt(timeBlockIntensityInput.value)
        };
        
        const blockId = timeBlockIdInput.value;
        
        if (blockId) {
            // Update existing time block
            api.updateTimeBlock(blockId, blockData)
                .then(updatedBlock => {
                    const blockIndex = timeBlocks.findIndex(b => b.id === blockId);
                    if (blockIndex !== -1) {
                        timeBlocks[blockIndex] = updatedBlock;
                    } else {
                        timeBlocks.push(updatedBlock);
                    }
                    renderTimeBlocks();
                    closeTimeBlockModal();
                    showSuccess('Time block updated successfully!');
                })
                .catch(error => {
                    console.error('Error updating time block:', error);
                    showError('Failed to update time block. Please check your input.');
                });
        } else {
            // Create new time block
            api.createTimeBlock(blockData)
                .then(newBlock => {
                    timeBlocks.push(newBlock);
                    renderTimeBlocks();
                    closeTimeBlockModal();
                    showSuccess('Time block created successfully!');
                })
                .catch(error => {
                    console.error('Error creating time block:', error);
                    showError('Failed to create time block. Please check your input.');
                });
        }
    }
    
    function toggleTimeBlockCompletion(blockId, completed) {
        const blockIndex = timeBlocks.findIndex(b => b.id === blockId);
        if (blockIndex === -1) return;
        
        const block = timeBlocks[blockIndex];
        block.completed = completed;
        
        api.updateTimeBlock(blockId, { completed })
            .then(updatedBlock => {
                timeBlocks[blockIndex] = updatedBlock;
                renderTimeBlocks();
                
                // Update achievement progress
                if (completed) {
                    updateAchievementProgress('Deep Work Master', 1.5); // 1.5 hours per completed block
                }
                
                showSuccess(`Time block ${completed ? 'completed' : 'marked incomplete'}!`);
            })
            .catch(error => {
                console.error('Error updating time block:', error);
                block.completed = !completed; // Revert change
                renderTimeBlocks();
                showError('Failed to update time block. Please try again.');
            });
    }
    
    function renderAchievements() {
        achievementsContainer.innerHTML = '';
        
        // Get completed and in-progress achievements
        const completed = achievements.filter(a => a.achieved);
        const inProgress = achievements.filter(a => !a.achieved && a.progress > 0);
        const locked = achievements.filter(a => !a.achieved && a.progress === 0);
        
        // Show up to 3 achievements (completed or in-progress)
        [...completed, ...inProgress].slice(0, 3).forEach(achievement => {
            const achievementElement = document.createElement('div');
            achievementElement.className = 'bg-yellow-50 dark:bg-[#0F2A3F] rounded-lg p-3 text-center';
            
            achievementElement.innerHTML = `
                <div class="w-12 h-12 bg-yellow-100 dark:bg-[#0F2A3F] rounded-full flex items-center justify-center mx-auto mb-2">
                    <span class="text-xl">${achievement.icon}</span>
                </div>
                <p class="text-xs font-medium dark:text-[#A0FEFF]">${achievement.name}</p>
                ${achievement.target ? `<p class="text-[10px] mt-1 dark:text-[#7DF9FF]">${achievement.progress}/${achievement.target}</p>` : ''}
            `;
            
            achievementsContainer.appendChild(achievementElement);
        });
        
        // If no achievements, show a placeholder
        if (achievements.length === 0) {
            const placeholder = document.createElement('div');
            placeholder.className = 'col-span-3 text-center py-4 text-gray-500 dark:text-[#7DF9FF]';
            placeholder.innerHTML = `
                <i class="fas fa-trophy text-2xl mb-2 opacity-50"></i>
                <p>No achievements yet</p>
            `;
            achievementsContainer.appendChild(placeholder);
        }
    }
    
    function updateAchievementProgress(achievementName, increment) {
        const achievement = achievements.find(a => a.name === achievementName);
        if (!achievement || achievement.achieved) return;
        
        const newProgress = Math.min(achievement.progress + increment, achievement.target);
        
        api.updateAchievement(achievement.id, { progress: newProgress })
            .then(updatedAchievement => {
                const index = achievements.findIndex(a => a.id === achievement.id);
                if (index !== -1) {
                    achievements[index] = updatedAchievement;
                    renderAchievements();
                    
                    // Show celebration if achievement was unlocked
                    if (updatedAchievement.achieved) {
                        showCelebration(updatedAchievement);
                    }
                }
            })
            .catch(error => {
                console.error('Error updating achievement:', error);
            });
    }
    
    function showCelebration(achievement) {
        // Create celebration element
        const celebration = document.createElement('div');
        celebration.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        celebration.innerHTML = `
            <div class="bg-white dark:bg-[#00172D] rounded-lg p-6 text-center max-w-sm mx-4">
                <div class="text-6xl mb-4">${achievement.icon}</div>
                <h3 class="text-2xl font-bold mb-2 dark:text-[#A0FEFF]">Congratulations!</h3>
                <p class="text-xl mb-4 dark:text-[#7DF9FF]">${achievement.name}</p>
                <p class="mb-6 dark:text-[#7DF9FF]">${achievement.description}</p>
                <button class="px-6 py-2 bg-indigo-600 dark:bg-[#00B7FF] text-white rounded-md hover:bg-indigo-700 dark:hover:bg-[#00F2FF]">
                    Keep Going!
                </button>
            </div>
        `;
        
        document.body.appendChild(celebration);
        
        // Close celebration when button is clicked
        celebration.querySelector('button').addEventListener('click', () => {
            document.body.removeChild(celebration);
        });
        
        // Auto-close after 5 seconds
        setTimeout(() => {
            if (document.body.contains(celebration)) {
                document.body.removeChild(celebration);
            }
        }, 5000);
    }
    
    function updateDailyProgress() {
        const completedTasks = tasks.filter(t => t.completed).length;
        const totalTasks = tasks.length;
        const progress = totalTasks > 0 ? Math.min(100, Math.round((completedTasks / totalTasks) * 100)) : 0;
        
        dailyProgressBar.style.width = `${progress}%`;
        dailyProgressText.textContent = `${progress}%`;
    }
    
    function loadAnalyticsStats() {
        api.getAnalyticsStats()
            .then(stats => {
                updateAnalyticsStats(stats);
            })
            .catch(error => {
                console.error('Error loading analytics stats:', error);
                showError('Failed to load analytics data.');
            });
    }
    
    function updateAnalyticsStats(stats) {
        // Update focus progress in stats modal
        const circumference = 2 * Math.PI * 28;
        const offset = circumference - (stats.focus_percentage / 100) * circumference;
        
        focusProgressCircle.style.strokeDashoffset = offset;
        focusPercentageElement.textContent = `${stats.focus_percentage}%`;
        focusHoursElement.innerHTML = `<span class="font-medium">${stats.focus_hours} hours</span> of focused work`;
        weeklyGoalValueElement.textContent = stats.weekly_goal;
        
        // Update recent achievements
        recentAchievementsElement.innerHTML = '';
        
        const recent = achievements
            .filter(a => a.achieved)
            .sort((a, b) => new Date(b.achieved_at) - new Date(a.achieved_at))
            .slice(0, 2);
        
        if (recent.length === 0) {
            recentAchievementsElement.innerHTML = `
                <p class="text-gray-500 dark:text-[#7DF9FF]">No recent achievements</p>
            `;
        } else {
            recent.forEach(achievement => {
                const achievementElement = document.createElement('div');
                achievementElement.className = 'flex space-x-3';
                achievementElement.innerHTML = `
                    <div class="bg-yellow-50 dark:bg-[#0F2A3F] rounded-full p-3">
                        <span class="text-xl">${achievement.icon}</span>
                    </div>
                    <div>
                        <p class="font-medium dark:text-[#A0FEFF]">${achievement.name}</p>
                        <p class="text-sm text-gray-500 dark:text-[#7DF9FF]">${achievement.description}</p>
                    </div>
                `;
                recentAchievementsElement.appendChild(achievementElement);
            });
        }
        
        // Update task completion chart
        if (taskCompletionChart) {
            taskCompletionChart.destroy();
        }
        
        const ctx = document.getElementById('task-completion-chart').getContext('2d');
        taskCompletionChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: stats.weekly_data.map(d => d.name),
                datasets: [{
                    label: 'Completed Tasks',
                    data: stats.weekly_data.map(d => d.tasks),
                    backgroundColor: document.body.classList.contains('dark-mode') ? 
                        'rgba(0, 183, 255, 0.7)' : 'rgba(79, 70, 229, 0.7)',
                    borderColor: document.body.classList.contains('dark-mode') ? 
                        'rgba(0, 183, 255, 1)' : 'rgba(79, 70, 229, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: document.body.classList.contains('dark-mode') ? 'rgba(15, 42, 63, 0.5)' : 'rgba(0, 0, 0, 0.1)'
                        },
                        ticks: {
                            color: document.body.classList.contains('dark-mode') ? '#7DF9FF' : '#4a5568'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: document.body.classList.contains('dark-mode') ? '#7DF9FF' : '#4a5568'
                        }
                    }
                },
                plugins: {
                    legend: {
                        labels: {
                            color: document.body.classList.contains('dark-mode') ? '#A0FEFF' : '#4a5568'
                        }
                    }
                }
            }
        });
    }
    
    function setupPomodoroTimer() {
        const timerDisplay = document.getElementById('timer-display');
        const timerState = document.getElementById('timer-state');
        const startTimerBtn = document.getElementById('start-timer');
        const resetTimerBtn = document.getElementById('reset-timer');
        const timerPresets = document.querySelectorAll('.timer-preset');
        
        let timerInterval;
        let totalSeconds = 25 * 60;
        let isRunning = false;
        let isBreak = false;
        let focusSessions = 0;
        
        function updateTimerDisplay() {
            const minutes = Math.floor(totalSeconds / 60);
            const seconds = totalSeconds % 60;
            timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            
            // Update progress ring
            const circumference = 2 * Math.PI * 60;
            const totalTime = isBreak ? 5 * 60 : 25 * 60;
            const offset = circumference - (totalSeconds / totalTime) * circumference;
            const circle = document.querySelector('.pomodoro-timer .progress-ring__circle:last-child');
            circle.style.strokeDashoffset = offset;
        }
        
        function startTimer() {
            if (!isRunning) {
                isRunning = true;
                startTimerBtn.innerHTML = '<i class="fas fa-pause mr-1"></i> Pause';
                timerInterval = setInterval(() => {
                    totalSeconds--;
                    updateTimerDisplay();
                    
                    if (totalSeconds <= 0) {
                        clearInterval(timerInterval);
                        isRunning = false;
                        
                        // Play sound
                        const audio = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-alarm-digital-clock-beep-989.mp3');
                        audio.play();
                        
                        // Switch between focus and break
                        if (isBreak) {
                            // End of break, start focus
                            isBreak = false;
                            totalSeconds = 25 * 60;
                            timerState.textContent = 'Focus Time';
                            startTimerBtn.innerHTML = '<i class="fas fa-play mr-1"></i> Start';
                            
                            // Update achievement progress
                            focusSessions++;
                            updateAchievementProgress('10 Pomodoros', 1);
                        } else {
                            // End of focus, start break
                            isBreak = true;
                            totalSeconds = 5 * 60;
                            timerState.textContent = 'Break Time';
                            startTimerBtn.innerHTML = '<i class="fas fa-play mr-1"></i> Start';
                        }
                        
                        updateTimerDisplay();
                    }
                }, 1000);
            } else {
                // Pause timer
                clearInterval(timerInterval);
                isRunning = false;
                startTimerBtn.innerHTML = '<i class="fas fa-play mr-1"></i> Resume';
            }
        }
        
        function resetTimer() {
            clearInterval(timerInterval);
            isRunning = false;
            isBreak = false;
            totalSeconds = 25 * 60;
            timerState.textContent = 'Focus Time';
            startTimerBtn.innerHTML = '<i class="fas fa-play mr-1"></i> Start';
            updateTimerDisplay();
        }
        
        startTimerBtn.addEventListener('click', startTimer);
        resetTimerBtn.addEventListener('click', resetTimer);
        
        timerPresets.forEach(preset => {
            preset.addEventListener('click', () => {
                const minutes = parseInt(preset.dataset.minutes);
                totalSeconds = minutes * 60;
                isBreak = minutes < 25; // If less than 25 minutes, consider it a break
                timerState.textContent = isBreak ? 'Break Time' : 'Focus Time';
                updateTimerDisplay();
                
                if (isRunning) {
                    clearInterval(timerInterval);
                    startTimer();
                }
            });
        });
    }
    
    function initParticles() {
        particlesJS('particles-js', {
            particles: {
                number: { value: 80, density: { enable: true, value_area: 800 } },
                color: { value: "#00F2FF" },
                shape: { type: "circle" },
                opacity: { value: 0.5, random: true },
                size: { value: 3, random: true },
                line_linked: { 
                    enable: true, 
                    distance: 150, 
                    color: "#08E8FF", 
                    opacity: 0.4, 
                    width: 1 
                },
                move: { 
                    enable: true, 
                    speed: 2, 
                    direction: "none", 
                    random: true, 
                    straight: false, 
                    out_mode: "out" 
                }
            },
            interactivity: {
                detect_on: "canvas",
                events: {
                    onhover: { enable: true, mode: "grab" },
                    onclick: { enable: true, mode: "push" }
                }
            }
        });
    }
    
    function showSuccess(message) {
        // In a real app, this would show a toast notification
        console.log('Success:', message);
        alert(message);
    }
    
    function showError(message) {
        // In a real app, this would show a toast notification
        console.error('Error:', message);
        alert(`Error: ${message}`);
    }
});