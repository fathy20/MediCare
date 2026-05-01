/**
 * ============================================
 * عيادتي Pro - Clinic Management System v2.0
 * JavaScript مع منطق Linked List + localStorage
 * ============================================
 */

// ============================================
// 1. كلاس Node (العقدة)
// ============================================
class Node {
    constructor(data) {
        this.data = data;
        this.next = null;
    }
}

// ============================================
// 2. كلاس ClinicLinkedList (القائمة المترابطة)
// ============================================
class ClinicLinkedList {
    constructor(storageKey) {
        this.head = null;
        this.size = 0;
        this.storageKey = storageKey;
        this.loadFromStorage();
    }

    append(data) {
        const newNode = new Node(data);
        if (!this.head) {
            this.head = newNode;
        } else {
            let current = this.head;
            while (current.next) {
                current = current.next;
            }
            current.next = newNode;
        }
        this.size++;
        this.saveToStorage();
        return true;
    }

    findById(id) {
        let current = this.head;
        while (current) {
            if (current.data.id === id) return current.data;
            current = current.next;
        }
        return null;
    }

    findPrevious(id) {
        if (!this.head || this.head.data.id === id) return null;
        let current = this.head;
        while (current.next) {
            if (current.next.data.id === id) return current;
            current = current.next;
        }
        return null;
    }

    delete(id) {
        if (!this.head) return false;
        if (this.head.data.id === id) {
            this.head = this.head.next;
            this.size--;
            this.saveToStorage();
            return true;
        }
        const prevNode = this.findPrevious(id);
        if (prevNode) {
            prevNode.next = prevNode.next.next;
            this.size--;
            this.saveToStorage();
            return true;
        }
        return false;
    }

    toArray() {
        const result = [];
        let current = this.head;
        while (current) {
            result.push(current.data);
            current = current.next;
        }
        return result;
    }

    search(query) {
        if (!query) return this.toArray();
        const lowerQuery = query.toLowerCase();
        const results = [];
        let current = this.head;
        while (current) {
            const dataStr = JSON.stringify(current.data).toLowerCase();
            if (dataStr.includes(lowerQuery)) results.push(current.data);
            current = current.next;
        }
        return results;
    }

    saveToStorage() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.toArray()));
    }

    loadFromStorage() {
        try {
            const data = JSON.parse(localStorage.getItem(this.storageKey)) || [];
            data.forEach(item => this.append(item));
        } catch (e) {
            console.error('Error loading:', e);
        }
    }

    clear() {
        this.head = null;
        this.size = 0;
        localStorage.removeItem(this.storageKey);
    }
}

// ============================================
// 3. تهيئة القوائم
// ============================================
const doctorsList = new ClinicLinkedList('clinic_doctors_v2');
const patientsList = new ClinicLinkedList('clinic_patients_v2');

// ============================================
// 4. نظام التنقل (SPA)
// ============================================
function navigateTo(sectionId) {
    document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item[data-section]').forEach(i => i.classList.remove('active'));

    const target = document.getElementById(sectionId);
    if (target) target.classList.add('active');

    const navItem = document.querySelector(`.nav-item[data-section="${sectionId}"]`);
    if (navItem) navItem.classList.add('active');

    document.getElementById('sidebar').classList.remove('open');

    if (sectionId === 'doctors') renderDoctors();
    if (sectionId === 'patients') {
        renderPatients();
        updateDoctorSelect();
    }
    if (sectionId === 'dashboard') updateDashboard();
}

// ============================================
// 5. خلفية متحركة (Canvas Particles)
// ============================================
function initBackground() {
    const canvas = document.getElementById('bgCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.3;
            this.speedY = (Math.random() - 0.5) * 0.3;
            this.opacity = Math.random() * 0.5 + 0.1;
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
            if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(0, 184, 184, ${this.opacity})`;
            ctx.fill();
        }
    }

    for (let i = 0; i < 50; i++) {
        particles.push(new Particle());
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });

        // ربط الجزيئات القريبة
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < 150) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(0, 184, 184, ${0.1 * (1 - distance / 150)})`;
                    ctx.lineWidth = 0.5;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animate);
    }
    animate();
}

