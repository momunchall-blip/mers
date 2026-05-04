/**
 * Mercedes-Benz Showroom 2026
 * Forms & Notifications Module
 */

class MBForms {
    constructor() {
        this.notification = document.getElementById('notification');
        this.bookingModal = document.getElementById('bookingModal');
    }

    populateSelects() {
        const selects = [
            document.getElementById('modelSelect'),
            document.getElementById('testModel')
        ];

        selects.forEach(select => {
            if (!select) return;
            const current = select.value;
            select.innerHTML = '<option value="">Выберите модель</option>';

            if (typeof MB_MODELS !== 'undefined') {
                MB_MODELS.forEach(m => {
                    const opt = document.createElement('option');
                    opt.value = m.id;
                    opt.textContent = `${m.name} — ${m.price}`;
                    select.appendChild(opt);
                });
            }
            select.value = current;
        });
    }

    handlePurchase(e) {
        e.preventDefault();
        this.showNotification(
            'Заявка отправлена!',
            'Наш менеджер свяжется с вами в течение 15 минут для уточнения деталей.'
        );
        e.target.reset();
    }

    handleBooking(e) {
        e.preventDefault();
        this.showNotification(
            'Тест-драйв забронирован!',
            'Консультант подтвердит запись и привезёт автомобиль в указанное время.'
        );
        this.closeBookingModal();
    }

    quickPurchase(modelId) {
        if (typeof MB_MODELS === 'undefined') return;
        const model = MB_MODELS.find(m => m.id === modelId);
        if (!model) return;

        const select = document.getElementById('modelSelect');
        if (select) select.value = modelId;

        this.scrollToSection('purchase');
        this.showNotification('Модель выбрана', `${model.name} добавлена в форму заявки`);
    }

    openBookingModal(type) {
        if (!this.bookingModal) return;

        const title = document.getElementById('modalTitle');
        const desc = document.getElementById('modalDesc');

        if (type === 'home') {
            title.textContent = 'Test Drive at Home';
            desc.textContent = 'Консультант привезёт автомобиль к вам. Укажите удобное время и адрес.';
        } else if (type === 'manufaktur') {
            title.textContent = 'MANUFAKTUR Консультация';
            desc.textContent = 'Персональный подбор эксклюзивных опций и цветов.';
        }

        this.bookingModal.classList.remove('hidden');
        this.bookingModal.classList.add('flex');
    }

    closeBookingModal() {
        if (!this.bookingModal) return;
        this.bookingModal.classList.add('hidden');
        this.bookingModal.classList.remove('flex');
    }

    showNotification(title, text) {
        const notif = this.notification;
        if (!notif) return;

        document.getElementById('notifTitle').textContent = title;
        document.getElementById('notifText').textContent = text;

        notif.classList.add('show');
        setTimeout(() => notif.classList.remove('show'), 5000);
    }

    scrollToSection(id) {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MBForms };
}
