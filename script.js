const form = document.querySelector('#applicationForm');
const cards = [...form.querySelectorAll('.card')];
const steps = [...document.querySelectorAll('.section-nav li')];
const nextBtn = document.querySelector('#nextBtn');
const prevBtn = document.querySelector('#prevBtn');
const submitBtn = document.querySelector('#submitBtn');
const toast = document.querySelector('#toast');

const sectionMeta = [
  ['ตำแหน่งที่สมัคร', 'ข้อมูลตำแหน่ง รูปแบบการจ้างงาน และเงินเดือนที่ต้องการ'],
  ['ข้อมูลส่วนตัว', 'รูปถ่าย ชื่อ วันเกิด และข้อมูลประจำตัวผู้สมัคร'],
  ['ที่อยู่และสถานภาพ', 'ข้อมูลติดต่อ ที่อยู่ สถานภาพสมรส และสถานภาพทางทหาร'],
  ['ครอบครัวและผู้ติดต่อฉุกเฉิน', 'ข้อมูลคู่สมรส บุตร บิดา มารดา และบุคคลติดต่อฉุกเฉิน'],
  ['ประวัติการศึกษา', 'เพิ่มประวัติการศึกษาได้หลายรายการ โดยเรียงจากล่าสุด'],
  ['ประวัติการทำงาน', 'ประสบการณ์ทำงาน ตำแหน่ง เงินเดือน และเหตุผลที่ออก'],
  ['การฝึกอบรมและกิจกรรม', 'หลักสูตร สัมมนา ฝึกงาน กิจกรรม งานอดิเรก และกีฬา'],
  ['ทักษะและความสามารถ', 'ภาษา คอมพิวเตอร์ และช่องทางที่ทราบข่าวการสมัครงาน'],
  ['บุคคลอ้างอิง', 'บุคคลอ้างอิงที่ไม่ใช่ญาติหรือเพื่อน'],
  ['แบบสอบถามและแนะนำตัว', 'ข้อมูลเพิ่มเติมและคำตอบประกอบการพิจารณา'],
  ['ความยินยอมและยืนยันข้อมูล', 'ตรวจสอบข้อมูล ให้ความยินยอม และลงนามรับรอง']
];

let currentStep = 1;

function notify(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => toast.classList.remove('show'), 2400);
}

function cardWith(fieldName) {
  const control = form.elements[fieldName];
  if (!control) return null;
  const field = control.tagName ? control : control[0];
  return field?.closest('.card') || null;
}

const familyCard = cardWith('marital');
const activityReferenceCard = cardWith('activities');
const contactAddressCard = cardWith('presentAddress');

function makeActivitiesCard() {
  const activitiesField = activityReferenceCard?.querySelector(':scope > .field');
  if (!activitiesField) return null;
  const activityCard = document.createElement('article');
  activityCard.className = 'card activity-only-card';
  activityCard.innerHTML = '<div class="card-title"><span class="title-icon">✧</span><div><h3>กิจกรรม งานอดิเรก และกีฬา</h3><p>Activities, hobbies & sports</p></div></div>';
  activityCard.append(activitiesField);
  const referenceTitle = activityReferenceCard.querySelector('.card-title h3');
  const referenceSubtitle = activityReferenceCard.querySelector('.card-title p');
  if (referenceTitle) referenceTitle.textContent = 'บุคคลอ้างอิง';
  if (referenceSubtitle) referenceSubtitle.textContent = 'References · ไม่ใช่ญาติหรือเพื่อน';
  return activityCard;
}

function setActiveSection(step) {
  currentStep = step;
  steps.forEach(item => {
    const value = +item.dataset.step;
    item.classList.toggle('active', value === currentStep);
    item.classList.remove('done');
  });
  if (currentStep === 11) updateReview();
}