// ============================================
// 6. شاشة التحميل
// ============================================
function hideLoader() {
    setTimeout(() => {
        document.getElementById('loader').classList.add('hidden');
    }, 2000);
}

// ============================================
// 7. Toast Notifications
// ============================================
function showToast(message, type = 'success') {
    const container = document.getElementById('toastStack');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        success: 'fa-check-circle',
        error: 'fa-times-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };

    toast.innerHTML = `<i class="fas ${icons[type]}"></i><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}

// ============================================
// 8. Modal تأكيد الحذف
// ============================================
let deleteCallback = null;
const deleteModal = document.getElementById('deleteModal');

function showDeleteConfirmation(callback) {
    deleteCallback = callback;
    deleteModal.classList.add('active');
}

function hideDeleteModal() {
    deleteModal.classList.remove('active');
    deleteCallback = null;
}

document.getElementById('confirmDelete').addEventListener('click', () => {
    if (deleteCallback) {
        deleteCallback();
        hideDeleteModal();
    }
});

document.getElementById('cancelDelete').addEventListener('click', hideDeleteModal);
deleteModal.addEventListener('click', (e) => {
    if (e.target === deleteModal) hideDeleteModal();
});

// ============================================
// 9. إدارة الأطباء
// ============================================
function renderDoctors(searchQuery = '') {
    const container = document.getElementById('doctorsList');
    const doctors = doctorsList.search(searchQuery);

    document.getElementById('docBadge').textContent = doctorsList.size;

    if (doctors.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-user-md"></i>
                <h3>لا يوجد أطباء مسجلين</h3>
                <p>استخدم النموذج لإضافة طبيب جديد</p>
            </div>`;
        return;
    }

    container.innerHTML = doctors.map(doc => `
        <div class="data-card" data-id="${doc.id}">
            <div class="card-header">
                <span class="card-id">${doc.id}</span>
                <div class="card-actions">
                    <button onclick="deleteDoctor('${doc.id}')" title="حذف">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            </div>
            <div class="card-title">${doc.name}</div>
            <div class="card-details">
                <div class="card-detail">
                    <i class="fas fa-stethoscope"></i>
                    <span>${doc.specialization}</span>
                </div>
                <div class="card-detail">
                    <i class="fas fa-phone"></i>
                    <span>${doc.phone || 'غير متوفر'}</span>
                </div>
                <div class="card-detail">
                    <i class="fas fa-calendar-week"></i>
                    <span>${doc.workingDays?.join('، ') || 'غير محدد'}</span>
                </div>
            </div>
            <div class="card-footer">
                <span class="tag specialty">${doc.specialization}</span>
            </div>
        </div>
    `).join('');
}

document.getElementById('doctorForm').addEventListener('submit', (e) => {
    e.preventDefault();

    const id = document.getElementById('doctorId').value.trim();
    const name = document.getElementById('doctorName').value.trim();
    const specialization = document.getElementById('doctorSpecialization').value;
    const phone = document.getElementById('doctorPhone').value.trim();
    const workingDays = Array.from(document.querySelectorAll('.workDay:checked')).map(cb => cb.value);

    if (doctorsList.findById(id)) {
        showToast('رقم الطبيب موجود مسبقاً!', 'error');
        return;
    }

    doctorsList.append({ id, name, specialization, phone, workingDays, createdAt: new Date().toISOString() });
    showToast('تم إضافة الطبيب بنجاح!', 'success');
    addActivity(`تم إضافة الطبيب: ${name}`);

    e.target.reset();
    renderDoctors();
    updateDashboard();
});

function deleteDoctor(id) {
    showDeleteConfirmation(() => {
        if (doctorsList.delete(id)) {
            showToast('تم حذف الطبيب بنجاح!', 'success');
            renderDoctors();
            updateDashboard();
            updateDoctorSelect();
        }
    });
}

document.getElementById('searchDoctors').addEventListener('input', (e) => {
    renderDoctors(e.target.value);
});

