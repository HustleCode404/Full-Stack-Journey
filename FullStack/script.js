document.addEventListener("DOMContentLoaded", () => {
    const menuToggle = document.getElementById("menu-toggle");
    const nav = document.getElementById("main-nav");
    const closeAnnouncement = document.getElementById("announcement-close");
    const announcement = document.getElementById("announcement");
    const chips = Array.from(document.querySelectorAll(".chip"));
    const templateCards = Array.from(document.querySelectorAll(".template-card"));
    const revealTargets = Array.from(document.querySelectorAll(".reveal"));

    const authModal = document.getElementById("auth-modal");
    const authClose = document.getElementById("auth-close");
    const authTabs = Array.from(document.querySelectorAll(".auth-tab"));
    const passwordToggleButtons = Array.from(document.querySelectorAll(".password-toggle"));
    const loginForm = document.getElementById("login-form");
    const signupForm = document.getElementById("signup-form");
    const authMessage = document.getElementById("auth-message");
    const loginTrigger = document.getElementById("login-trigger");
    const startFreeTrigger = document.getElementById("start-free-trigger");
    const heroStartTrigger = document.getElementById("hero-start-trigger");
    const ctaStartTrigger = document.getElementById("cta-start-trigger");
    const logoutTrigger = document.getElementById("logout-trigger");
    const userBadge = document.getElementById("user-badge");

    const todoForm = document.getElementById("todo-form");
    const todoInput = document.getElementById("todo-input");
    const todoProject = document.getElementById("todo-project");
    const todoList = document.getElementById("todo-list");
    const todoEmpty = document.getElementById("todo-empty");
    const todoCount = document.getElementById("todo-count");
    const todoTitle = document.getElementById("todo-title");
    const clearCompletedBtn = document.getElementById("clear-completed");
    const todoViewButtons = Array.from(document.querySelectorAll(".mockup-nav-btn"));

    const USERS_KEY = "taskflow_users_v1";
    const SESSION_KEY = "taskflow_session_v1";
    const TODOS_KEY = "taskflow_todos_v1";

    const defaultTodos = [
        { id: uid(), text: "Finalize sprint demo", project: "today", completed: false },
        { id: uid(), text: "Team check-in at 11:00", project: "today", completed: false },
        { id: uid(), text: "Upload client notes", project: "today", completed: false },
        { id: uid(), text: "Clean inbox", project: "inbox", completed: false },
        { id: uid(), text: "Plan next week milestones", project: "upcoming", completed: false },
        { id: uid(), text: "Design board review", project: "projects", completed: false }
    ];

    let users = loadUsers();
    let currentSession = loadSession();
    let todos = loadTodos();
    let currentView = "today";

    function uid() {
        return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    }

    function safeParse(raw, fallback) {
        try {
            return raw ? JSON.parse(raw) : fallback;
        } catch {
            return fallback;
        }
    }

    function loadUsers() {
        const parsed = safeParse(localStorage.getItem(USERS_KEY), {});
        return parsed && typeof parsed === "object" ? parsed : {};
    }

    function saveUsers(nextUsers) {
        localStorage.setItem(USERS_KEY, JSON.stringify(nextUsers));
    }

    function loadSession() {
        const email = localStorage.getItem(SESSION_KEY);
        if (!email) {
            return null;
        }
        return users[email] ? email : null;
    }

    function saveSession(email) {
        if (email) {
            localStorage.setItem(SESSION_KEY, email);
        } else {
            localStorage.removeItem(SESSION_KEY);
        }
        currentSession = email;
    }

    function loadTodos() {
        const parsed = safeParse(localStorage.getItem(TODOS_KEY), null);
        if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
        }
        localStorage.setItem(TODOS_KEY, JSON.stringify(defaultTodos));
        return defaultTodos;
    }

    function saveTodos(nextTodos) {
        localStorage.setItem(TODOS_KEY, JSON.stringify(nextTodos));
    }

    function normalizeEmail(value) {
        return value.trim().toLowerCase();
    }

    function isValidEmail(value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    function validateStrongPassword(password) {
        if (password.length < 8) {
            return "Password must be at least 8 characters.";
        }
        if (!/[a-z]/.test(password)) {
            return "Password must include a lowercase letter.";
        }
        if (!/[A-Z]/.test(password)) {
            return "Password must include an uppercase letter.";
        }
        if (!/[0-9]/.test(password)) {
            return "Password must include a number.";
        }
        if (!/[^A-Za-z0-9]/.test(password)) {
            return "Password must include a special character.";
        }
        return "";
    }

    function showAuthMessage(message, isError = true) {
        if (!authMessage) {
            return;
        }
        authMessage.textContent = message;
        authMessage.style.color = isError ? "#9d3c26" : "#2f6d42";
    }

    function setAuthTab(tab) {
        authTabs.forEach((button) => {
            const active = button.dataset.tab === tab;
            button.classList.toggle("active", active);
        });

        if (loginForm && signupForm) {
            loginForm.classList.toggle("is-hidden", tab !== "login");
            signupForm.classList.toggle("is-hidden", tab !== "signup");
        }

        if (authMessage) {
            authMessage.textContent = "";
        }
    }

    function openAuthModal(tab = "login") {
        if (!authModal) {
            return;
        }
        setAuthTab(tab);
        authModal.classList.remove("is-hidden");
        document.body.classList.add("modal-open");

        const targetInput = tab === "signup"
            ? document.getElementById("signup-name")
            : document.getElementById("login-email");
        targetInput?.focus();
    }

    function closeAuthModal() {
        if (!authModal) {
            return;
        }
        authModal.classList.add("is-hidden");
        document.body.classList.remove("modal-open");
        showAuthMessage("", false);
    }

    function updateAuthUI() {
        const isLoggedIn = Boolean(currentSession && users[currentSession]);

        if (loginTrigger) {
            loginTrigger.classList.toggle("is-hidden", isLoggedIn);
        }

        if (startFreeTrigger) {
            startFreeTrigger.textContent = isLoggedIn ? "Open app" : "Start for free";
        }

        if (heroStartTrigger) {
            heroStartTrigger.textContent = isLoggedIn ? "Open app" : "Start for free";
        }

        if (ctaStartTrigger) {
            ctaStartTrigger.textContent = isLoggedIn ? "Open app" : "Start for free";
        }

        if (logoutTrigger) {
            logoutTrigger.classList.toggle("is-hidden", !isLoggedIn);
        }

        if (userBadge) {
            userBadge.classList.toggle("is-hidden", !isLoggedIn);
            userBadge.textContent = isLoggedIn ? `Hi, ${users[currentSession].name}` : "";
        }
    }

    function getViewLabel(view) {
        const map = {
            inbox: "Inbox",
            today: "Today",
            upcoming: "Upcoming",
            projects: "Projects"
        };
        return map[view] || "Today";
    }

    function getVisibleTodos() {
        return todos.filter((item) => item.project === currentView);
    }

    function updateTodoText(todoId, nextText) {
        todos = todos.map((todo) => todo.id === todoId ? { ...todo, text: nextText } : todo);
        saveTodos(todos);
        renderTodos();
    }

    function beginTodoEdit(item, textNode) {
        const existingInput = item.querySelector(".todo-edit-input");
        if (existingInput) {
            return;
        }

        const initialValue = textNode.textContent || "";
        const editInput = document.createElement("input");
        editInput.type = "text";
        editInput.className = "todo-edit-input";
        editInput.value = initialValue;
        editInput.setAttribute("aria-label", "Edit task text");

        textNode.classList.add("is-editing");
        textNode.after(editInput);
        editInput.focus();
        editInput.select();

        const finishEdit = (save) => {
            editInput.removeEventListener("blur", handleBlur);
            editInput.removeEventListener("keydown", handleKeyDown);

            if (save) {
                const nextValue = editInput.value.trim();
                if (nextValue && nextValue !== initialValue) {
                    updateTodoText(item.dataset.id || "", nextValue);
                    return;
                }
            }

            editInput.remove();
            textNode.classList.remove("is-editing");
            textNode.focus();
        };

        const handleBlur = () => {
            finishEdit(true);
        };

        const handleKeyDown = (event) => {
            if (event.key === "Enter") {
                event.preventDefault();
                finishEdit(true);
            }
            if (event.key === "Escape") {
                event.preventDefault();
                finishEdit(false);
            }
        };

        editInput.addEventListener("blur", handleBlur);
        editInput.addEventListener("keydown", handleKeyDown);
    }

    function renderTodos() {
        if (!todoList || !todoTitle || !todoCount || !todoEmpty) {
            return;
        }

        const visibleTodos = getVisibleTodos();
        const remaining = visibleTodos.filter((item) => !item.completed).length;

        todoTitle.textContent = getViewLabel(currentView);
        todoCount.textContent = `${remaining} active / ${visibleTodos.length} total`;

        todoList.innerHTML = "";

        visibleTodos.forEach((item) => {
            const row = document.createElement("li");
            row.className = `todo-item${item.completed ? " completed" : ""}`;
            row.dataset.id = item.id;

            const left = document.createElement("div");
            left.className = "todo-main";

            const toggle = document.createElement("input");
            toggle.type = "checkbox";
            toggle.className = "todo-toggle";
            toggle.checked = item.completed;
            toggle.setAttribute("aria-label", "Mark task complete");
            toggle.addEventListener("change", () => {
                todos = todos.map((todo) => todo.id === item.id ? { ...todo, completed: toggle.checked } : todo);
                saveTodos(todos);
                renderTodos();
            });

            const text = document.createElement("span");
            text.className = "todo-text";
            text.textContent = item.text;
            text.tabIndex = 0;
            text.setAttribute("role", "button");
            text.setAttribute("aria-label", "Edit task");
            text.addEventListener("dblclick", () => {
                beginTodoEdit(row, text);
            });
            text.addEventListener("keydown", (event) => {
                if (event.key === "Enter") {
                    event.preventDefault();
                    beginTodoEdit(row, text);
                }
            });

            left.append(toggle, text);

            const right = document.createElement("div");
            right.className = "todo-main";

            const projectBadge = document.createElement("span");
            projectBadge.className = "todo-project";
            projectBadge.textContent = getViewLabel(item.project);

            const remove = document.createElement("button");
            remove.className = "todo-delete";
            remove.type = "button";
            remove.setAttribute("aria-label", "Delete task");
            remove.textContent = "x";
            remove.addEventListener("click", () => {
                todos = todos.filter((todo) => todo.id !== item.id);
                saveTodos(todos);
                renderTodos();
            });

            right.append(projectBadge, remove);
            row.append(left, right);
            todoList.appendChild(row);
        });

        todoEmpty.classList.toggle("is-hidden", visibleTodos.length > 0);
    }

    function setCurrentView(view) {
        currentView = view;

        if (todoProject) {
            todoProject.value = view;
        }

        todoViewButtons.forEach((button) => {
            button.classList.toggle("active", button.dataset.view === view);
        });

        renderTodos();
    }

    function closeMobileNav() {
        if (menuToggle && nav) {
            menuToggle.setAttribute("aria-expanded", "false");
            nav.classList.remove("open");
        }
    }

    if (menuToggle && nav) {
        menuToggle.addEventListener("click", () => {
            const expanded = menuToggle.getAttribute("aria-expanded") === "true";
            menuToggle.setAttribute("aria-expanded", String(!expanded));
            nav.classList.toggle("open", !expanded);
        });

        nav.querySelectorAll("a, button").forEach((link) => {
            link.addEventListener("click", () => {
                closeMobileNav();
            });
        });
    }

    if (closeAnnouncement && announcement) {
        closeAnnouncement.addEventListener("click", () => {
            announcement.style.display = "none";
            document.documentElement.style.scrollPaddingTop = "68px";
        });
    }

    if (chips.length > 0 && templateCards.length > 0) {
        chips.forEach((chip) => {
            chip.addEventListener("click", () => {
                const selected = chip.dataset.filter || "all";

                chips.forEach((btn) => {
                    btn.classList.toggle("active", btn === chip);
                });

                templateCards.forEach((card) => {
                    const category = card.dataset.category;
                    const isMatch = selected === "all" || category === selected;
                    card.style.display = isMatch ? "block" : "none";
                });
            });
        });
    }

    if (todoForm && todoInput && todoProject) {
        todoForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const text = todoInput.value.trim();
            const project = todoProject.value;

            if (!text) {
                return;
            }

            const nextTodo = {
                id: uid(),
                text,
                project,
                completed: false
            };

            todos.push(nextTodo);
            saveTodos(todos);
            todoInput.value = "";
            todoInput.focus();
            setCurrentView(project);
        });
    }

    if (clearCompletedBtn) {
        clearCompletedBtn.addEventListener("click", () => {
            todos = todos.filter((todo) => !todo.completed);
            saveTodos(todos);
            renderTodos();
        });
    }

    if (todoViewButtons.length > 0) {
        todoViewButtons.forEach((button) => {
            button.addEventListener("click", () => {
                const view = button.dataset.view;
                if (view) {
                    setCurrentView(view);
                }
            });
        });
    }

    authTabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            setAuthTab(tab.dataset.tab || "login");
        });
    });

    passwordToggleButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const targetId = button.dataset.target;
            if (!targetId) {
                return;
            }

            const input = document.getElementById(targetId);
            if (!input) {
                return;
            }

            const shouldShow = input.type === "password";
            input.type = shouldShow ? "text" : "password";
            button.textContent = shouldShow ? "Hide" : "Show";
            button.setAttribute("aria-label", shouldShow ? "Hide password" : "Show password");
            input.focus();
        });
    });

    loginTrigger?.addEventListener("click", () => {
        const isLoggedIn = Boolean(currentSession && users[currentSession]);
        if (isLoggedIn) {
            todoInput?.focus();
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }
        openAuthModal("login");
    });

    [startFreeTrigger, heroStartTrigger, ctaStartTrigger].forEach((trigger) => {
        trigger?.addEventListener("click", () => {
            const isLoggedIn = Boolean(currentSession && users[currentSession]);
            if (isLoggedIn) {
                todoInput?.focus();
                window.scrollTo({ top: 0, behavior: "smooth" });
                return;
            }
            openAuthModal("signup");
        });
    });

    authClose?.addEventListener("click", closeAuthModal);

    authModal?.addEventListener("click", (event) => {
        if (event.target === authModal) {
            closeAuthModal();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && authModal && !authModal.classList.contains("is-hidden")) {
            closeAuthModal();
        }
    });

    loginForm?.addEventListener("submit", (event) => {
        event.preventDefault();
        const emailField = document.getElementById("login-email");
        const passwordField = document.getElementById("login-password");

        const email = normalizeEmail(emailField?.value || "");
        const password = (passwordField?.value || "").trim();

        if (!isValidEmail(email)) {
            showAuthMessage("Enter a valid email address.");
            return;
        }

        if (!password) {
            showAuthMessage("Enter your password.");
            return;
        }

        const existingUser = users[email];
        if (!existingUser || existingUser.password !== password) {
            showAuthMessage("Incorrect email or password.");
            return;
        }

        saveSession(email);
        updateAuthUI();
        closeAuthModal();
    });

    signupForm?.addEventListener("submit", (event) => {
        event.preventDefault();
        const nameField = document.getElementById("signup-name");
        const emailField = document.getElementById("signup-email");
        const passwordField = document.getElementById("signup-password");
        const confirmPasswordField = document.getElementById("signup-confirm-password");

        const name = (nameField?.value || "").trim();
        const email = normalizeEmail(emailField?.value || "");
        const password = (passwordField?.value || "").trim();
        const confirmPassword = (confirmPasswordField?.value || "").trim();

        if (name.length < 2) {
            showAuthMessage("Name must be at least 2 characters.");
            return;
        }

        if (!isValidEmail(email)) {
            showAuthMessage("Enter a valid email address.");
            return;
        }

        const passwordError = validateStrongPassword(password);
        if (passwordError) {
            showAuthMessage(passwordError);
            return;
        }

        if (password !== confirmPassword) {
            showAuthMessage("Passwords do not match.");
            return;
        }

        if (users[email]) {
            showAuthMessage("Account already exists. Log in instead.");
            setAuthTab("login");
            return;
        }

        users[email] = { name, password };
        saveUsers(users);
        saveSession(email);
        updateAuthUI();
        closeAuthModal();
    });

    logoutTrigger?.addEventListener("click", () => {
        saveSession(null);
        updateAuthUI();
        showAuthMessage("You are logged out.", false);
    });

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -4% 0px"
            }
        );

        revealTargets.forEach((target) => {
            observer.observe(target);
        });
    } else {
        revealTargets.forEach((target) => {
            target.classList.add("is-visible");
        });
    }

    setCurrentView("today");
    updateAuthUI();
});
