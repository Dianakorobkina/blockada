document.addEventListener('DOMContentLoaded', function () {
    AOS.init({ duration: 700, once: true, offset: 60 });

    var menuToggle = document.querySelector('.menu-toggle');
    var mainNav = document.querySelector('.main-nav');
    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', function () {
            mainNav.classList.toggle('open');
        });
    }

    var toggleBtn = document.getElementById('toggleRows');
    if (toggleBtn) {
        var extraRows = document.querySelectorAll('#chronicleTable tbody tr:nth-child(n+5)');
        extraRows.forEach(function (row) { row.classList.add('hidden-row'); });
        var expanded = false;

        toggleBtn.addEventListener('click', function () {
            expanded = !expanded;
            extraRows.forEach(function (row) {
                row.classList.toggle('hidden-row', !expanded);
            });
            toggleBtn.textContent = expanded ? 'Скрыть события' : 'Показать все события';
        });
    }

    var metronome = document.getElementById('metronome');
    if (metronome) {
        metronome.volume = 0.6;
    }

    var museumVideo = document.getElementById('museumVideo');
    if (museumVideo) {
        museumVideo.volume = 0.8;
    }

    var STORAGE_KEY = 'blokada_requests';

    function getRequests() {
        var raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    }

    function saveRequests(list) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    }

    function renderRequests() {
        var container = document.getElementById('savedRequests');
        if (!container) return;

        var list = getRequests();
        if (list.length === 0) {
            container.innerHTML = '<p class="empty-state">Пока нет сохранённых заявок.</p>';
            return;
        }

        container.innerHTML = '';
        list.forEach(function (item, index) {
            var div = document.createElement('div');
            div.className = 'saved-item';
            div.innerHTML =
                '<strong>' + escapeHtml(item.name) + '</strong> — ' +
                escapeHtml(item.date) + '<br>' +
                escapeHtml(item.email) +
                (item.guests > 1 ? ' · ' + item.guests + ' чел.' : '') +
                (item.message ? '<br><em>' + escapeHtml(item.message) + '</em>' : '');
            container.appendChild(div);
        });
    }

    function escapeHtml(str) {
        var div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    var form = document.getElementById('excursionForm');
    if (form) {
        var nameInput = document.getElementById('name');
        var emailInput = document.getElementById('email');
        var dateInput = document.getElementById('date');
        var guestsInput = document.getElementById('guests');
        var messageInput = document.getElementById('message');
        var statusEl = document.getElementById('formStatus');

        function validateField(input, errorEl, condition, message) {
            if (condition) {
                input.classList.remove('invalid');
                errorEl.textContent = '';
                return true;
            } else {
                input.classList.add('invalid');
                errorEl.textContent = message;
                return false;
            }
        }

        nameInput.addEventListener('input', function () {
            validateField(nameInput, document.getElementById('nameError'),
                nameInput.value.trim().length >= 2, 'Введите имя (минимум 2 символа)');
        });

        emailInput.addEventListener('input', function () {
            var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            validateField(emailInput, document.getElementById('emailError'),
                re.test(emailInput.value.trim()), 'Введите корректный email');
        });

        dateInput.addEventListener('change', function () {
            validateField(dateInput, document.getElementById('dateError'),
                dateInput.value !== '', 'Выберите дату');
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();

            var validName = validateField(nameInput, document.getElementById('nameError'),
                nameInput.value.trim().length >= 2, 'Введите имя (минимум 2 символа)');

            var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            var validEmail = validateField(emailInput, document.getElementById('emailError'),
                re.test(emailInput.value.trim()), 'Введите корректный email');

            var validDate = validateField(dateInput, document.getElementById('dateError'),
                dateInput.value !== '', 'Выберите дату');

            if (!validName || !validEmail || !validDate) {
                statusEl.textContent = 'Проверьте выделенные поля.';
                return;
            }

            var requests = getRequests();
            requests.push({
                name: nameInput.value.trim(),
                email: emailInput.value.trim(),
                date: dateInput.value,
                guests: parseInt(guestsInput.value) || 1,
                message: messageInput.value.trim()
            });
            saveRequests(requests);

            statusEl.textContent = 'Заявка сохранена.';
            form.reset();
            document.querySelectorAll('.invalid').forEach(function (el) { el.classList.remove('invalid'); });
            document.querySelectorAll('.error-msg').forEach(function (el) { el.textContent = ''; });
            renderRequests();
        });

        var clearBtn = document.getElementById('clearRequests');
        if (clearBtn) {
            clearBtn.addEventListener('click', function () {
                localStorage.removeItem(STORAGE_KEY);
                renderRequests();
            });
        }

        renderRequests();
    }
});