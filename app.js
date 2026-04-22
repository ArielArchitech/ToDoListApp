// ============================================================
//! LANDING PAGE - HOME PAGE
// ============================================================

let loginAttempts = 0;
const MAX_ATTEMPTS = 5;

//<> INITIAL USER LOAD - LOGIN / SIGNUP

//* checking the localStorage if the userEmail exist or empty array.
const userAccountData = JSON.parse(localStorage.getItem('userInfo')) || [];

//<> PAGE GUARD HELPER FUNCTION

// This FUNCTION finds an element by its ID and returns it only if it actually exists on the current page.
// If it doesn't exist, it quietly returns null = prevent page crash. 
function getEl(id) {
    return document.getElementById(id);
};

const userEntryForm = getEl('userInfoForm');

if (userEntryForm) {

    // These lines are now INSIDE the guard, so they only run
    // when the form actually exists on the page.
    const emailInput = userEntryForm['eMail'];
    const passInput = userEntryForm['password'];
    const nameInput = userEntryForm['name'];
    const errorPass = getEl('passwordError');
    const submitBtn = getEl('submitBtn');

    //<> THE COUNTDOWN FUNCTION IN CASE OF LOCKED OUT!

    function startLockoutCountdown(remainingMs, displayUI) {
        // Show the first tick immediately so there's no 1-second delay
        const updateDisplay = () => {
            const secondsLeft = Math.ceil(remainingMs / 1000);
            const mins = Math.floor(secondsLeft / 60);
            const secs = secondsLeft % 60;
            // Formats as "4:07" or "0:53"
            displayUI.textContent = `Locked out. Try again in ${mins}:${secs.toString().padStart(2, '0')}`;
        };

        updateDisplay();

        const interval = setInterval(() => {
            remainingMs -= 1000;

            if (remainingMs <= 0) {
                // Time's up — clear the lockout and restore the form
                clearInterval(interval);
                localStorage.removeItem('loginAttempts');
                localStorage.removeItem('lockoutTime');
                loginAttempts = 0;
                submitBtn.disabled = false;
                passInput.disabled = false;
                passInput.classList.remove('hidden');
                submitBtn.value = `Let's Start`;
                submitBtn.classList.remove('disabledBtn');
                displayUI.textContent = '';
            } else {
                updateDisplay();
            }
        }, 1000);
    }

    //<> EMAIL CHANGE: detect login vs new signup
    // If there's no active login in progress, clear any stale pending email
    /*  const isActiveSession = sessionStorage.getItem('activeUserId');
     if (!isActiveSession) {
         sessionStorage.removeItem('pendingEmail');
     } */

    const savedEmail = sessionStorage.getItem('pendingEmail');
    if (savedEmail) {
        emailInput.value = savedEmail;
        emailInput.dispatchEvent(new Event('change')); // trigger field visibility logic
    }

    emailInput.addEventListener('change', () => {
        const emailValue = emailInput.value.trim();
        const existingUser = userAccountData.find(user => user.email === emailValue);

        if (existingUser) {
            sessionStorage.setItem('pendingEmail', emailValue); // ← only save for known users
            passInput.classList.remove('hidden');
            nameInput.classList.add('hidden');
            nameInput.removeAttribute('required');
        } else {
            sessionStorage.removeItem('pendingEmail'); // ← unknown email, don't persist
            passInput.classList.remove('hidden');
            nameInput.classList.remove('hidden');
            nameInput.setAttribute('required', '');
        }
    });

    //<> ATTEMPT COUNTDOWN: load saved count and re-apply lockout if needed

    loginAttempts = parseInt(localStorage.getItem('loginAttempts') || '0');

    const lockedOutDuration = 1 * 60 * 1000; // 5 minutes in milliseconds

    if (loginAttempts >= MAX_ATTEMPTS) {
        // Read the timestamp that was saved when they first got locked out
        // Do NOT overwrite it here — that was resetting the clock on every refresh
        const lockoutTime = parseInt(localStorage.getItem('lockoutTime') || '0');
        const elapsed = Date.now() - lockoutTime;

        if (elapsed >= lockedOutDuration) {
            // 5 minutes have passed — reset and let them try again
            localStorage.removeItem('loginAttempts');
            localStorage.removeItem('lockoutTime');
            loginAttempts = 0;
        } else {
            // Still within lockout window — lock UI and show countdown
            submitBtn.disabled = true;
            passInput.disabled = true;
            submitBtn.value = 'Locked Out';
            submitBtn.classList.add('disabledBtn');
            const remaining = lockedOutDuration - elapsed;
            startLockoutCountdown(remaining, errorPass);
        }
    }

    //<> HANDLING THE FORM SUBMISSION - login or register

    userEntryForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const email = emailInput.value.trim();
        const password = passInput.value;
        const name = nameInput.value.trim();

        const existingUser = userAccountData.find(user => user.email === email);

        if (existingUser) {
            if (existingUser.password === password) {
                // Save the active user's ID to sessionStorage so
                // other pages can look up who is logged in.
                sessionStorage.removeItem('pendingEmail');
                localStorage.removeItem('loginAttempts');
                sessionStorage.setItem('activeUserId', existingUser.userId);
                window.location.href = 'optionsIndex.html';
            } else {
                loginAttempts++;
                const attemptsLeft = MAX_ATTEMPTS - loginAttempts;
                localStorage.setItem('loginAttempts', loginAttempts);
                if (password.length < 8) {
                    errorPass.textContent = `Password must be at least 8 characters. ${attemptsLeft} attempt${attemptsLeft === 1 ? '' : 's'} left`;
                } else {
                    errorPass.textContent = `Wrong password! ${attemptsLeft} attempt ${attemptsLeft === 1 ? '' : 's'} left`;
                }
                if (loginAttempts >= MAX_ATTEMPTS) {
                    localStorage.setItem('lockoutTime', Date.now());
                    submitBtn.disabled = true;
                    passInput.disabled = true;
                    submitBtn.value = 'Locked Out';
                    submitBtn.classList.add('disabledBtn');
                    errorPass.textContent = 'Wrong Password. Access denied.';
                    startLockoutCountdown(lockedOutDuration, errorPass);
                }
            }
        } else {
            const newUser = {
                email: email,
                password: password,
                name: name,
                userId: Date.now()
            };
            userAccountData.push(newUser);
            localStorage.setItem('userInfo', JSON.stringify(userAccountData));
            sessionStorage.setItem('activeUserId', newUser.userId);
            window.location.href = 'optionsIndex.html';
        }
        // Clear all fields after submission
        passInput.value = '';
        nameInput.value = '';
    });
};