// ============================================
// 10. إدارة المرضى
// ============================================
function updateDoctorSelect() {
    const select = document.getElementById('patientDoctor');
    const doctors = doctorsList.toArray();
    select.innerHTML = '<option value="">اختر الطبيب</option>' +
        doctors.map(doc => `<option value="${doc.id}">${doc.name} - ${doc.specialization}</option>`).join('');
}

function renderPatients(searchQuery = '') {
    const container = document.getElementById('patientsList');
    const patients = patientsList.search(searchQuery);

    document.getElementById('patBadge').textContent = patientsList.size;

    if (patients.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-procedures"></i>
                <h3>لا يوجد مرضى مسجلين</h3>
                <p>استخدم النموذج لتسجيل مريض جديد</p>
            </div>`;
        return;
    }

    container.innerHTML = patients.map(pat => {
        const doctor = doctorsList.findById(pat.doctorId);
        const doctorName = doctor ? doctor.name : 'غير محدد';

        return `
        <div class="data-card" data-id="${pat.id}">
            <div class="card-header">
                <span class="card-id">${pat.id}</span>
                <div class="card-actions">
                    <button onclick="deletePatient('${pat.id}')" title="حذف">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            </div>
            <div class="card-title">${pat.name}</div>
            <div class="card-details">
                <div class="card-detail">
                    <i class="fas fa-birthday-cake"></i>
                    <span>${pat.age} سنة - ${pat.gender}</span>
                </div>
                <div class="card-detail">
                    <i class="fas fa-phone"></i>
                    <span>${pat.phone || 'غير متوفر'}</span>
                </div>
                <div class="card-detail">
                    <i class="fas fa-user-md"></i>
                    <span>د. ${doctorName}</span>
                </div>
                <div class="card-detail">
                    <i class="fas fa-notes-medical"></i>
                    <span>${pat.diagnosis || 'لا يوجد تشخيص'}</span>
                </div>
            </div>
            <div class="card-footer">
                <span class="tag">${pat.gender}</span>
                ${pat.diagnosis ? '<span class="tag specialty">تم التشخيص</span>' : ''}
            </div>
        </div>`;
    }).join('');
}

document.getElementById('patientForm').addEventListener('submit', (e) => {
    e.preventDefault();

    const id = document.getElementById('patientId').value.trim();
    const name = document.getElementById('patientName').value.trim();
    const age = document.getElementById('patientAge').value;
    const gender = document.getElementById('patientGender').value;
    const phone = document.getElementById('patientPhone').value.trim();
    const doctorId = document.getElementById('patientDoctor').value;
    const diagnosis = document.getElementById('patientDiagnosis').value.trim();

    if (patientsList.findById(id)) {
        showToast('رقم المريض موجود مسبقاً!', 'error');
        return;
    }

    patientsList.append({
        id, name, age: parseInt(age), gender, phone, doctorId, diagnosis,
        createdAt: new Date().toISOString()
    });
    showToast('تم تسجيل المريض بنجاح!', 'success');
    addActivity(`تم تسجيل المريض: ${name}`);

    e.target.reset();
    renderPatients();
    updateDashboard();
});

function deletePatient(id) {
    showDeleteConfirmation(() => {
        if (patientsList.delete(id)) {
            showToast('تم حذف المريض بنجاح!', 'success');
            renderPatients();
            updateDashboard();
        }
    });
}

document.getElementById('searchPatients').addEventListener('input', (e) => {
    renderPatients(e.target.value);
});

// ============================================
// 11. لوحة التحكم
// ============================================
function updateDashboard() {
    const doctors = doctorsList.toArray();
    const patients = patientsList.toArray();

    animateNumber('totalDoctors', doctors.length);
    animateNumber('totalPatients', patients.length);

    const specialties = new Set(doctors.map(d => d.specialization));
    animateNumber('totalSpecialties', specialties.size);
    animateNumber('totalAppointments', Math.floor(patients.length * 1.5));

    document.getElementById('docBadge').textContent = doctors.length;
    document.getElementById('patBadge').textContent = patients.length;
}

function animateNumber(elementId, target) {
    const element = document.getElementById(elementId);
    const start = parseInt(element.textContent) || 0;
    const duration = 1000;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(start + (target - start) * easeProgress);
        element.textContent = current;
        if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

// ============================================
// 12. النشاطات
// ============================================
function addActivity(text) {
    const list = document.getElementById('activityList');
    const item = document.createElement('div');
    item.className = 'activity-item';
    item.innerHTML = `
        <div class="activity-icon"><i class="fas fa-check-circle"></i></div>
        <div class="activity-content">
            <p>${text}</p>
            <span>الآن</span>
        </div>
    `;
    list.insertBefore(item, list.firstChild);
    if (list.children.length > 5) list.lastChild.remove();
}

// ============================================
// 13. Sidebar Toggle
// ============================================
const sidebar = document.getElementById('sidebar');
document.getElementById('menuToggle').addEventListener('click', () => {
    sidebar.classList.toggle('open');
});

document.querySelectorAll('.nav-item[data-section]').forEach(item => {
    item.addEventListener('click', () => {
        navigateTo(item.getAttribute('data-section'));
    });
});

document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768 && !sidebar.contains(e.target) && !document.getElementById('menuToggle').contains(e.target)) {
        sidebar.classList.remove('open');
    }
});

// ============================================
// 14. التاريخ
// ============================================
function updateDate() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('currentDate').textContent = new Date().toLocaleDateString('ar-SA', options);
}

// ============================================
// 15. تصدير / استيراد / مسح
// ============================================
function exportData() {
    const data = {
        doctors: doctorsList.toArray(),
        patients: patientsList.toArray(),
        exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `clinic_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تصدير البيانات بنجاح!', 'success');
    addActivity('تم تصدير نسخة احتياطية');
}

function clearAllData() {
    showDeleteConfirmation(() => {
        doctorsList.clear();
        patientsList.clear();
        updateDashboard();
        renderDoctors();
        renderPatients();
        showToast('تم مسح جميع البيانات!', 'warning');
        addActivity('تم مسح جميع البيانات');
    });
}

// ============================================
// 16. البحث العام
// ============================================
document.getElementById('globalSearch').addEventListener('input', (e) => {
    const query = e.target.value;
    if (!query) return;

    const activeSection = document.querySelector('.page-section.active');
    if (activeSection.id === 'doctors') {
        renderDoctors(query);
    } else if (activeSection.id === 'patients') {
        renderPatients(query);
    }
});

// ============================================
// 17. تهيئة التطبيق
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initBackground();
    updateDate();
    updateDashboard();
    hideLoader();

    setTimeout(() => {
        showToast('مرحباً بك في نظام MediCare!', 'info');
    }, 2500);
});