function buildOnePage() {
  const activityCard = makeActivitiesCard();
  const sectionCards = [
    [cardWith('position')],
    [cardWith('firstName')],
    [contactAddressCard],
    [familyCard],
    [cardWith('eduLevel[]')],
    [cardWith('employer[]')],
    [cardWith('course[]'), activityCard],
    [cardWith('englishSpeak'), cardWith('sourceType')],
    [activityReferenceCard],
    [cardWith('relative'), cardWith('selfIntroduction')],
    [document.querySelector('#reviewSummary')?.closest('.card'), cardWith('consent1'), cardWith('hrOfficer')]
  ];
  const fragment = document.createDocumentFragment();
  sectionCards.forEach((sectionItems, index) => {
    const step = index + 1;
    const [title, description] = sectionMeta[index];
    const section = document.createElement('section');
    section.className = 'onepage-section';
    section.id = `section-${step}`;
    section.dataset.step = step;
    section.innerHTML = `<header class="onepage-section-head"><span>${String(step).padStart(2, '0')}</span><div><p>SECTION ${String(step).padStart(2, '0')}</p><h2>${title}</h2><small>${description}</small></div></header>`;
    sectionItems.filter(Boolean).forEach(card => {
      card.dataset.section = step;
      card.classList.remove('section-visible', 'contact-mode', 'address-mode', 'family-status-mode', 'family-family-mode', 'activities-mode', 'references-mode');
      section.append(card);
    });
    fragment.append(section);
  });
  const actions = form.querySelector('.form-actions');
  form.insertBefore(fragment, actions);
  form.querySelectorAll('.form-step').forEach(panel => panel.remove());

  const familyDetails = familyCard?.querySelector('details');
  if (familyDetails) familyDetails.open = true;

  const intro = document.querySelector('.section-context');
  intro.classList.add('onepage-intro');
  document.querySelector('#sectionNumber').textContent = 'ONLINE APPLICATION';
  document.querySelector('#sectionTitle').textContent = 'ใบสมัครงานออนไลน์';
  document.querySelector('#sectionDescription').textContent = 'กรอกข้อมูลทั้ง 11 หมวดในหน้าเดียว ระบบจะบันทึกร่างให้อัตโนมัติ';

  prevBtn.hidden = true;
  nextBtn.hidden = true;
  submitBtn.hidden = false;
  submitBtn.textContent = 'ตรวจสอบและส่งใบสมัคร';

  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) setActiveSection(+visible.target.dataset.step);
  }, { rootMargin: '-18% 0px -68% 0px', threshold: [0, .15, .4] });
  document.querySelectorAll('.onepage-section').forEach(section => observer.observe(section));
}

function goToStep(step) {
  const targetStep = Math.max(1, Math.min(11, step));
  setActiveSection(targetStep);
  const target = document.querySelector(`#section-${targetStep}`);
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  if (targetStep === 11) updateReview();
}

function validateStep() {
  const firstInvalid = [...form.querySelectorAll('[required]:not(:disabled)')].find(field => !field.checkValidity());
  if (firstInvalid) {
    const section = firstInvalid.closest('.onepage-section');
    if (section) goToStep(+section.dataset.step);
    requestAnimationFrame(() => firstInvalid.focus());
    notify('กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน');
    return false;
  }
  return true;
}

nextBtn.addEventListener('click', () => {
  saveDraft(false);
  goToStep(currentStep + 1);
});
prevBtn.addEventListener('click', () => goToStep(currentStep - 1));
steps.forEach(item => item.querySelector('a').addEventListener('click', () => setActiveSection(+item.dataset.step)));
document.querySelectorAll('[data-go]').forEach(btn => btn.addEventListener('click', () => goToStep(+btn.dataset.go)));

function serialize() {
  const data = {};
  new FormData(form).forEach((value, key) => {
    if (value instanceof File) return;
    if (data[key]) data[key] = Array.isArray(data[key]) ? [...data[key], value] : [data[key], value];
    else data[key] = value;
  });
  return data;
}

function updateSavedTime(text) {
  ['savedTime', 'sidebarSavedTime'].forEach(id => {
    const node = document.querySelector(`#${id}`);
    if (node) node.textContent = text;
  });
}

