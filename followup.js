(function () {
const $ = id => document.getElementById(id);
const team = document.querySelector('.row3');
if (team) {
const head = team.previousElementSibling;
if (head && head.classList.contains('section')) head.style.display = 'none';
team.style.display = 'none';
}
[...document.querySelectorAll('.section')].filter(s => s.style.display !== 'none')
.forEach((s, i) => { s.querySelector('.num').textContent = i + 1; });
const css = document.createElement('style');
css.textContent = '.followup{display:none;margin-top:10px;padding:12px;border-radius:12px;background:#fdf2f8;border:1.5px dashed #be185d}' +
'.followup.show{display:block}';
document.head.appendChild(css);
const box = document.createElement('div');
box.className = 'followup';
box.id = 'followBox';
box.innerHTML = '<label>📅 วันที่ต้องติดตามอีกครั้ง <span class="req">*</span></label>' +
'<input type="date" id="followDate"><div class="days" id="followHint"></div>';
$('outcomes').after(box);
const outcomeVal = () => (document.querySelector('input[name=outcome]:checked') || {}).value || '';
function syncFollow() {
const on = outcomeVal() === 'รอติดตาม';
box.classList.toggle('show', on);
$('followDate').required = on;
$('followDate').min = todayLocal();
if (!on) { $('followDate').value = ''; $('followDate').classList.remove('invalid'); }
const f = $('followDate').value;
$('followHint').textContent = on && f ? '→ ติดตามวันที่ ' + thDate(f) : '';
}
document.querySelectorAll('input[name=outcome]').forEach(r => r.addEventListener('change', () => {
syncFollow();
if (outcomeVal() === 'รอติดตาม') setTimeout(() => { $('followDate').focus(); try { $('followDate').showPicker(); } catch (_) {} }, 50);
}));
$('followDate').addEventListener('input', () => { if ($('followDate').value) $('followDate').classList.remove('invalid'); syncFollow(); });
$('followDate').addEventListener('change', syncFollow);
$('vipForm').addEventListener('reset', () => setTimeout(syncFollow, 0));
document.addEventListener('submit', e => {
const fd = $('followDate');
if (e.target.id === 'vipForm' && fd.required && fd.value && fd.value < todayLocal()) {
e.preventDefault(); e.stopImmediatePropagation();
fd.classList.add('invalid');
alertBox('❌ วันที่ติดตามต้องเป็นวันนี้หรือหลังจากนี้', false);
fd.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
}, true);
const baseCollect = collect;
window.collect = collect = function () {
const f = baseCollect();
['dr', 'ca', 'cc', 'cr', 'nurse'].forEach(k => delete f[k]);
const o = f.outcome;
f.followUpDate = o === 'รอติดตาม' ? $('followDate').value : '';
f.taskType = o === 'รอติดตาม' ? 'ติดตามอาการ' : o === 'ปิดจบที่ CS' ? 'Closing call' : '';
f.taskDate = o === 'รอติดตาม' ? f.followUpDate : o === 'ปิดจบที่ CS' ? f.date : '';
return f;
};
const baseMessage = buildMessage;
window.buildMessage = buildMessage = function (f) {
let m = baseMessage(f).replace(/<p>CR [^<]*<\/p>/, '');
if (f.followUpDate) m = m.replace('ผลการดูแล: รอติดตาม</p>', 'ผลการดูแล: รอติดตาม → นัดติดตาม ' + thDate(f.followUpDate) + '</p>');
return m;
};
})();
