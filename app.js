import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getFirestore, doc, getDoc, setDoc, collection, getDocs, deleteDoc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, signOut, onAuthStateChanged, updateProfile } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';

// Add your EmailJS values here after creating an EmailJS email template.
const EMAIL_ALERT = { serviceId: 'service_2r0zy5t', templateId: 'template_z6q0jvj', publicKey: 'l78OmI1lxRJhWoFwT' };
const emailAlertConfigured = () => Object.values(EMAIL_ALERT).every(v => v && !v.startsWith('YOUR_') && !v.startsWith('PASTE_'));
async function sendLoginAlert(user) {
  if (!emailAlertConfigured()) { console.info('Login alert is not configured yet. See EMAIL-ALERT-SETUP.md.'); return false; }
  const now = new Date();
  const loginTime = now.toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'long' });
  const params = { name: user.displayName || 'DailyNest User', time: now.toLocaleTimeString('en-IN'), user_email: user.email || '', login_time: loginTime, device: navigator.userAgent, email: user.email || '' };
  const { default: emailjs } = await import('https://cdn.jsdelivr.net/npm/@emailjs/browser@4/+esm');
  await emailjs.send(EMAIL_ALERT.serviceId, EMAIL_ALERT.templateId, params, { publicKey: EMAIL_ALERT.publicKey });
  return true;
}

const firebaseConfig = {
  apiKey: "AIzaSyCYWV8iq3N75fnkUfIeneublzgjIiYvTok",
  authDomain: "dailylife-hub-1a218.firebaseapp.com",
  projectId: "dailylife-hub-1a218",
  storageBucket: "dailylife-hub-1a218.firebasestorage.app",
  messagingSenderId: "1009907269886",
  appId: "1:1009907269886:web:1a0fad87def7487eff25af",
  measurementId: "G-5XFHY6TY28"
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);
const authPanels = ['authLogin','authSignup','authForgot'];
function authShow(mode) {
  const ids = {login:'authLogin', signup:'authSignup', forgot:'authForgot'};
  authPanels.forEach(id => document.getElementById(id).hidden = id !== ids[mode]);
  document.getElementById('authMessage').classList.remove('show');
}
function authMsg(message) {
  const el = document.getElementById('authMessage');
  el.textContent = message;
  el.classList.add('show');
}
function firebaseMessage(error) {
  const messages = {
    'auth/email-already-in-use':'Is email se account pehle se bana hua hai. Login karo.',
    'auth/invalid-email':'Email address sahi enter karo.',
    'auth/weak-password':'Password kam se kam 8 characters ka rakho.',
    'auth/invalid-credential':'Email ya password galat hai.',
    'auth/user-not-found':'Is email se account nahi mila. Pehle signup karo.',
    'auth/too-many-requests':'Bahut attempts ho gaye. Thodi der baad try karo.',
    'auth/network-request-failed':'Internet connection check karo aur dobara try karo.'
  };
  return messages[error.code] || error.message || 'Kuch problem hui. Dobara try karo.';
}
document.addEventListener('click', e => {
  const mode = e.target?.dataset?.auth;
  if (mode) authShow(mode);
});

document.getElementById('signupForm').addEventListener('submit', async e => {
  e.preventDefault();
  const name = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value;
  const confirm = document.getElementById('signupConfirm').value;
  if (password.length < 8 || password !== confirm) return authMsg('Password minimum 8 characters ka ho aur dono passwords match karein.');
  try {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName: name });
    await sendEmailVerification(credential.user);
    await signOut(auth);
    authShow('login');
    authMsg('Verification email bhej diya hai. Inbox/Spam check karo, email verify karke login karo.');
  } catch (error) { authMsg(firebaseMessage(error)); }
});

document.getElementById('loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    await credential.user.reload();
    if (!credential.user.emailVerified) {
      await sendEmailVerification(credential.user);
      await signOut(auth);
      return authMsg('Email abhi verify nahi hua. Inbox/Spam mein verification link check karo; naya email bhi bhej diya hai.');
    }
    try { await sendLoginAlert(credential.user); }
    catch (mailError) { console.error('Login alert email failed:', mailError); }
  } catch (error) { authMsg(firebaseMessage(error)); }
});

document.getElementById('forgotForm').addEventListener('submit', async e => {
  e.preventDefault();
  const email = document.getElementById('forgotEmail').value.trim();
  try {
    await sendPasswordResetEmail(auth, email);
    authShow('login');
    authMsg('Password reset link email kar diya hai. Inbox/Spam check karo.');
  } catch (error) { authMsg(firebaseMessage(error)); }
});

function showWorkspace() {
  document.getElementById('authGate').hidden = true;
  document.getElementById('appShell').hidden = false;
}