function saveDraft(showMessage = true) {
  localStorage.setItem('nonthavejJobDraft', JSON.stringify(serialize()));
  const time = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
  updateSavedTime(`บันทึกล่าสุด ${time} น.`);
  if (showMessage) notify('บันทึกร่างเรียบร้อยแล้ว');
}

document.querySelector('#saveBtn').addEventListener('click', () => saveDraft());
let autosaveTimer;
form.addEventListener('input', () => {
  clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(() => {
    saveDraft(false);
    updateReview();
  }, 900);
});

function restoreDraft() {
  const raw = localStorage.getItem('nonthavejJobDraft');
  if (!raw) return;
  try {
    const data = JSON.parse(raw);
    Object.entries(data).forEach(([name, value]) => {
      const fields = form.elements[name];
      if (!fields) return;
      const values = Array.isArray(value) ? value : [value];
      const list = fields.length && !fields.tagName ? [...fields] : [fields];
      list.forEach((field, index) => {
        if (field.type === 'radio' || field.type === 'checkbox') field.checked = values.includes(field.value || 'on');
        else field.value = values[Math.min(index, values.length - 1)] ?? '';
      });
    });
    updateSavedTime('โหลดข้อมูลร่างแล้ว');
  } catch {}
}

document.querySelector('#sameAddress').addEventListener('change', event => {
  const present = form.elements.presentAddress;
  const permanent = form.elements.permanentAddress;
  if (event.target.checked) permanent.value = present.value;
  permanent.readOnly = event.target.checked;
  permanent.dispatchEvent(new Event('input', { bubbles: true }));
});

document.querySelector('#photoInput').addEventListener('change', event => {
  const file = event.target.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    notify('รูปถ่ายต้องมีขนาดไม่เกิน 5 MB');
    event.target.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const preview = document.querySelector('#photoPreview');
    preview.textContent = '';
    preview.style.backgroundImage = `url(${reader.result})`;
  };
  reader.readAsDataURL(file);
});

function ratingOptions() {
  return '<option>6 — ดีมาก</option><option>5</option><option>4</option><option>3 — ปานกลาง</option><option>2</option><option>1 — ควรพัฒนา</option>';
}