// ===================================================================
//! DISPLAY USERNAME — runs on all pages that have the id #nameOfUser
// ===================================================================

const nameOfUserSpan = getEl('nameOfUser');

if (nameOfUserSpan) {
    const activeUserId = sessionStorage.getItem('activeUserId');

    if (activeUserId) {
        const activeUser = userAccountData.find(
            user => String(user.userId) === String(activeUserId)
        );
        if (activeUser) {
            nameOfUserSpan.textContent = activeUser.name;
        }
    }
}

// ===================================================================
//! ADD TASK PAGE 
// ===================================================================

const addTaskForm = getEl('addTaskForm');

if (addTaskForm) {
    addTaskForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const title = getEl('taskTitle').value.trim();
        const category = getEl('taskCategory').value.trim();
        const subCategory = getEl('taskSubCategory').value.trim();
        const details = getEl('taskDetails').value.trim();
        const activeUserId = sessionStorage.getItem('activeUserId');

        const newTask = {
            id: Date.now(),
            userId: activeUserId,
            title,
            category,
            subCategory,
            details,
            createdAt: new Date().toLocaleString(),
            status: 'active'
        };
        const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        tasks.push(newTask);
        localStorage.setItem('tasks', JSON.stringify(tasks));

        window.location.href = 'tasksPage.html';
    });
}

// ============================================================
//! TASKS PAGE
// ============================================================

const scrollBarContainer = document.querySelector('.scrollBarContainer');
const taskModal = getEl('taskModal');