// Initialize shared helpers and app state before auth callbacks or profile handlers use them.
const $=id=>document.getElementById(id),get=(k,d)=>{try{return JSON.parse(localStorage.getItem('dlh_'+k))??d}catch{return d}},save=(k,v)=>localStorage.setItem('dlh_'+k,JSON.stringify(v)),cash=n=>'₹'+Number(n||0).toLocaleString('en-IN',{maximumFractionDigits:2}),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Calculator controls are wired immediately after the shared helpers are created.
// This keeps them active even if a later dashboard render encounters unrelated data.
const dnUnitSets = {
  length: { Meter:1, Kilometer:1000, Centimeter:0.01, Millimeter:0.001, Mile:1609.344, Foot:0.3048, Inch:0.0254 },
  weight: { Kilogram:1, Gram:0.001, Milligram:0.000001, Pound:0.45359237, Ounce:0.028349523125 },
  volume: { Liter:1, Milliliter:0.001, 'Cubic meter':1000, Gallon:3.785411784, Cup:0.2365882365 }
};
function dnRefreshUnitChoices() {
  const category = $('unitCategory').value;
  const units = category === 'temperature' ? ['Celsius','Fahrenheit','Kelvin'] : Object.keys(dnUnitSets[category] || {});
  ['unitFrom','unitTo'].forEach((id,index) => {
    $(id).innerHTML = units.map((unit,i) => `<option value="${unit}" ${i === (index === 0 ? 0 : Math.min(1,units.length-1)) ? 'selected' : ''}>${unit}</option>`).join('');
  });
}
$('unitCategory').addEventListener('change', dnRefreshUnitChoices);
dnRefreshUnitChoices();
$('unitBtn').addEventListener('click', () => {
  const value = Number($('unitValue').value), category = $('unitCategory').value;
  const from = $('unitFrom').value, to = $('unitTo').value;
  if ($('unitValue').value.trim() === '' || !Number.isFinite(value)) { $('unitResult').textContent = 'Please enter a valid number.'; return; }
  let result;
  if (category === 'temperature') {
    const celsius = from === 'Celsius' ? value : from === 'Fahrenheit' ? (value-32)*5/9 : value-273.15;
    result = to === 'Celsius' ? celsius : to === 'Fahrenheit' ? celsius*9/5+32 : celsius+273.15;
  } else {
    const factors = dnUnitSets[category];
    if (!factors || !factors[from] || !factors[to]) { $('unitResult').textContent = 'Please choose valid units.'; return; }
    result = value * factors[from] / factors[to];
  }
  $('unitResult').textContent = `${value} ${from} = ${Number(result.toFixed(8)).toLocaleString('en-IN')} ${to}`;
});
$('sipBtn').addEventListener('click', () => {
  const monthly = Number($('sipMonthly').value), annualRate = Number($('sipRate').value), years = Number($('sipYears').value);
  if (!(monthly > 0) || annualRate < 0 || !(years > 0) || ![monthly,annualRate,years].every(Number.isFinite)) {
    $('sipResult').textContent = 'Please enter a monthly amount above 0, a non-negative return rate, and a period above 0.';
    return;
  }
  const months = Math.round(years*12), monthlyRate = annualRate/1200;
  const invested = monthly*months;
  const estimated = monthlyRate === 0 ? invested : monthly * ((Math.pow(1+monthlyRate,months)-1)/monthlyRate);
  $('sipResult').innerHTML = `<strong>Estimated value: ${cash(estimated)}</strong><br>Invested amount: ${cash(invested)}<br>Estimated gains: ${cash(estimated-invested)}`;
});
$('fxBtn').addEventListener('click', async () => {
  const amount = Number($('fxAmount').value), from = $('fxFrom').value, to = $('fxTo').value, output = $('fxResult');
  if ($('fxAmount').value.trim() === '' || !Number.isFinite(amount) || amount < 0) { output.textContent = 'Please enter a valid amount.'; return; }
  if (from === to) { output.textContent = `${amount.toLocaleString()} ${from} = ${amount.toLocaleString()} ${to}`; return; }
  output.textContent = 'Fetching latest exchange rate…';
  $('fxBtn').disabled = true;
  try {
    let data = null, lastError = null;
    const urls = [
      `https://api.frankfurter.dev/v1/latest?base=${encodeURIComponent(from)}&symbols=${encodeURIComponent(to)}`,
      `https://api.frankfurter.app/latest?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
    ];
    for (const url of urls) {
      try {
        const response = await fetch(url, { headers: { 'Accept':'application/json' } });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const json = await response.json();
        const rate = Number(json.rates && json.rates[to]);
        if (!Number.isFinite(rate) || rate <= 0) throw new Error('Rate missing');
        data = { rate, date: json.date || 'latest' };
        break;
      } catch (error) { lastError = error; }
    }
    if (!data) throw lastError || new Error('Rate unavailable');
    output.textContent = `${amount.toLocaleString()} ${from} = ${(amount*data.rate).toLocaleString('en-IN',{maximumFractionDigits:4})} ${to} · 1 ${from} = ${data.rate} ${to} · ${data.date}`;
  } catch (error) {
    console.error('DailyNest currency conversion failed:', error);
    output.textContent = 'Live exchange rate could not be loaded. Check internet and try again; unit and SIP calculators work offline.';
  } finally { $('fxBtn').disabled = false; }
});

let expenses=get('expenses',[]),khata=get('khata',[]),tasks=get('tasks',[]),budget=get('budget',0),goal=get('goal',null),today=new Date().toISOString().slice(0,10);

let cloudReady = false;
let cloudUserId = null;
let activeUser = null;
let cloudSaveQueue = Promise.resolve();
let autoBackupTimer = null;
let autoBackupInProgress = false;
const AUTO_BACKUP_RETENTION_DAYS = 7;

async function loadUserCloudData(user) {
  cloudReady = false;
  activeUser = user;
  cloudUserId = user.uid;
  try {
    const ref = doc(db, 'users', user.uid, 'appData', 'main');
    const snapshot = await getDoc(ref);
    if (snapshot.exists()) {
      const data = snapshot.data();
      expenses = Array.isArray(data.expenses) ? data.expenses : [];
      khata = Array.isArray(data.khata) ? data.khata : [];
      tasks = Array.isArray(data.tasks) ? data.tasks : [];
      budget = Number(data.budget || 0);
      goal = data.goal || null;
      save('expenses', expenses); save('khata', khata); save('tasks', tasks);
      save('budget', budget); save('goal', goal);
    } else {
      // Never copy shared browser storage into a new account: it may belong to another user.
      expenses = []; khata = []; tasks = []; budget = 0; goal = null;
      save('expenses', expenses); save('khata', khata); save('tasks', tasks);
      save('budget', budget); save('goal', goal);
    }
    cloudReady = true;
    renderProfile(user);
    render();
    showWorkspace();
    ensureDailyAutoBackup();
  } catch (error) {
    console.error('Firestore load failed:', error);
    authMsg('Cloud data load nahi ho paya. Firestore Rules aur internet check karo, phir dobara login karo.');
    await signOut(auth);
  }
}

onAuthStateChanged(auth, async user => {
  if (user) {
    await user.reload();
    if (user.emailVerified) await loadUserCloudData(user);
  } else {
    cloudReady = false;
    cloudUserId = null;
    activeUser = null;
  }
});
document.getElementById('logoutBtn').addEventListener('click', async () => {
  await signOut(auth);
  document.getElementById('appShell').hidden = true;
  document.getElementById('authGate').hidden = false;
  authShow('login');
});

function renderProfile(user = activeUser) {
  if (!user) return;
  const name = user.displayName || (user.email ? user.email.split('@')[0] : 'DailyNest User');
  $('profileName').value = name;
  $('profileEmail').value = user.email || '';
  $('profileHeading').textContent = name;
  $('profileAvatar').textContent = name.trim().charAt(0).toUpperCase() || 'D';
}
$('profileForm').addEventListener('submit', async e => {
  e.preventDefault();
  if (!activeUser || !cloudUserId) return;
  const name = $('profileName').value.trim();
  if (!name) { $('profileStatus').textContent = 'Please enter your name.'; return; }
  const button = $('profileForm').querySelector('button[type="submit"]');
  button.disabled = true;
  $('profileStatus').textContent = 'Saving profile…';
  try {
    await updateProfile(activeUser, { displayName: name });
    const ref = doc(db, 'users', activeUser.uid, 'appData', 'main');
    await setDoc(ref, { profile: { displayName: name, email: activeUser.email || '', updatedAt: new Date().toISOString() } }, { merge: true });
    renderProfile(activeUser);
    $('profileStatus').textContent = 'Profile successfully saved to your DailyNest account.';
  } catch (error) {
    console.error('Profile save failed:', error);
    $('profileStatus').textContent = 'Profile save nahi hua. Internet connection check karke dobara try karo.';
  } finally { button.disabled = false; }
});
$('profileLogout').addEventListener('click', () => $('logoutBtn').click());

function currentBackupData() {
  return { expenses, khata, tasks, budget, goal };
}
function setAutoBackupStatus(message, isError = false) {
  const el = $('autoBackupStatus');
  if (!el) return;
  el.textContent = message;
  el.classList.toggle('detail-error', isError);
  el.classList.toggle('detail-ok', !isError);
}
function todayBackupId() {
  return `daily_${new Date().toISOString().slice(0, 10)}`;
}
async function writeAutomaticBackup({ onlyIfMissing = false } = {}) {
  if (!activeUser || !cloudReady || !cloudUserId) return;
  if (autoBackupInProgress) {
    clearTimeout(autoBackupTimer);
    autoBackupTimer = setTimeout(() => writeAutomaticBackup({ onlyIfMissing }), 5000);
    return;
  }
  autoBackupInProgress = true;
  try {
    await cloudSaveQueue;
    const backupRef = doc(db, 'users', cloudUserId, 'autoBackups', todayBackupId());
    if (onlyIfMissing) {
      const existing = await getDoc(backupRef);
      if (existing.exists()) {
        setAutoBackupStatus(`Automatic cloud backup active · Last saved: ${readableDate(existing.data().updatedAt || existing.data().createdAt)}.`);
        return;
      }
    }
    const now = new Date().toISOString();
    const backup = {
      app: 'DailyNest', schemaVersion: 1, userUid: cloudUserId,
      createdAt: now, updatedAt: now, data: currentBackupData()
    };
    await setDoc(backupRef, backup);
    setAutoBackupStatus(`Automatic cloud backup saved · ${readableDate(now)}.`);
    // Keep only the latest seven daily backup documents for this account.
    const allBackups = await getDocs(collection(db, 'users', cloudUserId, 'autoBackups'));
    const ordered = allBackups.docs
      .map(item => ({ ref: item.ref, updatedAt: item.data().updatedAt || item.data().createdAt || '' }))
      .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
    await Promise.all(ordered.slice(AUTO_BACKUP_RETENTION_DAYS).map(item => deleteDoc(item.ref)));
  } catch (error) {
    console.error('Automatic cloud backup failed:', error);
    const message = error?.code === 'permission-denied'
      ? 'Automatic backup permission denied. Firebase Firestore Rules check karo.'
      : 'Automatic backup abhi save nahi hua. Internet/Firebase connection check karo; device data safe hai.';
    setAutoBackupStatus(message, true);
  } finally {
    autoBackupInProgress = false;
  }
}
function scheduleAutomaticBackup() {
  if (!cloudReady || !cloudUserId) return;
  clearTimeout(autoBackupTimer);
  setAutoBackupStatus('Changes saved. Automatic cloud backup pending…');
  autoBackupTimer = setTimeout(() => writeAutomaticBackup(), 10000);
}
function ensureDailyAutoBackup() {
  if (!cloudReady || !cloudUserId) return;
  writeAutomaticBackup({ onlyIfMissing: true });
}
function downloadJsonBackup(data, suffix='backup') {
  const backup = { app: 'DailyNest', schemaVersion: 1, userUid: activeUser.uid, exportedAt: new Date().toISOString(), data };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `dailynest-${suffix}-${new Date().toISOString().slice(0,10)}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { fileName: a.download, createdAt: backup.exportedAt };
}
function readableDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Not available' : date.toLocaleString();
}
function formatFileSize(bytes) {
  if (!Number.isFinite(bytes)) return 'Unknown size';
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
function inspectBackup(parsed, file) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { error: 'JSON ka format galat hai. DailyNest backup JSON select karo.' };
  if (parsed.app !== 'DailyNest') return { error: 'Yeh DailyNest backup file nahi hai. Sahi DailyNest JSON file select karo.' };
  if (parsed.schemaVersion !== 1) return { error: 'Backup version supported nahi hai. DailyNest ke latest version se naya backup banao.' };
  if (parsed.userUid !== activeUser?.uid) return { error: 'Yeh backup kisi doosre account ka hai. Sirf isi login account ka backup restore ho sakta hai.' };
  if (!parsed.data || typeof parsed.data !== 'object' || Array.isArray(parsed.data)) return { error: 'Backup ke andar data section missing ya damaged hai.' };
  const d = parsed.data;
  const requiredLists = ['expenses', 'khata', 'tasks'];
  const missing = requiredLists.filter(key => !Array.isArray(d[key]));
  if (missing.length) return { error: `Backup data incomplete hai: ${missing.join(', ')} list missing ya invalid hai.` };
  if (!Number.isFinite(Number(d.budget)) || !(d.goal === null || (typeof d.goal === 'object' && !Array.isArray(d.goal)))) return { error: 'Budget ya savings goal ka data invalid hai. Restore nahi kiya gaya.' };
  return { data: d };
}
function showBackupFileDetails(file, parsed, validation) {
  const box = $('backupFileDetails');
  if (!file) { box.textContent = 'No backup file selected yet.'; return; }
  const base = `<strong>File:</strong> ${esc(file.name)}<br><strong>Size:</strong> ${formatFileSize(file.size)}<br><strong>Modified:</strong> ${readableDate(file.lastModified)}`;
  if (validation?.error) { box.innerHTML = `${base}<br><span class="detail-error"><strong>Validation:</strong> ${esc(validation.error)}</span>`; return; }
  if (parsed) {
    const d = parsed.data || {};
    box.innerHTML = `${base}<br><strong>Backup date:</strong> ${readableDate(parsed.exportedAt)}<br><strong>Expenses:</strong> ${d.expenses.length} · <strong>Khata:</strong> ${d.khata.length} · <strong>Tasks:</strong> ${d.tasks.length}<br><strong>Budget:</strong> ${cash(d.budget)}<br><span class="detail-ok"><strong>Validation:</strong> File structure and account match verified.</span>`;
  } else box.innerHTML = base;
}
$('backupFile').addEventListener('change', async () => {
  const file = $('backupFile').files?.[0];
  const status = $('restoreStatus');
  status.textContent = '';
  if (!file) { showBackupFileDetails(null); return; }
  if (!file.name.toLowerCase().endsWith('.json') || (file.type && file.type !== 'application/json' && file.type !== 'text/json')) {
    showBackupFileDetails(file, null, { error: 'File extension .json nahi hai. Original DailyNest .json backup choose karo.' });
    return;
  }
  try {
    const parsed = JSON.parse(await file.text());
    const result = inspectBackup(parsed, file);
    showBackupFileDetails(file, result.data ? parsed : null, result);
    if (result.error) status.textContent = result.error;
  } catch (error) {
    showBackupFileDetails(file, null, { error: 'JSON file read nahi ho paayi ya file damaged hai. Nayi backup copy select karo.' });
    status.textContent = 'File valid JSON ke roop mein open nahi hui. Current data ko touch nahi kiya gaya.';
  }
});
$('downloadBackup').addEventListener('click', async () => {
  const status = $('backupStatus');
  if (!activeUser || !cloudReady || !cloudUserId) { status.textContent = 'Pehle login karo aur cloud data load hone do.'; return; }
  try {
    await cloudSaveQueue;
    const snap = await getDoc(doc(db, 'users', cloudUserId, 'appData', 'main'));
    let data = currentBackupData();
    if (snap.exists()) {
      const d = snap.data();
      data = { expenses: Array.isArray(d.expenses) ? d.expenses : [], khata: Array.isArray(d.khata) ? d.khata : [], tasks: Array.isArray(d.tasks) ? d.tasks : [], budget: Number(d.budget || 0), goal: d.goal || null };
    }
    const result = downloadJsonBackup(data);
    status.textContent = `Backup download ho gaya: ${result.fileName} · ${readableDate(result.createdAt)}. File ko safe jagah par rakho.`;
  } catch (error) {
    console.error('Backup download failed:', error);
    status.textContent = error?.code === 'permission-denied' ? 'Backup nahi ban paya: Firebase permission denied. Firestore Rules check karo.' : 'Backup download nahi ho paya. Internet connection aur Firebase access check karke dobara try karo.';
  }
});
$('restoreBackup').addEventListener('click', async () => {
  const status = $('restoreStatus');
  const file = $('backupFile').files?.[0];
  if (!activeUser || !cloudReady || !cloudUserId) { status.textContent = 'Pehle login karo aur cloud data load hone do.'; return; }
  if (!file) { status.textContent = 'Pehle apni DailyNest .json backup file select karo.'; return; }
  if (!file.name.toLowerCase().endsWith('.json')) { status.textContent = 'Selected file .json nahi hai. Restore cancel kar diya gaya.'; return; }
  let parsed;
  try { parsed = JSON.parse(await file.text()); }
  catch (error) { console.error('Backup JSON parse failed:', error); status.textContent = 'JSON file damaged hai ya format galat hai. Sahi backup select karo. Current data nahi badla.'; showBackupFileDetails(file, null, { error: 'JSON parse failed.' }); return; }
  const validation = inspectBackup(parsed, file);
  if (validation.error) { status.textContent = validation.error + ' Current data nahi badla.'; showBackupFileDetails(file, null, validation); return; }
  showBackupFileDetails(file, parsed, validation);
  const d = validation.data;
  if (!confirm(`Restore se current data replace hoga. Selected backup: ${file.name}\nBackup date: ${readableDate(parsed.exportedAt)}\nExpenses: ${d.expenses.length}, Khata: ${d.khata.length}, Tasks: ${d.tasks.length}\nPehle current data ki safety copy download hogi. Kya continue karein?`)) return;
  const button = $('restoreBackup');
  button.disabled = true;
  status.textContent = 'Restore chal raha hai… tab close mat karo.';
  try {
    await cloudSaveQueue;
    const safety = downloadJsonBackup(currentBackupData(), 'before-restore-safety-copy');
    const restored = { expenses: d.expenses, khata: d.khata, tasks: d.tasks, budget: Number(d.budget), goal: d.goal, updatedAt: new Date().toISOString() };
    await setDoc(doc(db, 'users', cloudUserId, 'appData', 'main'), restored, { merge: true });
    expenses = d.expenses; khata = d.khata; tasks = d.tasks; budget = Number(d.budget); goal = d.goal;
    save('expenses', expenses); save('khata', khata); save('tasks', tasks); save('budget', budget); save('goal', goal);
    render();
    scheduleAutomaticBackup();
    status.textContent = `Restore successful! ${file.name} se data wapas aa gaya. Safety copy bhi download hui: ${safety.fileName}.`;
  } catch (error) {
    console.error('Restore failed:', error);
    if (error?.code === 'permission-denied') status.textContent = 'Restore nahi hua: Firebase ne write permission deny ki. Firestore Rules check karo. Safety copy agar download hui hai to use safe rakho.';
    else if (error?.code === 'unavailable' || !navigator.onLine) status.textContent = 'Restore nahi ho paya: internet/Firebase connection unavailable hai. Data update nahi hua ho sakta; connection check karo. Safety copy safe rakho.';
    else status.textContent = 'Restore complete nahi ho paya. Error console mein log hua hai. Safety copy download hui ho to use delete mat karna; data ko dashboard se verify karo.';
  } finally { button.disabled = false; }
});
if ($('date')) $('date').textContent=new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});['txDate','kdate'].forEach(x=>{if($(x)) $(x).value=today;});
function nav(id){document.querySelectorAll('.view').forEach(x=>x.classList.toggle('active',x.id===id));document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x.dataset.view===id));document.querySelectorAll('.topnav [data-go]').forEach(x=>x.classList.toggle('topnav-active',x.dataset.go===id));const pageLabel=document.querySelector(`[data-view="${id}"]`);if($('page')) $('page').textContent=pageLabel?.textContent.trim()||id;$('sidebar').classList.remove('open');window.scrollTo(0,0)}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>nav(b.dataset.view));document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>nav(b.dataset.go));$('menu').onclick=()=>$('sidebar').classList.toggle('open');
function render(){let m= today.slice(0,7),r=expenses.filter(x=>x.date.startsWith(m)),inc=r.filter(x=>x.type==='income').reduce((a,x)=>a+x.amount,0),out=r.filter(x=>x.type==='expense').reduce((a,x)=>a+x.amount,0);if($('balance')) $('balance').textContent=cash(inc-out);if($('income')) $('income').textContent=cash(inc);if($('spent')) $('spent').textContent=cash(out);if($('pending')) $('pending').textContent=cash(khata.filter(x=>!x.settled&&x.type==='receive').reduce((a,x)=>a+x.amount,0));if($('recent')) $('recent').innerHTML=expenses.slice(-5).reverse().map(x=>`<p>${esc(x.note||x.category)} — ${cash(x.amount)}</p>`).join('')||'No transactions yet.';
$('expenseRows').innerHTML=expenses.length?expenses.slice().reverse().map(x=>`<tr><td>${esc(x.note||x.category)}</td><td>${esc(x.category)}</td><td>${x.date}</td><td>${x.type}</td><td>${cash(x.amount)}</td><td><button class="delete" data-del-e="${x.id}">Delete</button></td></tr>`).join(''):'<tr><td colspan="6" class="empty">No entries yet.</td></tr>';
$('khataRows').innerHTML=khata.map(x=>`<tr><td>${esc(x.name)}</td><td>${esc(x.note)}</td><td>${x.date}</td><td>${x.type}</td><td>${cash(x.amount)}</td><td>${x.settled?'Settled':'Pending'}</td><td>${x.settled?'':`<button class="settle" data-settle="${x.id}">Settle</button>`}<button class="delete" data-del-k="${x.id}">Delete</button></td></tr>`).join('')||'<tr><td colspan="7" class="empty">No khata records yet.</td></tr>';
$('budgetAmount').value=budget||'';$('budgetStatus').textContent=`Spent this month: ${cash(out)} / ${cash(budget)} · ${budget?cash(budget-out)+' remaining':'Set a budget'}`;$('progress').style.width=(budget?Math.min(100,out/budget*100):0)+'%';$('goalStatus').innerHTML=goal?`${esc(goal.name)}: ${cash(goal.saved)} saved of ${cash(goal.target)}`:'No savings goal added.';
$('taskList').innerHTML=tasks.map(x=>`<p><label style="display:flex;flex-direction:row;align-items:center"><input type="checkbox" data-check="${x.id}" ${x.done?'checked':''}><span style="${x.done?'text-decoration:line-through':''}">${esc(x.title)} · ${x.type} ${x.date||''}</span><button class="delete" data-del-t="${x.id}">Delete</button></label></p>`).join('')||'Nothing here yet.';updateHomeSnapshot()}
function persist(){
  save('expenses',expenses); save('khata',khata); save('tasks',tasks);
  save('budget',budget); save('goal',goal); render();
  if (cloudReady && cloudUserId) {
    const payload = { expenses, khata, tasks, budget, goal, updatedAt: new Date().toISOString() };
    const ref = doc(db, 'users', cloudUserId, 'appData', 'main');
    cloudSaveQueue = cloudSaveQueue
      .then(() => setDoc(ref, payload, { merge: true }))
      .then(() => scheduleAutomaticBackup())
      .catch(error => {
        console.error('Firestore save failed:', error);
        authMsg('Data device par save hai, lekin cloud sync mein dikkat aayi. Internet/Firestore Rules check karo.');
        setAutoBackupStatus('Cloud sync failed; automatic backup is waiting for a successful sync.', true);
      });
  }
}
$('expenseForm').onsubmit=e=>{e.preventDefault();expenses.push({id:Date.now(),type:$('txType').value,amount:+$('txAmount').value,category:$('txCategory').value,date:$('txDate').value,note:$('txNote').value});e.target.reset();$('txDate').value=today;persist()};
$('khataForm').onsubmit=e=>{e.preventDefault();khata.push({id:Date.now(),name:$('person').value,amount:+$('kamount').value,type:$('ktype').value,date:$('kdate').value,note:$('knote').value,settled:false});e.target.reset();$('kdate').value=today;persist()};
$('budgetForm').onsubmit=e=>{e.preventDefault();budget=+$('budgetAmount').value;persist()};$('goalForm').onsubmit=e=>{e.preventDefault();goal={name:$('goalName').value,target:+$('goalTarget').value,saved:+$('goalSaved').value};persist()};
$('taskForm').onsubmit=e=>{e.preventDefault();tasks.push({id:Date.now(),title:$('taskTitle').value,type:$('taskType').value,date:$('taskDate').value,done:false});e.target.reset();persist()};
document.addEventListener('click',e=>{let t=e.target;if(t.dataset.delE)expenses=expenses.filter(x=>x.id!=t.dataset.delE);if(t.dataset.delK)khata=khata.filter(x=>x.id!=t.dataset.delK);if(t.dataset.delT)tasks=tasks.filter(x=>x.id!=t.dataset.delT);if(t.dataset.settle){let x=khata.find(x=>x.id==t.dataset.settle);if(x)x.settled=true}if(t.dataset.case){let el=$('caseText');el.value=t.dataset.case==='upper'?el.value.toUpperCase():t.dataset.case==='lower'?el.value.toLowerCase():el.value.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())}if(t.dataset.query){$('query').value=t.dataset.query;$('knowledgeForm').requestSubmit()}if(['delE','delK','delT','settle'].some(k=>t.dataset[k]))persist()});document.addEventListener('change',e=>{if(e.target.dataset.check){let x=tasks.find(x=>x.id==e.target.dataset.check);if(x)x.done=e.target.checked;persist()}});
$('csv').onclick=()=>{let rows=[['Type','Description','Category','Date','Amount'],...expenses.map(x=>[x.type,x.note,x.category,x.date,x.amount])],csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='transactions.csv';a.click()};
let calc='0';$('keys').onclick=e=>{if(e.target.tagName!=='BUTTON')return;let v=e.target.textContent;if(v==='Clear')calc='0';else if(v==='='){try{let s=calc.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');if(!/^[0-9+*/.() -]+$/.test(s))throw 0;calc=String(Function('return ('+s+')')())}catch{calc='Error'}}else calc=calc==='0'?v:calc+v;$('calcDisplay').value=calc};
$('pctBtn').onclick=()=>$('pctResult').textContent=cash(+$('pct').value*+$('pctOf').value/100);$('gstBtn').onclick=()=>{let a=+$('gstAmount').value,g=a*+$('gstRate').value/100;$('gstResult').textContent=`GST ${cash(g)} · Total ${cash(a+g)}`};
$('words').oninput=()=>{let s=$('words').value.trim();$('wordCount').textContent=(s?s.split(/\s+/).length:0)+' words · '+$('words').value.length+' characters'};
$('ageBtn').onclick=()=>{let d=new Date($('dob').value);if(isNaN(d))return $('ageResult').textContent='Select date of birth';let n=new Date(),y=n.getFullYear()-d.getFullYear();if(n.getMonth()<d.getMonth()||(n.getMonth()===d.getMonth()&&n.getDate()<d.getDate()))y--;$('ageResult').textContent=`Age: ${y} years`};
$('qrBtn').onclick=()=>{let q=$('qrText').value.trim();$('qrResult').innerHTML=q?`<img alt="QR code" width="160" src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(q)}">`:''};
$('compress').onclick=()=>{let f=$('imageFile').files[0];if(!f)return alert('Choose an image');let r=new FileReader();r.onload=()=>{let im=new Image();im.onload=()=>{let c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);c.toBlob(b=>{let a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='compressed.jpg';a.click();$('compressStatus').textContent=`New size: ${(b.size/1024).toFixed(1)} KB`},'image/jpeg',+$('quality').value/100)};im.src=r.result};r.readAsDataURL(f)};
$('imagePdf').onclick=()=>{let f=$('toPdf').files[0];if(!f)return alert('Choose an image');let w=window.open('','_blank'),u=URL.createObjectURL(f);if(!w)return alert('Allow pop-ups');w.document.write(`<img style="max-width:100%" src="${u}" onload="setTimeout(()=>print(),400)">`)};
$('knowledgeForm').onsubmit=async e=>{e.preventDefault();let q=$('query').value.trim(),out=$('results');out.innerHTML='<article class="panel">Searching…</article>';try{let r=await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(q.replace(/\s+/g,'_')));if(!r.ok)throw 0;let d=await r.json();out.innerHTML=`<article class="panel"><h2>${esc(d.title||q)}</h2><p class="summary">${esc(d.extract||'No summary available for this exact topic.')}</p><a target="_blank" href="${esc(d.content_urls?.desktop?.page||'https://en.wikipedia.org/wiki/Special:Search?search='+encodeURIComponent(q))}">Read full article ↗</a></article>${resourceLinks(q)}`}catch{out.innerHTML=resourceLinks(q)}};
function resourceLinks(q){return `<article class="panel"><h2>More learning resources</h2><a class="resource" target="_blank" href="https://www.youtube.com/results?search_query=${encodeURIComponent(q)}">▶ YouTube videos about ${esc(q)} ↗</a><a class="resource" target="_blank" href="https://www.google.com/search?q=${encodeURIComponent(q+' notes PDF')}">▧ Notes & PDFs ↗</a><a class="resource" target="_blank" href="https://www.google.com/search?q=${encodeURIComponent(q)}">⌕ Web articles ↗</a></article>`}
render();

// DailyNest calculator upgrades: currency, units, SIP and OCR-to-Word.
$('khataForm').onsubmit=e=>{e.preventDefault();const amount=Number($('kamount').value);if(!Number.isFinite(amount)||amount<=0){$('kamount').setCustomValidity('Amount 0 se bada hona chahiye.');$('kamount').reportValidity();$('kamount').setCustomValidity('');return;}khata.push({id:Date.now(),name:$('person').value,amount,type:$('ktype').value,date:$('kdate').value,note:$('knote').value,settled:false});e.target.reset();$('kdate').value=today;persist()};
$('imageWord').onclick=async()=>{const file=$('toWord').files[0],status=$('wordStatus'),area=$('ocrText');if(!file)return alert('Pehle image select karein.');status.textContent='OCR engine load ho raha hai…';$('imageWord').disabled=true;try{if(!window.Tesseract){await new Promise((resolve,reject)=>{const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';sc.onload=resolve;sc.onerror=reject;document.head.appendChild(sc);});}const result=await Tesseract.recognize(file,'eng',{logger:m=>{if(m.status==='recognizing text')status.textContent=`Text read ho raha hai… ${Math.round((m.progress||0)*100)}%`;}});const textOut=(result.data.text||'').trim();area.value=textOut;if(!textOut)throw Error('Image se text nahi mila.');const html='<!doctype html><html><head><meta charset="utf-8"></head><body><h2>DailyNest OCR Text</h2><pre style="white-space:pre-wrap;font-family:Calibri,Arial">'+textOut.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))+'</pre></body></html>';const blob=new Blob([html],{type:'application/msword'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=(file.name.replace(/\.[^.]+$/,'')||'image-text')+'.doc';a.click();URL.revokeObjectURL(url);status.textContent='Text extract ho gaya aur Word-compatible .doc file download hui. Please spelling/layout check kar lein.';}catch(err){console.error(err);status.textContent='OCR complete nahi hua. Internet check karein aur clear printed-text image try karein.';}finally{$('imageWord').disabled=false;}};

// DailyNest home dashboard: live summary, rule-based assistant and optional browser voice control.
function updateHomeSnapshot() {
  const month = new Date().toISOString().slice(0, 7);
  const monthSpent = expenses.filter(x => x.type === 'expense' && String(x.date || '').startsWith(month)).reduce((sum, x) => sum + Number(x.amount || 0), 0);
  const pendingTasks = tasks.filter(x => !x.done);
  const dueToday = pendingTasks.filter(x => x.date === today);
  if ($('homePendingTasks')) $('homePendingTasks').textContent = String(pendingTasks.length);
  if ($('homeDueToday')) $('homeDueToday').textContent = String(dueToday.length);
  if ($('homeMonthlySpent')) $('homeMonthlySpent').textContent = cash(monthSpent);
  if ($('snapshotDate')) $('snapshotDate').textContent = new Date().toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'});
  const name = activeUser?.displayName?.trim().split(/\s+/)[0];
  const welcome = document.querySelector('.welcome-banner h1');
  if (welcome && name) welcome.textContent = `Welcome to DailyNest, ${name} 👋`;
}
const assistantReply = message => { if ($('assistantReply')) $('assistantReply').textContent = message; };
function assistantAnswer(raw) {
  const q = String(raw || '').trim().toLowerCase();
  if (!q) return 'Apna sawal type ya bolkar poochiye.';
  const month = new Date().toISOString().slice(0, 7);
  const monthExpenses = expenses.filter(x => x.type === 'expense' && String(x.date || '').startsWith(month));
  const monthIncome = expenses.filter(x => x.type === 'income' && String(x.date || '').startsWith(month));
  const spent = monthExpenses.reduce((sum, x) => sum + Number(x.amount || 0), 0);
  const income = monthIncome.reduce((sum, x) => sum + Number(x.amount || 0), 0);
  const pending = tasks.filter(x => !x.done);
  const due = pending.filter(x => x.date === today);
  const pendingKhata = khata.filter(x => !x.settled && x.type === 'receive').reduce((sum, x) => sum + Number(x.amount || 0), 0);
  if (/pending|baaki|kitne task|kitne kaam|tasks?/.test(q)) return `Aapke ${pending.length} tasks pending hain. ${due.length} task aaj due hain.`;
  if (/khata|lene|vasool|pending payment/.test(q)) return `Aapke Digital Khata mein ${cash(pendingKhata)} pending receive entries hain.`;
  if (/kharch|expense|spent|spending/.test(q)) return `Is month aapne ${cash(spent)} kharch kiye hain. Total ${monthExpenses.length} expense entries hain.`;
  if (/income|kamai|aamdani/.test(q)) return `Is month aapki recorded income ${cash(income)} hai.`;
  if (/budget/.test(q)) return budget > 0 ? `Aapka monthly budget ${cash(budget)} hai. Is month ${cash(spent)} kharch hue aur ${cash(budget - spent)} budget remaining hai.` : 'Aapne abhi monthly budget set nahi kiya hai. Budget section mein jaakar set kar sakte hain.';
  if (/saving|bachat|goal/.test(q)) return goal ? `Aapka ${goal.name} savings goal hai. ${cash(goal.saved)} of ${cash(goal.target)} save ho chuke hain.` : 'Abhi koi savings goal set nahi hai. Budget & Savings section mein goal add karein.';
  if (/aaj|today|reminder|due/.test(q)) return `Aaj ${due.length} pending tasks due hain aur total ${pending.length} tasks abhi pending hain.`;
  if (/expense manager|kharcha add|add expense/.test(q)) { nav('expenses'); return 'Expense Manager khol diya hai. Yahan apna naya income ya expense record kar sakte hain.'; }
  if (/open tasks|task kholo|tasks kholo/.test(q)) { nav('tasks'); return 'Tasks & Notes khol diya hai.'; }
  if (/calculator|hisab/.test(q)) { nav('calculator'); return 'Smart Calculator khol diya hai.'; }
  if (/study|padhai|knowledge/.test(q)) { nav('knowledge'); return 'Knowledge Search khol diya hai. Study resources yahan milenge.'; }
  return 'Main abhi aapke DailyNest expenses, income, budget, savings, Khata aur tasks ke data par jawab de sakta hoon. Aap pooch sakte hain: “Is month kitna kharch hua?”, “Kitne tasks pending hain?” ya “Mera budget kitna bacha hai?”';
}
$('assistantForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const input = $('assistantQuestion');
  assistantReply(assistantAnswer(input.value));
  input.value = '';
});
$('voiceBtn')?.addEventListener('click', () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) { $('voiceStatus').textContent = 'Is browser mein voice recognition available nahi hai. Chrome ya Edge mein try karein.'; return; }
  const recognition = new SpeechRecognition();
  recognition.lang = 'hi-IN';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  $('voiceStatus').textContent = 'Sun raha hoon… Ab apna command boliye.';
  $('voiceBtn').disabled = true;
  recognition.onresult = event => {
    const spoken = event.results?.[0]?.[0]?.transcript || '';
    $('assistantQuestion').value = spoken;
    const answer = assistantAnswer(spoken);
    assistantReply(answer);
    $('voiceStatus').textContent = `Aapne kaha: “${spoken}”`;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(answer);
      utterance.lang = /[\u0900-\u097F]/.test(answer) ? 'hi-IN' : 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };
  recognition.onerror = event => { $('voiceStatus').textContent = event.error === 'not-allowed' ? 'Microphone permission allow karein, phir dobara try karein.' : 'Voice input nahi mil paya. Dobara try karein.'; };
  recognition.onend = () => { $('voiceBtn').disabled = false; };
  recognition.start();
});
document.addEventListener('click', e => {
  const coming = e.target.closest('[data-coming]');
  if (coming) {
    e.preventDefault();
    assistantReply(`${coming.dataset.coming} DailyNest ke approved roadmap mein hai. Is module ko agle development phases mein implement karenge.`);
    $('assistantReply')?.scrollIntoView({behavior:'smooth', block:'nearest'});
  }
});


// Government Document & Service Directory: direct links to official public portals.
const governmentServices = [
  {name:'Aadhaar – UIDAI',category:'identity',description:'Aadhaar enrolment information, download, update, status and other resident services.',url:'https://uidai.gov.in/en/aadhaar-online-services',tag:'Central Government'},
  {name:'PAN Card / Instant e-PAN',category:'identity',description:'Apply for eligible instant e-PAN services and access Income Tax e-Filing services.',url:'https://www.incometax.gov.in/iec/foportal/',tag:'Income Tax Department'},
  {name:'Voter ID – Voters’ Services Portal',category:'identity',description:'Electoral registration, corrections, voter services and application tracking.',url:'https://voters.eci.gov.in/',tag:'Election Commission of India'},
  {name:'Passport Seva',category:'identity',description:'Passport application, appointment, re-issue and application status services.',url:'https://www.passportindia.gov.in/',tag:'Ministry of External Affairs'},
  {name:'DigiLocker',category:'identity',description:'Access and share eligible issued digital documents from participating issuers.',url:'https://www.digilocker.gov.in/',tag:'Digital India'},
  {name:'Driving Licence – Sarathi',category:'transport',description:'Learner licence, driving licence services, renewals and application status where available.',url:'https://sarathi.parivahan.gov.in/',tag:'Parivahan Sewa'},
  {name:'Vehicle Services – Vahan',category:'transport',description:'Vehicle registration and related transport services.',url:'https://vahan.parivahan.gov.in/',tag:'Parivahan Sewa'},
  {name:'MP MY WALLET – Citizen Documents',category:'certificates',description:'Madhya Pradesh citizen document wallet with connected civil registration and municipal records; availability depends on issuer integration.',url:'https://mplocker.enagarpalika.mp.gov.in/',tag:'Government of Madhya Pradesh'},
  {name:'National Food Security Portal – Ration Card',category:'welfare',description:'Find public distribution system and ration-related information; state services may be linked separately.',url:'https://nfsa.gov.in/portal/',tag:'Department of Food & Public Distribution'},
  {name:'e-Shram',category:'welfare',description:'Unorganised workers’ registration and related services.',url:'https://eshram.gov.in/',tag:'Ministry of Labour & Employment'},
  {name:'Ayushman Bharat PM-JAY',category:'welfare',description:'Official information and beneficiary services for the national health assurance scheme.',url:'https://pmjay.gov.in/',tag:'National Health Authority'},
  {name:'India Post – Citizen Services',category:'certificates',description:'Access postal services, forms and citizen information.',url:'https://www.indiapost.gov.in/',tag:'Department of Posts'}
];
let activeDocumentFilter = 'all';
function renderGovernmentDocuments() {
  const query = ($('documentSearch')?.value || '').trim().toLowerCase();
  const filtered = governmentServices.filter(item => (activeDocumentFilter === 'all' || item.category === activeDocumentFilter) && `${item.name} ${item.description} ${item.tag}`.toLowerCase().includes(query));
  $('documentCards').innerHTML = filtered.map(item => `<article class="document-card"><div class="document-card-top"><span class="document-icon">${item.category === 'transport' ? '🚘' : item.category === 'welfare' ? '🤝' : item.category === 'certificates' ? '📄' : '🪪'}</span><span class="official-pill">Official portal</span></div><h2>${esc(item.name)}</h2><p>${esc(item.description)}</p><small>${esc(item.tag)}</small><a href="${item.url}" target="_blank" rel="noopener noreferrer">Open official website <span aria-hidden="true">↗</span></a></article>`).join('');
  $('documentCount').textContent = `${filtered.length} ${filtered.length === 1 ? 'service' : 'services'} shown`;
  $('documentEmpty').hidden = filtered.length !== 0;
}
$('documentSearch')?.addEventListener('input', renderGovernmentDocuments);
document.querySelectorAll('[data-doc-filter]').forEach(button => button.addEventListener('click', () => {
  activeDocumentFilter = button.dataset.docFilter;
  document.querySelectorAll('[data-doc-filter]').forEach(item => item.classList.toggle('active', item === button));
  
renderGovernmentDocuments();

// DailyNest Daily News: static JSON generated by the scheduled GitHub Actions RSS updater.
let dailyNewsItems = [];
let newsLanguage = 'all';
const newsCategoryNames = {india:'India',world:'World',mp:'Madhya Pradesh',education:'Education',jobs:'Jobs & Careers',technology:'Technology',business:'Business & Finance',sports:'Sports'};
function safeNewsUrl(value) { try { const u = new URL(value); return u.protocol === 'https:' ? u.href : ''; } catch { return ''; } }
function newsDate(value) { if (!value) return 'Date unavailable'; const d = new Date(value); return Number.isNaN(d.getTime()) ? 'Date unavailable' : d.toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}); }
function newsCard(item, compact = false) {
  const url = safeNewsUrl(item.url); if (!url) return '';
  const title = esc(item.title || 'Untitled headline');
  const source = esc(item.source || 'News source');
  const category = esc(newsCategoryNames[item.category] || 'Latest');
  const language = item.language === 'hi' ? 'हिन्दी' : 'English';
  if (compact) return `<a class="home-news-item" href="${url}" target="_blank" rel="noopener noreferrer"><strong>${title}</strong><small>${source} · ${category}</small></a>`;
  return `<article class="panel news-card"><div class="news-card-top"><span class="news-category">${category}</span><span class="news-language">${language}</span></div><h2>${title}</h2><div class="news-card-meta"><span>${source}</span><span>·</span><time datetime="${esc(item.published || '')}">${esc(newsDate(item.published))}</time></div><a href="${url}" target="_blank" rel="noopener noreferrer">Read full news ↗</a></article>`;
}
function filteredDailyNews() {
  const category = $('newsCategory')?.value || 'all';
  const language = $('newsLanguage')?.value || 'all';
  const query = ($('newsSearch')?.value || '').trim().toLowerCase();
  return dailyNewsItems.filter(item => (category === 'all' || item.category === category) && (language === 'all' || item.language === language) && (!query || `${item.title} ${item.source} ${item.category}`.toLowerCase().includes(query)));
}
function renderDailyNews() {
  const items = filteredDailyNews();
  if ($('newsCards')) $('newsCards').innerHTML = items.length ? items.map(item => newsCard(item)).join('') : '<article class="panel news-empty">No matching headlines right now. Try another category or refresh later.</article>';
  if ($('newsCount')) $('newsCount').textContent = `${items.length} ${items.length === 1 ? 'headline' : 'headlines'}`;
  if ($('homeNewsList')) $('homeNewsList').innerHTML = dailyNewsItems.slice(0,3).map(item => newsCard(item,true)).join('') || '<p class="muted">Latest headlines will appear after the first news update.</p>';
}
async function loadDailyNews() {
  const refresh = $('refreshNews');
  if (refresh) refresh.disabled = true;
  if ($('newsUpdated')) $('newsUpdated').textContent = 'Checking for the latest update…';
  try {
    const response = await fetch(`./news.json?updated=${Date.now()}`, {cache:'no-store'});
    if (!response.ok) throw new Error(`News feed HTTP ${response.status}`);
    const data = await response.json();
    dailyNewsItems = Array.isArray(data.items) ? data.items.filter(item => item && item.title && safeNewsUrl(item.url)) : [];
    if ($('newsUpdated')) $('newsUpdated').textContent = data.generatedAt ? `Last updated: ${newsDate(data.generatedAt)} · Updates run automatically twice daily` : 'Waiting for the first automatic news update.';
    renderDailyNews();
  } catch (error) {
    console.warn('DailyNest news feed unavailable:', error);
    if ($('newsUpdated')) $('newsUpdated').textContent = 'News feed is temporarily unavailable. Please try again later.';
    if ($('newsCards')) $('newsCards').innerHTML = '<article class="panel news-empty">Could not load news right now. Check your internet connection and try again.</article>';
  } finally { if (refresh) refresh.disabled = false; }
}
['newsSearch','newsCategory','newsLanguage'].forEach(id => $(id)?.addEventListener(id === 'newsSearch' ? 'input' : 'change', renderDailyNews));
$('refreshNews')?.addEventListener('click', loadDailyNews);
loadDailyNews();

}));
renderGovernmentDocuments();
