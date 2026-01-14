// Data
let appData = JSON.parse(localStorage.getItem('studyMasterV5_1')) || {
    gradSettings: { startDate: new Date().toISOString().split('T')[0], numColor: "#007AFF" },
    courses: []
};

// State
let currentCourseId = null;
let currentSubjectId = null;
let selectedColorTemp = "#007AFF";

const appleColors = ["#007AFF", "#AF52DE", "#FF2D55", "#FF9500", "#5AC8FA"];
const today = new Date();
today.setHours(0,0,0,0);

// Icons
const icons = {
    settings: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>`,
    trash: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`
};

window.onload = function() {
    document.getElementById('settings-icon-btn').innerHTML = icons.settings;
    renderHome();
    updateGradCounter();
};

// Format Logic
function formatArabicTime(value, type) {
    if (type === 'year') {
        if (value === 0) return { num: 0, text: "سنة" };
        if (value === 1) return { num: 1, text: "سنة" };
        if (value === 2) return { num: 2, text: "سنتين" };
        if (value >= 3 && value <= 10) return { num: value, text: "سنوات" };
        return { num: value, text: "سنة" };
    }
    if (type === 'month') {
        if (value === 0) return { num: 0, text: "شهر" };
        if (value === 1) return { num: 1, text: "شهر" };
        if (value === 2) return { num: 2, text: "شهرين" };
        if (value >= 3 && value <= 10) return { num: value, text: "أشهر" };
        return { num: value, text: "شهر" };
    }
    if (type === 'day') {
        if (value === 0) return { num: 0, text: "يوم" };
        if (value === 1) return { num: 1, text: "يوم" };
        if (value === 2) return { num: 2, text: "يومين" };
        if (value >= 3 && value <= 10) return { num: value, text: "أيام" };
        return { num: value, text: "يوم" };
    }
}

function diffDays(d1, d2) {
    const date1 = new Date(d1);
    const date2 = new Date(d2);
    return Math.ceil((date2 - date1) / (1000 * 60 * 60 * 24));
}

function addDays(dateStr, days) {
    const date = new Date(dateStr);
    date.setDate(date.getDate() + days);
    return date.toISOString().split('T')[0];
}

// Graduation Counter
function updateGradCounter() {
    const start = new Date(appData.gradSettings.startDate);
    const now = new Date();
    
    let years = now.getFullYear() - start.getFullYear();
    let months = now.getMonth() - start.getMonth();
    let days = now.getDate() - start.getDate();

    if (days < 0) { months--; days += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
    if (months < 0) { years--; months += 12; }

    const yObj = formatArabicTime(Math.max(0, years), 'year');
    const mObj = formatArabicTime(Math.max(0, months), 'month');
    const dObj = formatArabicTime(Math.max(0, days), 'day');

    document.getElementById('g-years-num').innerText = yObj.num;
    document.getElementById('g-years-text').innerText = yObj.text;
    document.getElementById('g-months-num').innerText = mObj.num;
    document.getElementById('g-months-text').innerText = mObj.text;
    document.getElementById('g-days-num').innerText = dObj.num;
    document.getElementById('g-days-text').innerText = dObj.text;

    document.documentElement.style.setProperty('--grad-num-color', appData.gradSettings.numColor);
}

function openGradSettings() {
    document.getElementById('grad-date-input').value = appData.gradSettings.startDate;
    renderColorPicker('grad-colors', appData.gradSettings.numColor);
    document.getElementById('grad-editor').classList.remove('hidden');
}

function saveGradSettings() {
    appData.gradSettings.startDate = document.getElementById('grad-date-input').value;
    appData.gradSettings.numColor = selectedColorTemp;
    saveData();
    updateGradCounter();
    closeModal('grad-editor');
}

// Navigation
function switchView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(viewId).classList.add('active');
    
    const headerAction = document.getElementById('header-action');
    const title = document.getElementById('app-title');

    if (viewId === 'home-view') {
        headerAction.innerHTML = '';
        title.innerText = 'الرئيسية';
    } else if (viewId === 'course-view') {
        headerAction.innerHTML = `<button onclick="renderHome()" class="text-blue">عودة</button>`;
        const c = appData.courses.find(x => x.id === currentCourseId);
        title.innerText = c ? c.title : 'الكورس';
    } else if (viewId === 'subject-view') {
        headerAction.innerHTML = `<button onclick="renderCourse()" class="text-blue">عودة</button>`;
        const c = appData.courses.find(x => x.id === currentCourseId);
        const s = c.subjects.find(x => x.id === currentSubjectId);
        title.innerText = s ? s.title : 'المادة';
    }
}

// Course Logic
function renderHome() {
    switchView('home-view');
    const grid = document.getElementById('courses-grid');
    grid.innerHTML = '';
    
    appData.courses.forEach(course => {
        const div = document.createElement('div');
        div.className = 'course-card';
        div.innerHTML = `<h3>${course.title}</h3><div class="arrow"></div>`;
        div.onclick = () => { currentCourseId = course.id; renderCourse(); };
        grid.appendChild(div);
    });
}