const templates = {
  education: n => `<div class="repeat-item"><div class="repeat-head"><b>การศึกษา ${n}</b><button type="button" class="icon-btn remove-row">×</button></div><div class="grid cols-6"><label class="field">ระดับ<select name="eduLevel[]"><option>ประถมศึกษา</option><option>มัธยมศึกษาตอนต้น</option><option>มัธยมศึกษาตอนปลาย</option><option>ปวช.</option><option>ปวส. / อนุปริญญา</option><option selected>ปริญญาตรี</option><option>ปริญญาโท</option><option>อื่นๆ</option></select></label><label class="field span-2">สถาบัน<input name="institution[]"></label><label class="field">สาขา<input name="major[]"></label><label class="field">วันที่ / ปีที่จบ<input name="graduated[]"></label><label class="field">เกรดเฉลี่ย<input name="gpa[]" inputmode="decimal"></label></div></div>`,
  work: n => `<div class="repeat-item"><div class="repeat-head"><b>สถานที่ทำงาน ${n}</b><button type="button" class="icon-btn remove-row">×</button></div><div class="grid cols-4"><label class="field span-2">ชื่อสถานที่ทำงาน<input name="employer[]"></label><label class="field">ลักษณะธุรกิจ<input name="businessType[]"></label><label class="field">ตำแหน่ง<input name="workPosition[]"></label><label class="field">เริ่มงาน<input type="date" name="workFrom[]"></label><label class="field">สิ้นสุด<input type="date" name="workTo[]"></label><label class="field">เงินเดือน<input type="number" name="workSalary[]"></label><label class="same-address current-work"><input type="checkbox" name="currentlyWorking[]" value="yes"> ปัจจุบันยังทำงานอยู่</label><label class="field span-4">สาเหตุที่ออก<textarea rows="2" name="leaveReason[]"></textarea></label></div></div>`,
  training: n => `<div class="repeat-item"><div class="repeat-head"><b>หลักสูตร ${n}</b><button type="button" class="icon-btn remove-row">×</button></div><div class="grid cols-3"><label class="field">หลักสูตร / วิชา<input name="course[]"></label><label class="field">สถาบัน / บริษัท<input name="courseInstitution[]"></label><label class="field">ระยะเวลา<input name="coursePeriod[]"></label></div></div>`,
  children: n => `<div class="repeat-item"><div class="repeat-head"><b>บุตร ${n}</b><button type="button" class="icon-btn remove-row">×</button></div><div class="grid cols-5"><label class="field">ชื่อบุตร<input name="childName[]"></label><label class="field">วันเกิด<input type="date" name="childBirth[]"></label><label class="field">อายุ<input type="number" name="childAge[]"></label><label class="field">เพศ<select name="childSex[]"><option value="">เลือก</option><option>ชาย</option><option>หญิง</option><option>ไม่ระบุ</option></select></label><label class="field">สถานที่ศึกษา<input name="childSchool[]"></label></div></div>`,
  references: n => `<div class="repeat-item"><div class="repeat-head"><b>บุคคลอ้างอิง ${n}</b><button type="button" class="icon-btn remove-row">×</button></div><div class="grid cols-6"><label class="field">ชื่อ-นามสกุล<input name="refName[]"></label><label class="field">ตำแหน่ง<input name="refPosition[]"></label><label class="field span-2">สถานที่ทำงาน / ที่อยู่ติดต่อ<input name="refOffice[]"></label><label class="field">เกี่ยวข้องเป็น<input name="refRelationship[]"></label><label class="field">โทรศัพท์<input name="refPhone[]"></label></div></div>`,
  languages: n => `<div class="repeat-item"><div class="repeat-head"><b>ภาษาอื่น ${n}</b><button type="button" class="icon-btn remove-row">×</button></div><div class="grid cols-3"><label class="field">ภาษา<input name="otherLanguage[]"></label><label class="field">การพูด<select name="otherSpeak[]">${ratingOptions()}</select></label><label class="field">การเขียน<select name="otherWrite[]">${ratingOptions()}</select></label></div></div>`
};

document.querySelectorAll('[data-add]').forEach(btn => btn.addEventListener('click', () => {
  const type = btn.dataset.add;
  const list = document.querySelector(`#${type}List`);
  if (type === 'languages' && list.children.length >= 5) return notify('เพิ่มได้สูงสุด 6 ภาษา รวมภาษาอังกฤษ');
  list.insertAdjacentHTML('beforeend', templates[type](list.children.length + 1));
}));

form.addEventListener('click', event => {
  const button = event.target.closest('.remove-row');
  if (!button) return;
  const list = button.closest('.repeat-list');
  if (list.children.length === 1 && !['trainingList', 'languageList'].includes(list.id)) return notify('ต้องมีอย่างน้อย 1 รายการ');
  button.closest('.repeat-item').remove();
});

function updateAge() {
  const value = form.elements.birthDate.value;
  if (!value) return form.elements.age.value = '';
  const birth = new Date(`${value}T00:00:00`);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  if (today < new Date(today.getFullYear(), birth.getMonth(), birth.getDate())) age--;
  form.elements.age.value = Math.max(0, age);
}

function updateCurrentWork(checkbox) {
  const row = checkbox.closest('.repeat-item');
  const endDate = row.querySelector('[name="workTo[]"]');
  endDate.disabled = checkbox.checked;
  if (checkbox.checked) endDate.value = '';
}

function updateSpouseFields() {
  const spouseGrid = familyCard?.querySelector('details .detail-grid');
  if (!spouseGrid) return;
  const show = form.elements.marital.value.startsWith('สมรส');
  spouseGrid.hidden = !show;
  spouseGrid.querySelectorAll('input, select, textarea').forEach(field => field.disabled = !show);
}

function updateMilitaryOther() {
  const field = form.elements.militaryOther;
  const show = form.elements.military.value === 'อื่นๆ';
  field.closest('.field').hidden = !show;
  field.disabled = !show;
  if (!show) field.value = '';
}