// ============================================
// 18. وحدات: مواعيد / مختبر / صيدلية
// ============================================
const appointmentsList   = new ClinicLinkedList('clinic_appointments_v1');
const labList_store      = new ClinicLinkedList('clinic_lab_v1');
const pharmacyList_store = new ClinicLinkedList('clinic_pharmacy_v1');

function fillPatientSelects() {
    const patients = patientsList.toArray();
    const opts = '<option value="">اختر المريض</option>' +
        patients.map(p => `<option value="${p.id}">${p.name} (${p.id})</option>`).join('');
    ['apptPatient','labPatient','pharmPatient'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = opts;
    });
}
function fillDoctorSelect_appt() {
    const el = document.getElementById('apptDoctor');
    if (!el) return;
    el.innerHTML = '<option value="">اختر الطبيب</option>' +
        doctorsList.toArray().map(d => `<option value="${d.id}">${d.name} - ${d.specialization}</option>`).join('');
}
function statusBadge(s) {
    const m = {'مجدول':'badge-info','مكتمل':'badge-success','ملغي':'badge-danger','قيد الانتظار':'badge-warning','جاري التحليل':'badge-info','عادي':'badge-success','عاجل':'badge-warning','حرج':'badge-danger'};
    return `<span class="status-badge ${m[s]||'badge-info'}">${s}</span>`;
}

