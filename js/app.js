/**
 * Main Application Logic
 */

// --- Constants & State ---
// --- Constants & State ---
const state = {
    todos: JSON.parse(localStorage.getItem('nexhealth_todos')) || [
        { id: 1, text: "Morning Stretch", completed: true },
        { id: 2, text: "Drink 500ml Water", completed: false }
    ],
    currentView: 'dashboard'
};

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    setupNavigation();
    setupChat();
    renderTodos();
    animateCharts();
});

// --- Persistence Helper ---
function saveTodos() {
    localStorage.setItem('nexhealth_todos', JSON.stringify(state.todos));
}

// --- Navigation Logic ---
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-links li');
    const sections = document.querySelectorAll('.view');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            // Remove active classes
            navItems.forEach(nav => nav.classList.remove('active'));
            sections.forEach(sec => sec.classList.remove('active-view'));

            // Add active class to clicked
            item.classList.add('active');
            const tabId = item.getAttribute('data-tab');
            document.getElementById(tabId).classList.add('active-view');
        });
    });
}

// --- RAG / Chat Logic ---
function setupChat() {
    const input = document.getElementById('ragInput');
    const btn = document.getElementById('ragSendBtn');
    const display = document.getElementById('chatDisplay');

    const handleSend = async () => {
        const query = input.value.trim();
        if (!query) return;

        // User Message
        appendMessage('user', query);
        input.value = '';

        // Show loading state (simple punctuation animation or text)
        const loadingId = appendMessage('system', 'Thinking...');

        // Call RAG Engine
        try {
            const response = await window.ragEngine.processQuery(query);
            
            // Remove loading
            document.getElementById(loadingId).remove();

            // System Message
            appendMessage('system', response.text);

            // Render Suggestions
            if (response.suggestions.length > 0) {
                const suggestionsContainer = document.createElement('div');
                suggestionsContainer.style.marginTop = '10px';
                
                response.suggestions.forEach(ex => {
                    const el = document.createElement('div');
                    el.className = 'suggestion-item glass';
                    el.innerHTML = `
                        <div>
                            <strong>${ex.name}</strong><br>
                            <small style="color:#ccc">${ex.description}</small>
                        </div>
                        <button class="add-suggestion-btn" onclick="addFromSuggestion('${ex.name}')">
                            <i class="fa-solid fa-plus"></i>
                        </button>
                    `;
                    suggestionsContainer.appendChild(el);
                });
                
                // Append to the last system message or main display
                display.appendChild(suggestionsContainer);
                display.scrollTop = display.scrollHeight;
            }

        } catch (e) {
            console.error(e);
            appendMessage('system', "Sorry, I encountered an error processing your request.");
        }
    };

    btn.addEventListener('click', handleSend);
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSend();
    });
}

function appendMessage(sender, text) {
    const display = document.getElementById('chatDisplay');
    const msgDiv = document.createElement('div');
    const id = 'msg-' + Date.now();
    msgDiv.id = id;
    msgDiv.className = `message ${sender}`;
    
    // Title
    const title = sender === 'user' ? 'You' : 'AI Coach';
    
    msgDiv.innerHTML = `<span class="message-title">${title}</span>${text}`;
    display.appendChild(msgDiv);
    display.scrollTop = display.scrollHeight;
    return id;
}

// --- To-Do List Logic ---
function renderTodos() {
    const list = document.getElementById('todoList');
    list.innerHTML = '';

    state.todos.forEach(todo => {
        const li = document.createElement('li');
        li.className = `task-item ${todo.completed ? 'completed' : ''}`;
        
        li.innerHTML = `
            <div style="display:flex; align-items:center;">
                <button class="check-btn ${todo.completed ? 'checked' : ''}" onclick="toggleTodo(${todo.id})">
                    ${todo.completed ? '<i class="fa-solid fa-check" style="color:white; font-size:10px;"></i>' : ''}
                </button>
                <span>${todo.text}</span>
            </div>
            <button class="delete-btn" onclick="deleteTodo(${todo.id})">
                <i class="fa-solid fa-trash"></i>
            </button>
        `;
        list.appendChild(li);
    });
}

function addManualTask() {
    const input = document.getElementById('manualTaskInput');
    const text = input.value.trim();
    if (!text) return;

    const newTodo = {
        id: Date.now(),
        text: text,
        completed: false
    };

    state.todos.push(newTodo);
    saveTodos(); // Save persistence
    renderTodos();
    input.value = '';
    
    // Switch to todo tab to see result if not already
    // (Optional, user might want to stay on planner)
}

function addFromSuggestion(exerciseName) {
    const newTodo = {
        id: Date.now(),
        text: `Workout: ${exerciseName}`,
        completed: false
    };
    state.todos.push(newTodo);
    renderTodos();
    
    // Optional visual feedback
    const originalBtn = event.currentTarget;
    originalBtn.innerHTML = '<i class="fa-solid fa-check"></i>';
    originalBtn.style.background = '#10b981';
    setTimeout(() => {
        originalBtn.innerHTML = '<i class="fa-solid fa-plus"></i>';
        originalBtn.style.background = ''; // reset
    }, 1500);
}

function toggleTodo(id) {
    const todo = state.todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos(); // Save persistence
        renderTodos();
    }
}

function deleteTodo(id) {
    state.todos = state.todos.filter(t => t.id !== id);
    saveTodos(); // Save persistence
    renderTodos();
}

// --- Dashboard Animations ---
function animateCharts() {
    // Simple load animation for the CSS bars
    const bars = document.querySelectorAll('.chart-placeholder .bar');
    bars.forEach((bar, index) => {
        const finalHeight = bar.style.height;
        bar.style.height = '0%';
        setTimeout(() => {
            bar.style.height = finalHeight;
        }, 100 * index);
    });
}

// Expose functions to global scope for HTML onclick
window.addManualTask = addManualTask;
window.addFromSuggestion = addFromSuggestion;
window.toggleTodo = toggleTodo;
window.deleteTodo = deleteTodo;