const followUps = { relative: 'relativeDetail', interviewed: 'interviewPosition', chronic: 'chronicDetail' };
function updateFollowUp(questionName) {
  const field = form.elements[followUps[questionName]];
  if (!field) return;
  const label = field.closest('.follow-up');
  const show = form.elements[questionName]?.value === 'yes';
  label.hidden = !show;
  field.disabled = !show;
  if (!show) field.value = '';
}

function updateSourceDetail() {
  const labels = { website: 'ระบุเว็บไซต์', employee: 'ระบุชื่อพนักงานผู้แนะนำ', social: 'ระบุ Social Media', other: 'ระบุช่องทางอื่น' };
  const type = form.elements.sourceType.value;
  const label = form.elements.sourceDetail.closest('.field');
  label.firstChild.textContent = labels[type] || 'โปรดระบุรายละเอียด';
}

form.addEventListener('change', event => {
  if (event.target.name === 'birthDate') updateAge();
  if (event.target.name === 'marital') updateSpouseFields();
  if (event.target.name === 'military') updateMilitaryOther();
  if (event.target.name === 'currentlyWorking[]') updateCurrentWork(event.target);
  if (event.target.name === 'sourceType') updateSourceDetail();
  if (followUps[event.target.name]) updateFollowUp(event.target.name);
});

document.querySelectorAll('.essay textarea').forEach(textarea => {
  textarea.maxLength = 1000;
  const counter = document.createElement('span');
  counter.className = 'char-counter';
  textarea.insertAdjacentElement('afterend', counter);
  const update = () => counter.textContent = `${textarea.value.length.toLocaleString('th-TH')} / 1,000 ตัวอักษร`;
  textarea.addEventListener('input', update);
  update();
});

function updateReview() {
  const d = serialize();
  const first = value => Array.isArray(value) ? value[0] : value;
  const rows = [
    ['ตำแหน่งที่สมัคร', d.position || '—'],
    ['ประเภทงาน', d.employmentType === 'part-time' ? 'พนักงานนอกเวลา' : 'พนักงานประจำ'],
    ['ชื่อผู้สมัคร', [d.title, d.firstName, d.lastName].filter(Boolean).join(' ') || '—'],
    ['ชื่อเล่น', d.nickname || '—'],
    ['โทรศัพท์มือถือ', d.mobile || '—'],
    ['อีเมล', d.email || '—'],
    ['ระดับการศึกษาล่าสุด', first(d['eduLevel[]']) || '—'],
    ['สถานที่ทำงานล่าสุด', first(d['employer[]']) || 'ยังไม่ได้ระบุ']
  ];
  document.querySelector('#reviewSummary').innerHTML = rows.map(([key, value]) => `<div><small>${key}</small><b>${value}</b></div>`).join('');
  if (form.elements.applicationDate && !form.elements.applicationDate.value) {
    const now = new Date();
    const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    form.elements.applicationDate.value = localDate.toISOString().slice(0, 10);
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const requiredFields = [...form.querySelectorAll('[required]:not(:disabled)')];
  const firstInvalid = requiredFields.find(field => !field.checkValidity());
  requiredFields.forEach(field => field.classList.toggle('user-invalid', !field.checkValidity()));
  if (firstInvalid) {
    const section = firstInvalid.closest('.onepage-section');
    if (section) goToStep(+section.dataset.step);
    requestAnimationFrame(() => firstInvalid.focus());
    notify('กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วนก่อนส่งใบสมัคร');
    return;
  }
  localStorage.removeItem('nonthavejJobDraft');
  notify('ส่งใบสมัครเรียบร้อยแล้ว ขอบคุณที่สนใจร่วมงานกับเรา');
  submitBtn.disabled = true;
  submitBtn.innerHTML = 'ส่งเรียบร้อยแล้ว ✓';
});

buildOnePage();
restoreDraft();
updateAge();
updateSpouseFields();
updateMilitaryOther();
Object.keys(followUps).forEach(updateFollowUp);
updateSourceDetail();
form.querySelectorAll('[name="currentlyWorking[]"]:checked').forEach(updateCurrentWork);
updateReview();
setActiveSection(1);