// -- APPOINTMENTS --
function renderAppointments(q='') {
    const c = document.getElementById('appointmentsList');
    const items = appointmentsList.search(q);
    document.getElementById('apptBadge').textContent = appointmentsList.size;
    if (!items.length) { c.innerHTML=`<div class="empty-state"><i class="fas fa-calendar-times"></i><h3>لا توجد مواعيد</h3><p>ابدأ بحجز موعد جديد</p></div>`; return; }
    c.innerHTML = items.map(a => {
        const pat=patientsList.findById(a.patientId); const doc=doctorsList.findById(a.doctorId);
        return `<div class="data-card"><div class="card-header"><span class="card-id">${a.id}</span><div class="card-actions">${statusBadge(a.status)}<button onclick="deleteAppointment('${a.id}')"><i class="fas fa-trash-alt"></i></button></div></div><div class="card-title">${pat?pat.name:a.patientId}</div><div class="card-details"><div class="card-detail"><i class="fas fa-user-md"></i><span>${doc?doc.name:a.doctorId}</span></div><div class="card-detail"><i class="fas fa-calendar"></i><span>${a.date} — ${a.time}</span></div>${a.notes?`<div class="card-detail"><i class="fas fa-comment"></i><span>${a.notes}</span></div>`:''}</div></div>`;
    }).join('');
}
document.getElementById('appointmentForm').addEventListener('submit', e => {
    e.preventDefault();
    const id=document.getElementById('apptId').value.trim(), patientId=document.getElementById('apptPatient').value, doctorId=document.getElementById('apptDoctor').value, status=document.getElementById('apptStatus').value, date=document.getElementById('apptDate').value, time=document.getElementById('apptTime').value, notes=document.getElementById('apptNotes').value.trim();
    if (appointmentsList.findById(id)) { showToast('رقم الموعد موجود مسبقاً!','error'); return; }
    appointmentsList.append({id,patientId,doctorId,status,date,time,notes,createdAt:new Date().toISOString()});
    showToast('تم حجز الموعد بنجاح!','success'); addActivity(`موعد جديد: ${id}`); e.target.reset(); renderAppointments(); updateDashboard();
});
function deleteAppointment(id) { showDeleteConfirmation(()=>{ if(appointmentsList.delete(id)){showToast('تم حذف الموعد!','success');renderAppointments();updateDashboard();} }); }
document.getElementById('searchAppointments').addEventListener('input', e => renderAppointments(e.target.value));

// -- LAB --
function renderLab(q='') {
    const c=document.getElementById('labList'); const items=labList_store.search(q);
    document.getElementById('labBadge').textContent=labList_store.size;
    if(!items.length){c.innerHTML=`<div class="empty-state"><i class="fas fa-flask"></i><h3>لا توجد طلبات تحاليل</h3><p>أضف طلباً جديداً</p></div>`;return;}
    c.innerHTML=items.map(l=>{const pat=patientsList.findById(l.patientId);return `<div class="data-card"><div class="card-header"><span class="card-id">${l.id}</span><div class="card-actions">${statusBadge(l.priority)}${statusBadge(l.status)}<button onclick="deleteLab('${l.id}')"><i class="fas fa-trash-alt"></i></button></div></div><div class="card-title">${l.testType}</div><div class="card-details"><div class="card-detail"><i class="fas fa-user"></i><span>${pat?pat.name:l.patientId}</span></div><div class="card-detail"><i class="fas fa-money-bill"></i><span>${l.cost?l.cost+' ر.س':'مجاني'}</span></div>${l.notes?`<div class="card-detail"><i class="fas fa-clipboard"></i><span>${l.notes}</span></div>`:''}</div></div>`;}).join('');
}
document.getElementById('labForm').addEventListener('submit',e=>{
    e.preventDefault();
    const id=document.getElementById('labId').value.trim(),patientId=document.getElementById('labPatient').value,testType=document.getElementById('labType').value,priority=document.getElementById('labPriority').value,cost=document.getElementById('labCost').value,status=document.getElementById('labStatus').value,notes=document.getElementById('labNotes').value.trim();
    if(labList_store.findById(id)){showToast('رقم الطلب موجود!','error');return;}
    labList_store.append({id,patientId,testType,priority,cost,status,notes,createdAt:new Date().toISOString()});
    showToast('تم إضافة طلب التحليل!','success');addActivity(`تحليل جديد: ${testType}`);e.target.reset();renderLab();updateDashboard();
});
function deleteLab(id){showDeleteConfirmation(()=>{if(labList_store.delete(id)){showToast('تم حذف الطلب!','success');renderLab();updateDashboard();}});}
document.getElementById('searchLab').addEventListener('input',e=>renderLab(e.target.value));