if (taskModal) {
    const activeUserId = sessionStorage.getItem('activeUserId');
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    function renderTaskButtons() {
        const activeTasks = tasks.filter(
            t => String(t.userId) === String(activeUserId) && t.status === 'active'
        );
        scrollBarContainer.innerHTML = '';
        activeTasks.forEach(task => {
            const btn = document.createElement('button');
            btn.className = 'btnGeneric inter taskItemBtn';
            btn.textContent = task.title.toUpperCase();
            btn.addEventListener('click', () => openModal(task));
            scrollBarContainer.appendChild(btn);
        });
    }

    function openModal(task) {
        getEl('modalTitle').textContent = task.title.toUpperCase();

        getEl('modalBody').innerHTML = `
            <span class="modalLabel">Category:</span>
            <span class="modalDetails">${task.category || '—'} / ${task.subCategory || '—'}</span>
            <span class="modalLabel">Details:</span>
            <span class="modalDetails">${task.details || '—'}</span>
            <span class="modalLabel">Created:</span>
            <span class="modalDetails">${task.createdAt}</span>
        `;

        getEl('modalActions').innerHTML = `
            <button class="btnGeneric inter modalBtn" id="btnDone">DONE</button>
            <button class="btnGeneric inter modalBtn" id="btnEdit">EDIT</button>
            <button class="btnGeneric inter modalBtn btn-delete" id="btnDelete">DELETE</button>
        `;

        getEl('btnDone').addEventListener('click', () => {
            task.status = 'completed';
            localStorage.setItem('tasks', JSON.stringify(tasks));
            taskModal.classList.add('hidden');
            renderTaskButtons();
        });

        getEl('btnEdit').addEventListener('click', () => enterEditMode(task));

        getEl('btnDelete').addEventListener('click', () => {
            const index = tasks.findIndex(t => t.id === task.id);
            tasks.splice(index, 1);
            saveAndRefresh();
        });

        taskModal.classList.remove('hidden');
    }

    function enterEditMode(task) {
        getEl('modalBody').innerHTML = `
            <input id="editTitle" type="text" class="form-input full-width inter" value="${task.title}">
            <input id="editCategory" type="text" class="form-input full-width inter" value="${task.category}">
            <input id="editSubCategory" type="text" class="form-input full-width inter" value="${task.subCategory}">
            <textarea id="editDetails" class="form-textarea inter full-width">${task.details}</textarea>
        `;

        getEl('modalActions').innerHTML = `
            <button class="btnGeneric inter modalBtn" id="btnSave">SAVE</button>
            <button class="btnGeneric inter modalBtn" id="btnCancel">CANCEL</button>
        `;

        getEl('btnSave').addEventListener('click', () => {
            task.title = getEl('editTitle').value.trim() || task.title;
            task.category = getEl('editCategory').value.trim();
            task.subCategory = getEl('editSubCategory').value.trim();
            task.details = getEl('editDetails').value.trim();
            saveAndRefresh();
        });

        getEl('btnCancel').addEventListener('click', () => openModal(task));
    }

    function saveAndRefresh() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
        taskModal.classList.add('hidden');
        renderTaskButtons();
    }

    // Close modal when clicking the dark overlay background
    taskModal.addEventListener('click', (e) => {
        if (e.target === taskModal) taskModal.classList.add('hidden');
    });

    renderTaskButtons();
}

// ============================================================
//! COMPLETED TASKS PAGE
// ============================================================

const completedListFrame = getEl('completedListFrame');

if (completedListFrame) {
    const activeUserId = sessionStorage.getItem('activeUserId');
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    function renderCompletedTasks() {
        const completedTasks = tasks.filter(
            t => String(t.userId) === String(activeUserId) && t.status === 'completed'
        );
        completedListFrame.innerHTML = '';
        completedTasks.forEach(task => {
            const div = document.createElement('div');
            div.className = 'completedTask';
            div.innerHTML = `
                <button class="restoreTaskBtn inter">↩</button>
                <p class="taskDone inter">${task.title}</p>
                <button class="deleteTask inter">X</button>`;
            div.querySelector('.restoreTaskBtn').addEventListener('click', () => {
                task.status = 'active';
                localStorage.setItem('tasks', JSON.stringify(tasks));
                renderCompletedTasks();
            });
            div.querySelector('.deleteTask').addEventListener('click', () => {
                const index = tasks.findIndex(t => t.id === task.id);
                tasks.splice(index, 1);
                localStorage.setItem('tasks', JSON.stringify(tasks));
                renderCompletedTasks();
            });
            completedListFrame.appendChild(div);
        });
    }

    renderCompletedTasks();
}