function openAddCourse() {
    document.getElementById('c-title').value = '';
    document.getElementById('c-start').value = '';
    document.getElementById('c-exam').value = '';
    document.getElementById('btn-del-course').classList.add('hidden');
    document.getElementById('course-editor').classList.remove('hidden');
    currentCourseId = null;
}

function openEditCourse() {
    const c = appData.courses.find(x => x.id === currentCourseId);
    document.getElementById('c-title').value = c.title;
    document.getElementById('c-start').value = c.startDate;
    document.getElementById('c-exam').value = c.examDate;
    document.getElementById('btn-del-course').classList.remove('hidden');
    document.getElementById('course-editor').classList.remove('hidden');
}

function saveCourse() {
    const title = document.getElementById('c-title').value;
    const start = document.getElementById('c-start').value;
    const exam = document.getElementById('c-exam').value;
    if (!title) return;

    if (currentCourseId) {
        const c = appData.courses.find(x => x.id === currentCourseId);
        c.title = title; c.startDate = start; c.examDate = exam;
        renderCourse();
    } else {
        appData.courses.push({ id: Date.now().toString(), title, startDate: start, examDate: exam, subjects: [] });
        renderHome();
    }
    saveData();
    closeModal('course-editor');
}

function deleteCourse() {
    if(confirm("حذف الكورس؟")) {
        appData.courses = appData.courses.filter(c => c.id !== currentCourseId);
        saveData();
        closeModal('course-editor');
        renderHome();
    }
}

// Subject Logic (Updated with Days Calculation)
function renderCourse() {
    switchView('course-view');
    const course = appData.courses.find(c => c.id === currentCourseId);
    const grid = document.getElementById('subjects-grid');
    const timerCard = document.getElementById('course-timer-card');
    grid.innerHTML = '';

    if (course.examDate) {
        const diff = diffDays(today, course.examDate);
        const disp = document.getElementById('course-days-left');
        const box = document.querySelector('.timer-display');
        disp.innerText = Math.max(0, diff);
        document.getElementById('course-exam-date-display').innerText = course.examDate;
        
        box.classList.remove('green', 'blue', 'red');
        const total = diffDays(course.startDate, course.examDate);
        if (diff <= 10) box.classList.add('red');
        else if (diff <= total/2) box.classList.add('blue');
        else box.classList.add('green');
        timerCard.classList.remove('hidden');
    } else {
        timerCard.classList.add('hidden');
    }

    if (course.subjects.length === 0) document.getElementById('empty-subjects').classList.remove('hidden');
    else document.getElementById('empty-subjects').classList.add('hidden');

    course.subjects.sort((a,b) => new Date(a.startDate) - new Date(b.startDate));

    course.subjects.forEach(sub => {
        const tCount = sub.topics.length;
        const dCount = sub.topics.filter(t => t.done).length;
        const percent = tCount === 0 ? 0 : Math.round((dCount/tCount)*100);

        // --- NEW LOGIC FOR DAYS ---
        const startTime = new Date(sub.startDate);
        startTime.setHours(0,0,0,0);
        
        let daysLabel = "";
        
        if (today < startTime) {
            // Future: Show total duration (Static)
            const duration = diffDays(sub.startDate, sub.endDate);
            daysLabel = `${duration} يوم`;
        } else {
            // Active/Past: Show remaining
            const left = diffDays(today, sub.endDate);
            if (left < 0) daysLabel = "انتهى";
            else daysLabel = `${left} يوم`;
        }
        // --------------------------

        const div = document.createElement('div');
        div.className = 'subject-card';
        div.style.setProperty('--sub-color', sub.color);
        div.innerHTML = `
            <h3>${sub.title}</h3>
            <div class="subject-days">${daysLabel}</div>
            <div class="subject-percent">${percent}%</div>
        `;
        div.onclick = () => { currentSubjectId = sub.id; renderSubject(); };
        grid.appendChild(div);
    });
}

// Subject Details
function renderSubject() {
    switchView('subject-view');
    const c = appData.courses.find(x => x.id === currentCourseId);
    const s = c.subjects.find(x => x.id === currentSubjectId);

    const tCount = s.topics.length;
    const dCount = s.topics.filter(t => t.done).length;
    const percent = tCount === 0 ? 0 : Math.round((dCount/tCount)*100);
    
    document.getElementById('subject-progress-fill').style.width = `${percent}%`;
    document.getElementById('subject-progress-fill').style.backgroundColor = s.color;
    document.getElementById('subject-percent').innerText = `${percent}%`;

    const daysLeft = diffDays(today, s.endDate);
    const extArea = document.getElementById('extension-area');
    if (percent < 100 && daysLeft < 0) extArea.classList.remove('hidden');
    else extArea.classList.add('hidden');

    const list = document.getElementById('topics-list');
    list.innerHTML = '';
    s.topics.forEach((t, idx) => {
        const div = document.createElement('div');
        div.className = `topic-item ${t.done ? 'completed' : ''}`;
        div.innerHTML = `
            <div class="checkbox" onclick="toggleTopic(${idx})"></div>
            <div class="topic-text">${t.name}</div>
            <button class="icon-btn-delete" onclick="deleteTopic(${idx})">${icons.trash}</button>
        `;
        list.appendChild(div);
    });
}