// -- PHARMACY --
function renderPharmacy(q=''){
    const c=document.getElementById('pharmacyList');const items=pharmacyList_store.search(q);
    document.getElementById('pharmBadge').textContent=pharmacyList_store.size;
    if(!items.length){c.innerHTML=`<div class="empty-state"><i class="fas fa-pills"></i><h3>لا توجد وصفات</h3><p>أضف وصفة طبية جديدة</p></div>`;return;}
    c.innerHTML=items.map(rx=>{const pat=patientsList.findById(rx.patientId);return `<div class="data-card"><div class="card-header"><span class="card-id">${rx.id}</span><div class="card-actions"><button onclick="deletePharmacy('${rx.id}')"><i class="fas fa-trash-alt"></i></button></div></div><div class="card-title"><i class="fas fa-capsules" style="color:var(--primary);margin-left:8px"></i>${rx.drug}</div><div class="card-details"><div class="card-detail"><i class="fas fa-user"></i><span>${pat?pat.name:rx.patientId}</span></div><div class="card-detail"><i class="fas fa-prescription-bottle"></i><span>${rx.dose||'—'}</span></div><div class="card-detail"><i class="fas fa-calendar-week"></i><span>${rx.duration||'—'}</span></div><div class="card-detail"><i class="fas fa-money-bill"></i><span>${rx.price?rx.price+' ر.س':'مجاني'}</span></div></div></div>`;}).join('');
}
document.getElementById('pharmacyForm').addEventListener('submit',e=>{
    e.preventDefault();
    const id=document.getElementById('pharmId').value.trim(),patientId=document.getElementById('pharmPatient').value,drug=document.getElementById('pharmDrug').value.trim(),dose=document.getElementById('pharmDose').value.trim(),duration=document.getElementById('pharmDuration').value.trim(),price=document.getElementById('pharmPrice').value,instructions=document.getElementById('pharmInstructions').value.trim();
    if(pharmacyList_store.findById(id)){showToast('رقم الوصفة موجود!','error');return;}
    pharmacyList_store.append({id,patientId,drug,dose,duration,price,instructions,createdAt:new Date().toISOString()});
    showToast('تم صرف الدواء بنجاح!','success');addActivity(`وصفة: ${drug}`);e.target.reset();renderPharmacy();updateDashboard();
});
function deletePharmacy(id){showDeleteConfirmation(()=>{if(pharmacyList_store.delete(id)){showToast('تم حذف الوصفة!','success');renderPharmacy();updateDashboard();}});}
document.getElementById('searchPharmacy').addEventListener('input',e=>renderPharmacy(e.target.value));

// -- Patch navigateTo to load new sections --
const _origNav=navigateTo;
navigateTo=function(sid){
    _origNav(sid);
    fillPatientSelects(); fillDoctorSelect_appt();
    if(sid==='appointments')renderAppointments();
    if(sid==='lab')renderLab();
    if(sid==='pharmacy')renderPharmacy();
};
// -- Patch updateDashboard to update new badges --
const _origDash=updateDashboard;
updateDashboard=function(){
    _origDash();
    document.getElementById('apptBadge').textContent=appointmentsList.size;
    document.getElementById('labBadge').textContent=labList_store.size;
    document.getElementById('pharmBadge').textContent=pharmacyList_store.size;
};