// Helpers: Add/Edit Subject
function openAddSubject() {
    currentSubjectId = null;
    document.getElementById('sub-title').value = '';
    renderColorPicker('color-options', appleColors[0]);
    document.getElementById('sub-start').value = '';
    document.getElementById('sub-end').value = '';
    switchView('subject-editor');
}

function openEditSubject() {
    const c = appData.courses.find(x => x.id === currentCourseId);
    const s = c.subjects.find(x => x.id === currentSubjectId);
    document.getElementById('sub-title').value = s.title;
    renderColorPicker('color-options', s.color);
    document.getElementById('sub-start').value = s.startDate;
    document.getElementById('sub-end').value = s.endDate;
    switchView('subject-editor');
}

function saveSubject() {
    const title = document.getElementById('sub-title').value;
    const start = document.getElementById('sub-start').value;
    const end = document.getElementById('sub-end').value;
    if(!title || !start || !end) { alert('يرجى ملء البيانات'); return; }

    const c = appData.courses.find(x => x.id === currentCourseId);
    if(currentSubjectId) {
        const s = c.subjects.find(x => x.id === currentSubjectId);
        s.title = title; s.color = selectedColorTemp; s.startDate = start; s.endDate = end;
        renderSubject();
    } else {
        c.subjects.push({ id: Date.now().toString(), title, color: selectedColorTemp, startDate: start, endDate: end, topics: [] });
        renderCourse();
    }
    saveData();
}

function deleteSubject() {
    if(confirm("حذف المادة؟")) {
        const c = appData.courses.find(x => x.id === currentCourseId);
        c.subjects = c.subjects.filter(s => s.id !== currentSubjectId);
        saveData();
        renderCourse();
    }
}

function cancelSubjectEdit() {
    if(currentSubjectId) renderSubject();
    else renderCourse();
}

// Topics
function addNewTopic() {
    const name = prompt("اسم الموضوع:");
    if(name) {
        const c = appData.courses.find(x => x.id === currentCourseId);
        const s = c.subjects.find(x => x.id === currentSubjectId);
        s.topics.push({name, done: false});
        saveData();
        renderSubject();
    }
}

function toggleTopic(idx) {
    const c = appData.courses.find(x => x.id === currentCourseId);
    const s = c.subjects.find(x => x.id === currentSubjectId);
    s.topics[idx].done = !s.topics[idx].done;
    saveData();
    renderSubject();
}

function deleteTopic(idx) {
    const c = appData.courses.find(x => x.id === currentCourseId);
    const s = c.subjects.find(x => x.id === currentSubjectId);
    s.topics.splice(idx, 1);
    saveData();
    renderSubject();
}

// Extension
function showExtensionModal() { document.getElementById('extension-modal').classList.remove('hidden'); }

function confirmExtension(days) {
    const c = appData.courses.find(x => x.id === currentCourseId);
    c.subjects.sort((a,b) => new Date(a.startDate) - new Date(b.startDate));
    const idx = c.subjects.findIndex(s => s.id === currentSubjectId);
    
    const currentSub = c.subjects[idx];
    currentSub.endDate = addDays(currentSub.endDate, days);
    
    for(let i = idx+1; i < c.subjects.length; i++) {
        c.subjects[i].startDate = addDays(c.subjects[i].startDate, days);
        c.subjects[i].endDate = addDays(c.subjects[i].endDate, days);
    }
    
    saveData();
    closeModal('extension-modal');
    renderSubject();
    alert("تم تمديد الوقت وزحف الجدول");
}

// Utils
function renderColorPicker(id, selected) {
    const container = document.getElementById(id);
    container.innerHTML = '';
    selectedColorTemp = selected || appleColors[0];
    appleColors.forEach(color => {
        const div = document.createElement('div');
        div.className = `color-circle ${color === selectedColorTemp ? 'selected' : ''}`;
        div.style.backgroundColor = color;
        div.onclick = () => {
            selectedColorTemp = color;
            document.querySelectorAll(`#${id} .color-circle`).forEach(e => e.classList.remove('selected'));
            div.classList.add('selected');
        };
        container.appendChild(div);
    });
}

function closeModal(id) { document.getElementById(id).classList.add('hidden'); }
function saveData() { localStorage.setItem('studyMasterV5_1', JSON.stringify(appData)); }
