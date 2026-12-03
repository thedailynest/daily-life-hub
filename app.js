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
    const accessSnap = await getDoc(doc(db, 'publicSettings', 'userAccess', 'members', user.uid));
    if (accessSnap.exists() && accessSnap.data().blocked === true && !dnIsOwnerUser(user)) {
      authMsg('Your DailyNest access is temporarily blocked. Contact help.dailynest@gmail.com.');
      await signOut(auth);
      return;
    }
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
    try { const publicCfg = await getDoc(doc(db, 'publicSettings', 'siteControls')); if (publicCfg.exists()) { const cfg = publicCfg.data(); const notice = $('publicSiteNotice'); if (notice && (cfg.maintenance || cfg.announcement)) { notice.hidden = false; notice.textContent = `${cfg.maintenance ? 'Maintenance mode is active. Some services may be temporarily unavailable. ' : ''}${cfg.announcement || ''}`; } } } catch (noticeError) { console.warn('Public notice unavailable', noticeError); }
    renderProfile(user);
    render();
    if (typeof dnRenderFeatureDirectory === 'function') dnRenderFeatureDirectory();
    showWorkspace();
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
  return { expenses, khata, tasks, budget, goal, dailynestExtra: (typeof dnExtra !== 'undefined' ? dnExtra : {}) };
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
    // Publish backup metadata only (never the user's backup payload) for the owner dashboard.
    try {
      await setDoc(doc(db, 'publicSettings', 'backupStatus', 'users', cloudUserId), {
        uid: cloudUserId, lastBackupAt: now, backupType: 'daily', schemaVersion: 1
      });
      setAutoBackupStatus(`Automatic cloud backup saved · ${readableDate(now)}.`);
    } catch (metadataError) {
      console.warn('Backup saved, but owner dashboard metadata could not be updated:', metadataError);
      setAutoBackupStatus(`Automatic cloud backup saved · ${readableDate(now)}. Owner dashboard report needs updated Firestore Rules.`);
    }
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
      data = { expenses: Array.isArray(d.expenses) ? d.expenses : [], khata: Array.isArray(d.khata) ? d.khata : [], tasks: Array.isArray(d.tasks) ? d.tasks : [], budget: Number(d.budget || 0), goal: d.goal || null, ...(d.dailynestExtra && typeof d.dailynestExtra === 'object' ? { dailynestExtra: d.dailynestExtra } : {}) };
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
    const restored = { expenses: d.expenses, khata: d.khata, tasks: d.tasks, budget: Number(d.budget), goal: d.goal, ...(d.dailynestExtra && typeof d.dailynestExtra === 'object' ? { dailynestExtra: d.dailynestExtra } : {}), updatedAt: new Date().toISOString() };
    await setDoc(doc(db, 'users', cloudUserId, 'appData', 'main'), restored, { merge: true });
    expenses = d.expenses; khata = d.khata; tasks = d.tasks; budget = Number(d.budget); goal = d.goal; if (d.dailynestExtra && typeof dnExtra !== 'undefined') { Object.keys(dnExtra).forEach(k => dnExtra[k] = Array.isArray(d.dailynestExtra[k]) ? d.dailynestExtra[k] : []); }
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
$('date').textContent=new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});['txDate','kdate'].forEach(x=>$(x).value=today);
function nav(id){document.querySelectorAll('.view').forEach(x=>x.classList.toggle('active',x.id===id));document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x.dataset.view===id));$('page').textContent=document.querySelector(`[data-view="${id}"]`)?.textContent.trim()||id;$('sidebar').classList.remove('open');window.scrollTo(0,0)}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>nav(b.dataset.view));document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>nav(b.dataset.go));$('menu').onclick=()=>$('sidebar').classList.toggle('open');
function render(){let m= today.slice(0,7),r=expenses.filter(x=>x.date.startsWith(m)),inc=r.filter(x=>x.type==='income').reduce((a,x)=>a+x.amount,0),out=r.filter(x=>x.type==='expense').reduce((a,x)=>a+x.amount,0);$('balance').textContent=cash(inc-out);$('income').textContent=cash(inc);$('spent').textContent=cash(out);$('pending').textContent=cash(khata.filter(x=>!x.settled&&x.type==='receive').reduce((a,x)=>a+x.amount,0));$('recent').innerHTML=expenses.slice(-5).reverse().map(x=>`<p>${esc(x.note||x.category)} — ${cash(x.amount)}</p>`).join('')||'No transactions yet.';
$('expenseRows').innerHTML=expenses.length?expenses.slice().reverse().map(x=>`<tr><td>${esc(x.note||x.category)}</td><td>${esc(x.category)}</td><td>${x.date}</td><td>${x.type}</td><td>${cash(x.amount)}</td><td><button class="delete" data-del-e="${x.id}">Delete</button></td></tr>`).join(''):'<tr><td colspan="6" class="empty">No entries yet.</td></tr>';
$('khataRows').innerHTML=khata.map(x=>`<tr><td>${esc(x.name)}</td><td>${esc(x.note)}</td><td>${x.date}</td><td>${x.type}</td><td>${cash(x.amount)}</td><td>${x.settled?'Settled':'Pending'}</td><td>${x.settled?'':`<button class="settle" data-settle="${x.id}">Settle</button>`}<button class="delete" data-del-k="${x.id}">Delete</button></td></tr>`).join('')||'<tr><td colspan="7" class="empty">No khata records yet.</td></tr>';
$('budgetAmount').value=budget||'';$('budgetStatus').textContent=`Spent this month: ${cash(out)} / ${cash(budget)} · ${budget?cash(budget-out)+' remaining':'Set a budget'}`;$('progress').style.width=(budget?Math.min(100,out/budget*100):0)+'%';$('goalStatus').innerHTML=goal?`${esc(goal.name)}: ${cash(goal.saved)} saved of ${cash(goal.target)}`:'No savings goal added.';
$('taskList').innerHTML=tasks.map(x=>`<p><label style="display:flex;flex-direction:row;align-items:center"><input type="checkbox" data-check="${x.id}" ${x.done?'checked':''}><span style="${x.done?'text-decoration:line-through':''}">${esc(x.title)} · ${x.type} ${x.date||''}</span><button class="delete" data-del-t="${x.id}">Delete</button></label></p>`).join('')||'Nothing here yet.'}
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

// ===== DailyNest expansion: Student Zone + additional productivity features =====
const DN_OWNER_EMAIL = 'dailynest.owner@gmail.com';
function dnIsOwnerUser(user = activeUser) { return !!user && String(user.email || '').toLowerCase() === DN_OWNER_EMAIL; }
let dnExtra = {
  upi: [], shopping: [], categoryBudgets: [], bills: [], study: [], exams: [], attendance: [], scholarships: [], lectures: []
};
let dnVacancySites = [];
let dnCurrentLecture = null;
function dnSaveExtra() {
  Object.keys(dnExtra).forEach(k => save('extra_'+k, dnExtra[k]));
  if (cloudReady && cloudUserId) {
    const ref = doc(db, 'users', cloudUserId, 'appData', 'main');
    cloudSaveQueue = cloudSaveQueue.then(() => setDoc(ref, { dailynestExtra: dnExtra, updatedAt: new Date().toISOString() }, { merge: true }))
      .catch(err => { console.error('Extra feature cloud save failed', err); alert('Data device par save hai, lekin cloud sync nahi hua. Firebase Rules check karein.'); });
  }
  dnRenderExtra();
}
async function dnLoadVacancySites() {
  try {
    const snap = await getDoc(doc(db, 'publicSettings', 'studentVacancySites'));
    dnVacancySites = snap.exists() && Array.isArray(snap.data().sites) ? snap.data().sites : [];
  } catch (err) {
    console.warn('Vacancy directory could not load:', err);
    dnVacancySites = [];
    $('vacancyList').innerHTML = '<article class="panel">Vacancy links load nahi hue. Firebase Rules publish hain ya nahi, check karein.</article>';
  }
  dnRenderVacancies();
}
function dnIsOwner() { return dnIsOwnerUser(activeUser); }
function dnUpdateOwnerVisibility(user = activeUser) {
  const allowed = dnIsOwnerUser(user) && user.emailVerified === true;
  ['ownerNav', 'ownerNavLabel', 'ownerTopNav'].forEach(id => {
    const el = $(id);
    if (el) el.hidden = !allowed;
  });
  return allowed;
}
function dnRenderVacancies() {
  const groups = ['Government Jobs','Private Jobs','Internships','Results & Admit Cards','Scholarships'];
  $('vacancyList').innerHTML = dnVacancySites.length ? groups.map(group => {
    const rows = dnVacancySites.filter(x => x.category === group && x.active !== false);
    return rows.length ? `<article class="panel"><h2>${esc(group)}</h2>${rows.map(x => `<a class="resource" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer"><strong>${esc(x.title)}</strong><br><span class="muted">${esc(x.description||'Open official website')}</span> ↗</a>`).join('')}</article>` : '';
  }).join('') || '<article class="panel">Abhi koi active vacancy website add nahi hai.</article>' : '<article class="panel">Abhi owner ne website links add nahi kiye hain.</article>';
  const ownerAllowed = dnUpdateOwnerVisibility();
  if (ownerAllowed) dnRenderOwnerVacancies();
}
function dnRenderOwnerVacancies() {
  if (!$('ownerVacancyRows')) return;
  $('ownerVacancyRows').innerHTML = dnVacancySites.length ? dnVacancySites.map((x,i)=>`<div class="resource"><strong>${esc(x.title)}</strong> · ${esc(x.category)} · ${x.active===false?'Inactive':'Active'}<br><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.url)}</a><div class="inline" style="margin-top:8px"><button class="secondary" data-vac-edit="${i}">Edit</button><button class="secondary" data-vac-toggle="${i}">${x.active===false?'Activate':'Deactivate'}</button><button class="delete" data-vac-delete="${i}">Delete</button></div></div>`).join('') : 'No website links added yet.';
}
function dnRenderExtra() {
  // Person-wise khata view
  const people = [...new Set(khata.map(x=>x.name).filter(Boolean))].sort();
  const selected = $('khataPersonFilter').value;
  $('khataPersonFilter').innerHTML = '<option value="">All people</option>' + people.map(n=>`<option value="${esc(n)}" ${selected===n?'selected':''}>${esc(n)}</option>`).join('');
  const kh = khata.filter(x=>!selected || x.name===selected);
  $('khataPersonRows').innerHTML = kh.length ? kh.map(x=>`<tr><td>${esc(x.name)}</td><td>${esc(x.date)}</td><td>${esc(x.note||'')}</td><td>${x.type==='receive'?'They owe me':'I owe them'}</td><td>${cash(x.amount)}</td><td>${x.settled?'Settled':'Pending'}</td></tr>`).join('') : '<tr><td colspan="6" class="empty">No records found.</td></tr>';
  const receive=kh.filter(x=>x.type==='receive'&&!x.settled).reduce((s,x)=>s+x.amount,0), pay=kh.filter(x=>x.type==='pay'&&!x.settled).reduce((s,x)=>s+x.amount,0);
  $('khataPersonSummary').innerHTML = `<article><small>Pending to receive</small><strong>${cash(receive)}</strong></article><article><small>Pending to pay</small><strong>${cash(pay)}</strong></article>`;
  // UPI tracker
  $('upiRows').innerHTML = dnExtra.upi.length ? dnExtra.upi.slice().reverse().map(x=>`<tr><td>${esc(x.date)}</td><td>${esc(x.person)}</td><td>${x.type==='income'?'Received':'Paid'}</td><td>${cash(x.amount)}</td><td>${esc(x.ref||'—')}</td><td>${esc(x.status)}</td><td><button class="delete" data-upi-delete="${x.id}">Delete</button></td></tr>`).join('') : '<tr><td colspan="7" class="empty">No UPI transactions yet.</td></tr>';
  // Smart shopping: group product names case-insensitively and compare entered store prices.
  const shopGroups = new Map();
  dnExtra.shopping.forEach(x => { const key=String(x.name||'').trim().toLowerCase(); if(!key)return; if(!shopGroups.has(key))shopGroups.set(key,[]); shopGroups.get(key).push(x); });
  const allShopGroups=[...shopGroups.values()];
  const allPrices=dnExtra.shopping.map(x=>Number(x.price)).filter(x=>Number.isFinite(x)&&x>0);
  const lowestOverall=allPrices.length?Math.min(...allPrices):null;
  const savings=allShopGroups.reduce((sum,items)=>{const ps=items.map(x=>Number(x.price)).filter(x=>x>0);return sum+(ps.length>1?Math.max(...ps)-Math.min(...ps):0);},0);
  if($('shopProductCount')) $('shopProductCount').textContent=String(allShopGroups.length);
  if($('shopEntryCount')) $('shopEntryCount').textContent=String(dnExtra.shopping.length);
  if($('shopLowest')) $('shopLowest').textContent=lowestOverall===null?'—':cash(lowestOverall);
  if($('shopSaving')) $('shopSaving').textContent=savings?cash(savings):'—';
  const shopQuery=($('shopSearch')?.value||'').trim().toLowerCase();
  const visibleShopGroups=allShopGroups.filter(items=>String(items[0].name||'').toLowerCase().includes(shopQuery));
  if($('shopResultCount')) $('shopResultCount').textContent=`${visibleShopGroups.length} product${visibleShopGroups.length===1?'':'s'}`;
  $('shoppingRows').innerHTML=visibleShopGroups.length?visibleShopGroups.map(items=>{const sorted=items.slice().sort((a,b)=>Number(a.price)-Number(b.price));const min=Number(sorted[0].price),max=Math.max(...sorted.map(x=>Number(x.price)||0));return `<div class="resource shop-product"><div class="panel-head"><strong>${esc(items[0].name)}</strong><span class="detail-ok">Lowest: ${cash(min)}</span></div><p class="muted">${items.length} store price${items.length===1?'':'s'} saved${items.length>1?` · Difference: ${cash(max-min)}`:''}</p><div class="shop-price-list">${sorted.map((x,i)=>`<div class="shop-price-row"><div><strong>${esc(x.store)}</strong>${/^https?:\/\//i.test(String(x.url||''))?`<br><a target="_blank" rel="noopener noreferrer" href="${esc(x.url)}">View product ↗</a>`:''}</div><div class="shop-price-value">${cash(x.price)}${i===0?'<small class="detail-ok">Best entered price</small>':''}</div><button class="delete" data-shop-delete="${x.id}" aria-label="Delete price from ${esc(x.store)}">Delete</button></div>`).join('')}</div></div>`}).join(''):'<p class="muted">'+(dnExtra.shopping.length?'No matching products.':'No products added yet. Add your first product price above.')+'</p>';
  const cbMonth=today.slice(0,7); $('categoryBudgetRows').innerHTML=dnExtra.categoryBudgets.length?dnExtra.categoryBudgets.map(x=>{const spent=expenses.filter(e=>e.type==='expense'&&e.category===x.category&&String(e.date||'').startsWith(cbMonth)).reduce((s,e)=>s+Number(e.amount||0),0),pct=x.limit?Math.min(100,spent/x.limit*100):0;return `<div class="resource"><strong>${esc(x.category)}</strong> · ${cash(spent)} / ${cash(x.limit)} <div class="progress"><span style="width:${pct}%"></span></div><small>${spent>x.limit?'Limit exceeded by '+cash(spent-x.limit):cash(x.limit-spent)+' remaining'}</small> <button class="delete" data-catbudget-delete="${x.id}">Delete</button></div>`}).join(''):'No category limits set.';
  $('billRows').innerHTML = dnExtra.bills.length ? dnExtra.bills.slice().sort((a,b)=>a.due.localeCompare(b.due)).map(x=>`<div class="resource"><strong>${esc(x.name)}</strong> · ${cash(x.amount)} · Due ${esc(x.due)} · ${esc(x.category)} <button class="delete" data-bill-delete="${x.id}">Delete</button></div>`).join('') : 'No reminders added.';
  // Financial report
  const month=$('reportMonth').value || new Date().toISOString().slice(0,7), monthExpenses=expenses.filter(x=>String(x.date||'').startsWith(month));
  const income=monthExpenses.filter(x=>x.type==='income').reduce((s,x)=>s+Number(x.amount||0),0), spend=monthExpenses.filter(x=>x.type==='expense').reduce((s,x)=>s+Number(x.amount||0),0);
  $('reportSummary').innerHTML=`<article><small>Income</small><strong>${cash(income)}</strong></article><article><small>Expenses</small><strong>${cash(spend)}</strong></article><article><small>Net</small><strong>${cash(income-spend)}</strong></article>`;
  const cats={}; monthExpenses.filter(x=>x.type==='expense').forEach(x=>cats[x.category||'Other']=(cats[x.category||'Other']||0)+Number(x.amount||0));
  $('reportCategories').innerHTML=Object.entries(cats).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<p>${esc(k)}: <strong>${cash(v)}</strong></p>`).join('') || '<p class="muted">No expense data for this month.</p>';
  // Student dashboard and feature lists
  $('studentTaskCount').textContent=dnExtra.study.filter(x=>!x.done).length;
  $('studentExamCount').textContent=dnExtra.exams.filter(x=>x.date>=new Date().toISOString().slice(0,10)).length;
  const held=dnExtra.attendance.reduce((s,x)=>s+Number(x.held||0),0), present=dnExtra.attendance.reduce((s,x)=>s+Number(x.present||0),0);
  $('studentAttendanceRate').textContent=held?`${(present/held*100).toFixed(1)}%`:'—'; $('studentScholarCount').textContent=dnExtra.scholarships.length;
  $('studyRows').innerHTML=dnExtra.study.length?dnExtra.study.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(x=>`<div class="resource"><label style="display:flex;flex-direction:row;align-items:center"><input type="checkbox" data-study-done="${x.id}" ${x.done?'checked':''}><span><strong>${esc(x.subject)} – ${esc(x.topic)}</strong><br>${esc(x.date)} · ${x.duration} min</span><button class="delete" data-study-delete="${x.id}">Delete</button></label></div>`).join(''):'No study plan yet.';
  $('examRows').innerHTML=dnExtra.exams.length?dnExtra.exams.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(x=>`<div class="resource"><strong>${esc(x.name)}</strong> · ${esc(x.date)} · ${x.obtained!==''&&x.total?`${x.obtained}/${x.total} (${(x.obtained/x.total*100).toFixed(1)}%)`:'Result not entered'} <button class="delete" data-exam-delete="${x.id}">Delete</button></div>`).join(''):'No exams added.';
  $('attendanceRows').innerHTML=dnExtra.attendance.length?dnExtra.attendance.map(x=>{const rate=x.held?x.present/x.held*100:0;return `<div class="resource"><strong>${esc(x.subject)}</strong> · ${x.present}/${x.held} classes · ${rate.toFixed(1)}% ${rate<75?`· Need ${Math.max(0,Math.ceil((.75*x.held-x.present)/.25))} consecutive attended classes to reach 75%`:''} <button class="delete" data-att-delete="${x.id}">Delete</button></div>`}).join(''):'No attendance entries.';
  const overall=held?present/held*100:0; $('attendance75').textContent=held?`Overall attendance: ${overall.toFixed(1)}%. ${overall>=75?'You are currently at or above 75%.':`Attend next ${Math.ceil((.75*held-present)/.25)} classes without absence to reach 75%.`}`:'Add subject-wise attendance to calculate 75%.';
  $('scholarRows').innerHTML=dnExtra.scholarships.length?dnExtra.scholarships.map(x=>`<div class="resource"><strong>${esc(x.name)}</strong> · ${esc(x.status)} · Last date: ${esc(x.date||'Not set')}<br>Documents: ${esc(x.docs||'Not listed')} <button class="delete" data-scholar-delete="${x.id}">Delete</button></div>`).join(''):'No scholarship or admission tracker entries.';
  dnRenderVacancies();
}
// Restore extra feature data from existing Firestore document after account data is loaded.
const dnOriginalLoadUserCloudData = loadUserCloudData;
loadUserCloudData = async function(user) {
  await dnOriginalLoadUserCloudData(user);
  // Refresh owner controls immediately after the signed-in profile is established.
  dnUpdateOwnerVisibility(user);
  try {
    const snap=await getDoc(doc(db,'users',user.uid,'appData','main'));
    const data=snap.exists()?snap.data().dailynestExtra:null;
    Object.keys(dnExtra).forEach(k=>{const localValue=get('extra_'+k,[]);dnExtra[k]=Array.isArray(data?.[k])?data[k]:(Array.isArray(localValue)?localValue:[]);save('extra_'+k,dnExtra[k]);});
    dnExtra.upi=Array.isArray(data?.upi)?data.upi:get('extra_upi',[]);
    dnRenderExtra();
    await dnLoadVacancySites();
    // Create today's backup only after all expanded data has been loaded.
    ensureDailyAutoBackup();
    dnCheckDueReminders();
  } catch(err) { console.error('Extra data load issue',err); dnRenderExtra(); }
};
// Free reminder automation: browser notifications are checked while the app is open.
function dnLocalDate(date = new Date()) {
  const y = date.getFullYear(), m = String(date.getMonth()+1).padStart(2,'0'), d = String(date.getDate()).padStart(2,'0');
  return `${y}-${m}-${d}`;
}
function dnCheckDueReminders() {
  if (!activeUser || !('Notification' in window) || Notification.permission !== 'granted') return;
  const now = dnLocalDate();
  const tomorrowDate = new Date(); tomorrowDate.setDate(tomorrowDate.getDate()+1);
  const tomorrow = dnLocalDate(tomorrowDate);
  const candidates = [
    ...dnExtra.bills.filter(x => x.due === now || x.due === tomorrow).map(x => ({id:`bill-${x.id}-${now}`, title:`Bill ${x.due===now?'due today':'due tomorrow'}: ${x.name}`, body:`${x.category || 'Bill'} · ${cash(x.amount)}`})),
    ...dnExtra.study.filter(x => !x.done && x.date === now).map(x => ({id:`study-${x.id}-${now}`, title:`Study plan for today: ${x.subject}`, body:`${x.topic} · ${x.duration || 60} minutes`})),
    ...dnExtra.exams.filter(x => x.date === now || x.date === tomorrow).map(x => ({id:`exam-${x.id}-${now}`, title:`Exam ${x.date===now?'today':'tomorrow'}: ${x.name}`, body:'Open Student Zone to review your exam details.'})),
    ...dnExtra.scholarships.filter(x => x.date === now || x.date === tomorrow).map(x => ({id:`scholarship-${x.id}-${now}`, title:`Deadline ${x.date===now?'today':'tomorrow'}: ${x.name}`, body:'Check the official scholarship/admission website.'}))
  ];
  for (const item of candidates) {
    const key = `dlh_notice_${activeUser.uid}_${item.id}`;
    if (localStorage.getItem(key)) continue;
    try {
      new Notification(item.title, { body:item.body, tag:item.id });
      localStorage.setItem(key, new Date().toISOString());
    } catch (err) { console.warn('Browser notification could not be shown:', err); }
  }
}
$('enableReminderNotifications').addEventListener('click', async () => {
  const status = $('reminderNotificationStatus');
  if (!('Notification' in window)) { status.textContent='This browser does not support notifications. You can still see reminders inside DailyNest.'; return; }
  try {
    const permission = await Notification.requestPermission();
    status.textContent = permission === 'granted' ? 'Notifications enabled. DailyNest will check due reminders while it is open.' : 'Notification permission was not granted. In-app reminders will continue to work.';
    if (permission === 'granted') dnCheckDueReminders();
  } catch (err) { status.textContent='Could not enable notifications in this browser.'; }
});
setInterval(dnCheckDueReminders, 60 * 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) dnCheckDueReminders(); });
window.addEventListener('focus', dnCheckDueReminders);

// Form handlers
$('khataPersonFilter').addEventListener('change',dnRenderExtra);
$('upiDate').value=today; $('studyDate').value=today; $('reportMonth').value=today.slice(0,7); $('calendarDate').value=today;
$('upiForm').addEventListener('submit',e=>{e.preventDefault();const item={id:Date.now(),type:$('upiType').value,amount:Number($('upiAmount').value),person:$('upiPerson').value.trim(),date:$('upiDate').value,ref:$('upiRef').value.trim(),status:$('upiStatus').value};if(item.ref&&dnExtra.upi.some(x=>x.ref&&x.ref===item.ref)){return alert('Duplicate reference number detected. Transaction add nahi hui.');}dnExtra.upi.push(item);e.target.reset();$('upiDate').value=today;dnSaveExtra();});
$('upiImport').onclick=async()=>{const f=$('upiCsv').files[0];if(!f)return alert('CSV file select karein.');const text=await f.text(),lines=text.split(/\r?\n/).filter(Boolean),rows=lines.slice(1);let added=0,dupes=0;for(const line of rows){const c=line.split(',').map(v=>v.trim().replace(/^"|"$/g,''));if(c.length<3)continue;const amount=Number((c[1]||'').replace(/[^0-9.-]/g,''));if(!Number.isFinite(amount)||amount<=0)continue;const ref=c[4]||c[5]||'';if(ref&&dnExtra.upi.some(x=>x.ref===ref)){dupes++;continue;}dnExtra.upi.push({id:Date.now()+added,type:/credit|received|deposit|cr/i.test(c[2]||'')?'income':'expense',amount,person:c[3]||c[2]||'Imported transaction',date:c[0]||today,ref,status:'Imported – verify'});added++;}dnSaveExtra();$('upiImportStatus').textContent=`${added} imported; ${dupes} duplicate references skipped. Please verify imported columns and values.`;};
$('upiExport').onclick=()=>dnDownloadCsv('dailynest-upi.csv',[['Date','Person','Type','Amount','Reference','Status'],...dnExtra.upi.map(x=>[x.date,x.person,x.type,x.amount,x.ref,x.status])]);
$('categoryBudgetForm').addEventListener('submit',e=>{e.preventDefault();const category=$('categoryBudgetName').value,limit=Number($('categoryBudgetLimit').value),old=dnExtra.categoryBudgets.find(x=>x.category===category);if(old)old.limit=limit;else dnExtra.categoryBudgets.push({id:Date.now(),category,limit});e.target.reset();dnSaveExtra();});
$('shoppingForm').addEventListener('submit',e=>{e.preventDefault();const name=$('shopName').value.trim(),store=$('shopStore').value.trim(),price=Number($('shopPrice').value),url=$('shopUrl').value.trim();if(!name||!store||!Number.isFinite(price)||price<=0)return alert('Product, store aur valid price enter karein.');if(url&&!/^https?:\/\//i.test(url))return alert('Product link https:// se start hona chahiye.');dnExtra.shopping.push({id:Date.now(),name,store,price,url});e.target.reset();dnSaveExtra();});
$('shopSearch')?.addEventListener('input',dnRenderExtra);
$('billForm').addEventListener('submit',e=>{e.preventDefault();dnExtra.bills.push({id:Date.now(),name:$('billName').value.trim(),amount:Number($('billAmount').value||0),due:$('billDue').value,category:$('billCategory').value});e.target.reset();dnSaveExtra();});
$('studyForm').addEventListener('submit',e=>{e.preventDefault();dnExtra.study.push({id:Date.now(),subject:$('studySubject').value.trim(),topic:$('studyTopic').value.trim(),date:$('studyDate').value,duration:Number($('studyDuration').value||60),done:false});e.target.reset();$('studyDate').value=today;dnSaveExtra();});
$('examForm').addEventListener('submit',e=>{e.preventDefault();const total=$('examTotal').value,obt=$('examObtained').value;if(total&&obt&&Number(obt)>Number(total))return alert('Obtained marks total marks se zyada nahi ho sakte.');dnExtra.exams.push({id:Date.now(),name:$('examName').value.trim(),date:$('examDate').value,total:total?Number(total):'',obtained:obt?Number(obt):''});e.target.reset();dnSaveExtra();});
$('attendanceForm').addEventListener('submit',e=>{e.preventDefault();const held=Number($('attHeld').value),present=Number($('attPresent').value);if(present>held)return alert('Attended classes, classes held se zyada nahi ho sakti.');const name=$('attSubject').value.trim(),old=dnExtra.attendance.find(x=>x.subject.toLowerCase()===name.toLowerCase());if(old){old.held=held;old.present=present;}else dnExtra.attendance.push({id:Date.now(),subject:name,held,present});e.target.reset();dnSaveExtra();});
$('scholarForm').addEventListener('submit',e=>{e.preventDefault();dnExtra.scholarships.push({id:Date.now(),name:$('scholarName').value.trim(),date:$('scholarDate').value,status:$('scholarStatus').value,docs:$('scholarDocs').value.trim()});e.target.reset();dnSaveExtra();});
$('vacancyForm').addEventListener('submit',async e=>{e.preventDefault();if(!dnIsOwner())return $('ownerStatus').textContent='Owner permission required.';const title=$('vacancyTitle').value.trim(),url=$('vacancyUrl').value.trim();if(!/^https:\/\//i.test(url))return $('ownerStatus').textContent='Please https:// website URL enter karein.';const item={id:crypto.randomUUID(),title,category:$('vacancyCategory').value,url,description:$('vacancyDescription').value.trim(),active:true};try{dnVacancySites.push(item);await setDoc(doc(db,'publicSettings','studentVacancySites'),{sites:dnVacancySites,updatedAt:new Date().toISOString(),updatedBy:activeUser.uid});$('vacancyForm').reset();$('ownerStatus').textContent='Website link saved and Student Zone directory updated.';dnRenderVacancies();}catch(err){dnVacancySites=dnVacancySites.filter(x=>x.id!==item.id);$('ownerStatus').textContent='Save failed. Firestore Rules publish karein; koi change save nahi hua.';console.error(err);}});
document.addEventListener('click',async e=>{const t=e.target;if(t.dataset.vacEdit!==undefined){const x=dnVacancySites[Number(t.dataset.vacEdit)];if(!x)return;$('vacancyTitle').value=x.title;$('vacancyCategory').value=x.category;$('vacancyUrl').value=x.url;$('vacancyDescription').value=x.description||'';dnVacancySites.splice(Number(t.dataset.vacEdit),1);$('ownerStatus').textContent='Edit form mein details load hui hain. Save website dabakar update karein.';}
if(t.dataset.vacDelete!==undefined||t.dataset.vacToggle!==undefined){if(!dnIsOwner())return;const i=Number(t.dataset.vacDelete??t.dataset.vacToggle),old=dnVacancySites[i];if(!old)return;if(t.dataset.vacDelete!==undefined){if(!confirm(`Delete ${old.title}?`))return;dnVacancySites.splice(i,1);}else old.active=old.active===false;try{await setDoc(doc(db,'publicSettings','studentVacancySites'),{sites:dnVacancySites,updatedAt:new Date().toISOString(),updatedBy:activeUser.uid});dnRenderVacancies();$('ownerStatus').textContent='Directory updated.';}catch(err){$('ownerStatus').textContent='Update failed. Firestore Rules check karein.';console.error(err);}}
const remove=(key,arr)=>{if(t.dataset[key]!==undefined){dnExtra[arr]=dnExtra[arr].filter(x=>String(x.id)!==String(t.dataset[key]));dnSaveExtra();}};remove('upiDelete','upi');remove('shopDelete','shopping');remove('catbudgetDelete','categoryBudgets');remove('billDelete','bills');remove('studyDelete','study');remove('examDelete','exams');remove('attDelete','attendance');remove('scholarDelete','scholarships');
if(t.dataset.studyDone!==undefined){const x=dnExtra.study.find(x=>String(x.id)===String(t.dataset.studyDone));if(x){x.done=!x.done;dnSaveExtra();}}
});
function dnDownloadCsv(filename,rows){const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download=filename;a.click();URL.revokeObjectURL(url);}
$('reportMonth').addEventListener('change',dnRenderExtra);$('reportDownload').onclick=()=>{const m=$('reportMonth').value;dnDownloadCsv(`dailynest-report-${m}.csv`,[['Date','Type','Category','Description','Amount'],...expenses.filter(x=>String(x.date||'').startsWith(m)).map(x=>[x.date,x.type,x.category,x.note,x.amount])]);};
$('financeAnalyze').onclick=()=>{const month=today.slice(0,7),r=expenses.filter(x=>String(x.date||'').startsWith(month)),inc=r.filter(x=>x.type==='income').reduce((s,x)=>s+x.amount,0),out=r.filter(x=>x.type==='expense').reduce((s,x)=>s+x.amount,0),pending=khata.filter(x=>!x.settled).reduce((s,x)=>s+(x.type==='receive'?x.amount:-x.amount),0);let tips=[];if(!r.length)tips.push('Is month ke expenses add karein, tab analysis useful hoga.');else{tips.push(`Is month income ${cash(inc)} aur expenses ${cash(out)} hain.`);if(out>inc)tips.push('Expenses income se zyada hain. Non-essential spending review karein.');else tips.push(`Current recorded net balance ${cash(inc-out)} hai.`);if(budget&&out>budget)tips.push(`Monthly budget ${cash(out-budget)} se cross ho gaya hai.`);else if(budget)tips.push(`Budget mein ${cash(budget-out)} remaining hai.`);}tips.push(`Recorded pending khata ka net amount: ${cash(pending)}.`);$('financeAdvice').innerHTML='<ul>'+tips.map(x=>`<li>${esc(x)}</li>`).join('')+'</ul>';};
$('calendarDate').addEventListener('change',dnRenderCalendar);function dnRenderCalendar(){const d=$('calendarDate').value;const items=[...tasks.filter(x=>x.date===d).map(x=>({label:'Task: '+x.title,type:'DailyNest'})),...dnExtra.study.filter(x=>x.date===d).map(x=>({label:x.subject+': '+x.topic,type:'Study'})),...dnExtra.exams.filter(x=>x.date===d).map(x=>({label:x.name,type:'Exam'})),...dnExtra.bills.filter(x=>x.due===d).map(x=>({label:x.name+' – '+cash(x.amount),type:'Bill'})),...dnExtra.scholarships.filter(x=>x.date===d).map(x=>({label:x.name,type:'Scholarship deadline'}))];$('calendarItems').innerHTML=items.length?items.map(x=>`<div class="resource"><strong>${esc(x.type)}</strong> · ${esc(x.label)}</div>`).join(''):'No saved activities for this date.';} 
$('khataPersonFilter').addEventListener('change',dnRenderExtra);
$('lectureGenerate').onclick=()=>{const title=$('lectureTitle').value.trim()||'Untitled Lecture',text=$('lectureTranscript').value.trim();if(text.length<80)return $('lectureStatus').textContent='Please paste a longer lecture transcript (at least 80 characters).';const sentences=text.split(/(?<=[.!?।])\s+/).filter(Boolean);const words=text.split(/\s+/);const summary=sentences.slice(0,Math.min(8,Math.max(3,Math.ceil(sentences.length*.25)))).join(' ');const definitions=sentences.filter(s=>/\bis\b|\bare\b|means|कहलाता|है।|अर्थ|परिभाषा/i.test(s)).slice(0,10);const questions=sentences.filter(s=>s.length>35).slice(0,20).map((s,i)=>`${i+1}. Explain: ${s.slice(0,150)}${s.length>150?'…':''}`);const mcqs=sentences.filter(s=>s.length>45).slice(0,20).map((s,i)=>`${i+1}. Which statement is discussed?\nA. ${s.slice(0,100)}\nB. None of these\nAnswer: A (review against the original lecture)`);dnCurrentLecture={title,language:$('lectureLanguage').value,summary,definitions,questions,mcqs,transcript:text,createdAt:new Date().toISOString()};$('lectureOutput').innerHTML=`<h2>${esc(title)}</h2><p><strong>Summary</strong><br>${esc(summary)}</p><h3>Topic-wise notes / key statements</h3><ul>${sentences.slice(0,15).map(s=>`<li>${esc(s)}</li>`).join('')}</ul><h3>Definitions / important statements</h3><ul>${(definitions.length?definitions:['No clear definition sentence detected; review transcript manually.']).map(s=>`<li>${esc(s)}</li>`).join('')}</ul><h3>Practice questions (draft prompts)</h3><ol>${questions.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><h3>MCQ practice prompts</h3><pre>${esc(mcqs.join('\n\n'))}</pre><p class="notice">These are transcript-based draft notes and practice prompts, not verified AI answers. Review with your lecture/textbook.</p>`;$('lectureSave').hidden=false;$('lectureStatus').textContent='Draft study guide generated from pasted text.';};
$('lectureSave').onclick=()=>{if(!dnCurrentLecture)return;dnExtra.lectures.push(dnCurrentLecture);dnSaveExtra();$('lectureStatus').textContent='Lecture notes saved to your Student Zone account.';};
// Personal Document Locker: confirmed limits are 5 MB per file / 250 MB per user.
// Device mode is local to this browser profile; cloud/Drive options require separate setup.
const DN_LOCKER_FILE_LIMIT = 5 * 1024 * 1024;
const DN_LOCKER_USER_LIMIT = 250 * 1024 * 1024;
const dnDbPromise=new Promise((resolve,reject)=>{const req=indexedDB.open('DailyNestDocumentLocker',1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('docs'))req.result.createObjectStore('docs',{keyPath:'id'});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
async function dnLockerList(){const dbx=await dnDbPromise;return new Promise((resolve,reject)=>{const r=dbx.transaction('docs').objectStore('docs').getAll();r.onsuccess=()=>{const all=r.result||[];if(activeUser){const legacy=all.filter(x=>!x.ownerUid);if(legacy.length){const tx=dbx.transaction('docs','readwrite'),store=tx.objectStore('docs');legacy.forEach(x=>store.put({...x,ownerUid:activeUser.uid}));}resolve(all.filter(x=>!x.ownerUid||x.ownerUid===activeUser.uid));}else resolve([]);};r.onerror=()=>reject(r.error);});}
async function dnLockerRender(){try{const docs=await dnLockerList(),used=docs.reduce((n,x)=>n+(Number(x.size)||0),0),pct=Math.min(100,used/DN_LOCKER_USER_LIMIT*100);$('lockerUsed').textContent=`${(used/1048576).toFixed(2)} MB used`;$('lockerRemaining').textContent=`${((DN_LOCKER_USER_LIMIT-used)/1048576).toFixed(2)} MB remaining`;$('lockerProgress').style.width=`${pct}%`;$('lockerRows').innerHTML=docs.length?docs.map(x=>`<div class="resource"><strong>${esc(x.name)}</strong> · ${(x.size/1048576).toFixed(2)} MB · My Device <button class="secondary" data-locker-download="${x.id}">Download</button> <button class="delete" data-locker-delete="${x.id}">Delete</button></div>`).join(''):'No documents saved on this device.';}catch(e){$('lockerRows').textContent='Document storage is unavailable in this browser.';}}
$('lockerAdd').onclick=async()=>{const files=[...$('lockerFiles').files];if(!files.length)return alert('Select files first.');const allowed=/\.(pdf|jpe?g|png|docx?|xlsx?|txt)$/i;for(const f of files){if(!allowed.test(f.name))return alert(`File type not allowed: ${f.name}`);if(f.size>DN_LOCKER_FILE_LIMIT)return alert(`${f.name} 5 MB per-file limit se bada hai.`);}try{const existing=await dnLockerList(),used=existing.reduce((n,x)=>n+(Number(x.size)||0),0),incoming=files.reduce((n,f)=>n+f.size,0);if(used+incoming>DN_LOCKER_USER_LIMIT)return alert(`250 MB total quota exceed hoga. Remaining: ${((DN_LOCKER_USER_LIMIT-used)/1048576).toFixed(2)} MB.`);const dbx=await dnDbPromise,tx=dbx.transaction('docs','readwrite'),store=tx.objectStore('docs');files.forEach(f=>store.put({id:crypto.randomUUID(),ownerUid:activeUser?.uid||'device-guest',name:f.name,size:f.size,type:f.type,blob:f,createdAt:new Date().toISOString()}));tx.oncomplete=()=>{$('lockerStatus').textContent=`${files.length} file(s) saved on this device. Cloud/Drive sync is not connected yet.`;$('lockerFiles').value='';dnLockerRender();};tx.onerror=()=>{$('lockerStatus').textContent='Storage failed. Browser storage may be full.';};}catch(e){$('lockerStatus').textContent='Could not access browser storage.';}};
document.addEventListener('click',async e=>{const t=e.target;if(t.dataset.lockerDownload){const docs=await dnLockerList(),x=docs.find(y=>y.id===t.dataset.lockerDownload);if(x){const u=URL.createObjectURL(x.blob),a=document.createElement('a');a.href=u;a.download=x.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}}if(t.dataset.lockerDelete){const dbx=await dnDbPromise;dbx.transaction('docs','readwrite').objectStore('docs').delete(t.dataset.lockerDelete);dnLockerRender();}});

// Owner console: owner-only Firestore controls and user-submitted support tickets.
async function dnOwnerRefresh(){if(!dnIsOwner())return;try{const settingsSnap=await getDoc(doc(db,'publicSettings','siteControls'));const cfg=settingsSnap.exists()?settingsSnap.data():{};$('ownerMaintenanceToggle').checked=!!cfg.maintenance;$('ownerMaintenanceStatus').textContent=cfg.maintenance?'ON':'OFF';$('ownerAnnouncementText').value=cfg.announcement||'';$('ownerUpdatedAt').textContent=cfg.updatedAt?new Date(cfg.updatedAt).toLocaleString('en-IN'):'—';const tickets=await getDocs(collection(db,'supportTickets'));const rows=tickets.docs.map(d=>({id:d.id,...d.data()}));$('ownerComplaintCount').textContent=String(rows.filter(x=>x.status!=='Resolved').length);$('ownerComplaintRows').innerHTML=rows.length?rows.sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||''))).map(x=>`<div class="resource"><strong>${esc(x.subject||'Feedback')}</strong> · ${esc(x.category||'Other')} · ${esc(x.status||'Open')}<p>${esc(x.message||'')}</p><small>${esc(x.email||'')} · ${esc(x.createdAt||'')}</small><br><button class="secondary" data-ticket-status="${esc(x.id)}" data-next-status="${x.status==='Resolved'?'Open':'Resolved'}">Mark ${x.status==='Resolved'?'Open':'Resolved'}</button></div>`).join(''):'No feedback submitted yet.';await dnOwnerRefreshBackup();}catch(e){console.error(e);$('ownerSettingsStatus').textContent='Admin data load nahi hua. Firestore Rules publish karein.';}}
async function dnOwnerRefreshBackup(){
  if(!dnIsOwner()) return;
  const status=$('ownerBackupStatus');
  status.textContent='Checking backup metadata…';
  try {
    const snap=await getDocs(collection(db,'publicSettings','backupStatus','users'));
    const rows=snap.docs.map(d=>({uid:d.id,...d.data()})).sort((a,b)=>String(b.lastBackupAt||'').localeCompare(String(a.lastBackupAt||'')));
    const latest=rows[0];
    const latestText=latest?.lastBackupAt ? new Date(latest.lastBackupAt).toLocaleString('en-IN') : 'No backup report received yet';
    status.innerHTML=`<strong>${rows.length}</strong> account(s) have reported an automatic backup. Latest report: <strong>${esc(latestText)}</strong>.`+
      (rows.length ? `<div class="resource"><strong>Recent backup reports</strong>${rows.slice(0,10).map(r=>`<p><code>${esc(r.uid)}</code> · ${esc(r.lastBackupAt?new Date(r.lastBackupAt).toLocaleString('en-IN'):'Unknown date')}</p>`).join('')}</div>` : '<p class="muted">Reports appear after each account successfully creates its next automatic cloud backup. Existing backup files are not read or exposed here.</p>');
  } catch(e) {
    console.error('Owner backup status refresh failed:',e);
    status.textContent=e?.code==='permission-denied'?'Permission denied. Publish the updated firestore.rules file, then refresh.':'Could not load backup reports. Check internet and Firestore Rules.';
  }
}
$('ownerSaveSettings')?.addEventListener('click',async()=>{if(!dnIsOwner())return;try{await setDoc(doc(db,'publicSettings','siteControls'),{maintenance:$('ownerMaintenanceToggle').checked,announcement:$('ownerAnnouncementText').value.trim(),updatedAt:new Date().toISOString(),updatedBy:activeUser.uid});$('ownerMaintenanceStatus').textContent=$('ownerMaintenanceToggle').checked?'ON':'OFF';$('ownerSettingsStatus').textContent='Website settings saved.';}catch(e){console.error(e);$('ownerSettingsStatus').textContent='Save failed. Firestore Rules check karein.';}});
$('ownerUserAccessForm')?.addEventListener('submit',async e=>{e.preventDefault();if(!dnIsOwner())return;const uid=$('ownerTargetUid').value.trim();if(!uid||uid===activeUser?.uid)return $('ownerUserStatus').textContent='Owner account ko block nahi kar sakte.';try{await setDoc(doc(db,'publicSettings','userAccess','members',uid),{blocked:$('ownerUserAction').value==='blocked',updatedAt:new Date().toISOString(),updatedBy:activeUser.uid});$('ownerUserStatus').textContent=$('ownerUserAction').value==='blocked'?'App access blocked for this UID.':'App access restored for this UID.';e.target.reset();}catch(err){console.error(err);$('ownerUserStatus').textContent='Access update failed. Firestore Rules publish karein.';}});
$('ownerRefreshBackup')?.addEventListener('click',dnOwnerRefreshBackup);
$('supportForm')?.addEventListener('submit',async e=>{e.preventDefault();if(!activeUser||!cloudReady)return $('supportStatus').textContent='Please login first.';try{const id=crypto.randomUUID();await setDoc(doc(db,'supportTickets',id),{uid:activeUser.uid,email:activeUser.email||'',category:$('supportCategory').value,subject:$('supportSubject').value.trim(),message:$('supportMessage').value.trim(),status:'Open',createdAt:new Date().toISOString()});e.target.reset();$('supportStatus').textContent='Feedback submitted. Thank you.';}catch(err){console.error(err);$('supportStatus').textContent='Could not submit. Firestore Rules update required.';}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-ticket-status]');if(!b||!dnIsOwner())return;try{await setDoc(doc(db,'supportTickets',b.dataset.ticketStatus),{status:b.dataset.nextStatus,updatedAt:new Date().toISOString(),updatedBy:activeUser.uid},{merge:true});dnOwnerRefresh();}catch(err){console.error(err);}});
// Render after the initial login callback and on navigation into date-driven pages.
const dnOriginalNav=nav;nav=function(id){dnOriginalNav(id);if(id==='activityCalendar')dnRenderCalendar();if(id==='documentLocker')dnLockerRender();if(id==='ownerPanel'&&!dnIsOwner())nav('dashboard');if(id==='ownerPanel'&&dnIsOwner())dnOwnerRefresh();};
dnRenderExtra();dnRenderCalendar();

const dnOriginalPersist = persist;
persist = function(){ dnOriginalPersist(); dnRenderExtra(); };

// Installable app shell / basic offline cache (Firebase data still requires internet).
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(err => console.warn('Offline app shell registration failed:', err)));
}


// DailyNest integration layer: live homepage snapshot, assistant, voice, news and permission status.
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
  const welcome = document.querySelector('.welcome-banner h1');
  if (welcome) welcome.textContent = 'Welcome to DailyNest 👋';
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
  if (refresh) { refresh.disabled = true; refresh.textContent = '↻ Refreshing…'; }
  if ($('newsUpdated')) $('newsUpdated').textContent = 'Refreshing published headlines…';
  try {
    const feedUrl = new URL('news.json', document.baseURI);
    feedUrl.searchParams.set('updated', String(Date.now()));
    const response = await fetch(feedUrl.toString(), {cache:'no-store', headers:{'Cache-Control':'no-cache'}});
    if (!response.ok) throw new Error(`News feed HTTP ${response.status}`);
    const data = await response.json();
    dailyNewsItems = Array.isArray(data.items) ? data.items.filter(item => item && item.title && safeNewsUrl(item.url)) : [];
    if ($('newsUpdated')) $('newsUpdated').textContent = data.generatedAt ? `Last updated: ${newsDate(data.generatedAt)} · Updates run automatically twice daily` : 'Waiting for the first automatic news update.';
    renderDailyNews();
  } catch (error) {
    console.warn('DailyNest news feed unavailable:', error);
    if ($('newsUpdated')) $('newsUpdated').textContent = 'Could not refresh. Showing previously loaded headlines if available.';
    if ($('newsCards') && !dailyNewsItems.length) $('newsCards').innerHTML = '<article class="panel news-empty">News could not be loaded. Check your connection and try again.</article>';
  } finally {
    if (refresh) { refresh.disabled = false; refresh.textContent = '↻ Refresh'; }
  }
}
['newsSearch','newsCategory','newsLanguage'].forEach(id => $(id)?.addEventListener(id === 'newsSearch' ? 'input' : 'change', renderDailyNews));
$('refreshNews')?.addEventListener('click', loadDailyNews);
loadDailyNews();


// Keep the home snapshot in sync after core data changes and account loading.
const dnPersistBeforeHome = persist;
persist = function(){ dnPersistBeforeHome(); updateHomeSnapshot(); };
const dnLoadBeforeHome = loadUserCloudData;
loadUserCloudData = async function(user){ await dnLoadBeforeHome(user); updateHomeSnapshot(); };
updateHomeSnapshot();

// Permission readiness is browser-specific; request access only after an explicit user action.
function dnRenderPermissionStatus(){
  const rows = [
    ['Microphone / voice input', !!(window.SpeechRecognition || window.webkitSpeechRecognition), 'Supported browser required; permission is requested when Voice is used.'],
    ['Speech output', 'speechSynthesis' in window, 'Browser text-to-speech support.'],
    ['Notifications', 'Notification' in window, 'Permission can be enabled from Bill Reminders.'],
    ['Offline app shell', 'serviceWorker' in navigator && location.protocol === 'https:', 'Requires HTTPS and browser service-worker support.']
  ];
  const host = document.getElementById('permissionStatusList');
  if(host) host.innerHTML = rows.map(([name,ok,note])=>`<div class="resource"><strong>${name}</strong> · ${ok?'Supported':'Not available'}<br><small>${note}</small></div>`).join('');
}
dnRenderPermissionStatus();


// Free-plan feature directory: user-managed records stay in this browser/account's local storage.
const DN_FREE_MODULES = [
 ['Family & Personal','Family Health Record Locker','Store non-emergency family health notes and appointment details locally.'],
 ['Family & Personal','Vehicle Manager','Track vehicle documents, service, insurance and PUC expiry dates.'],
 ['Family & Personal','Lost & Found Portal','Post lost/found item descriptions and contact details.'],
 ['Family & Personal','Blood Donor Connect','Maintain voluntary donor contacts locally; verify availability yourself.'],
 ['Family & Personal','Help & Donation Connect','Record help requests, donation needs and follow-up status.'],
 ['Family & Personal','Dream Planner','Save goals, target dates and progress notes.'],
 ['Family & Personal','Smart Wishlist','Track wanted items, target prices and manually observed prices.'],
 ['Family & Personal','Weekly Life Report','Record weekly wins, pending work and reflections.'],
 ['Family & Personal','Important Date & Deadline Radar','Track birthdays, renewals and important deadlines.'],
 ['Family & Personal','Document & Expiry Alert','Track document names and expiry dates; do not store sensitive ID numbers.'],
 ['Student & Career','Competitive Exam Practice','Create practice sets and record scores/attempts.'],
 ['Student & Career','Internship & Apprenticeship Finder','Save opportunity links, deadlines and application status.'],
 ['Student & Career','Smart Resume & Interview Studio','Save resume points, cover-letter drafts and interview practice notes.'],
 ['Student & Career','Free Courses & Skill Development','Track free courses, links and completion progress.'],
 ['Student & Career','My Achievement Portfolio','Save achievements, certificates and portfolio links.'],
 ['Student & Career','Daily Challenge & Rewards','Set a daily challenge and record completion.'],
 ['Student & Career','Opportunity Alert Tracker','Save job, scholarship, course and admission links with deadlines.'],
 ['Work & Community','Work & Service Hub','Create local work/service listings and track enquiries locally.'],
 ['Work & Community','Small Business Manager','Track customers, orders, payments and business notes.'],
 ['Work & Community','Local Talent Directory','Save local service providers and skill/contact notes.'],
 ['Work & Community','Community Notice Board','Draft community notices and mark them published/shared.'],
 ['Work & Community','Family Expense Sharing','Record shared expenses and who paid/owes.'],
 ['Work & Community','Reviews & Complaints Register','Track service reviews, complaints and resolution notes.'],
 ['Government & Agriculture','Government Schemes Tracker','Save official scheme links, eligibility notes and application status.'],
 ['Government & Agriculture','Farmer Scheme Assistant','Track PM-KISAN, KCC, crop insurance and subsidy application notes.'],
 ['Government & Agriculture','Mandi Bhav Tracker','Manually record mandi, crop, date and observed price.'],
 ['Government & Agriculture','Smart Weather & Farming Alerts','Save weather advisories and farm alert notes from official sources.'],
 ['Government & Agriculture','Crop Planner','Plan crops, sowing dates, activities and harvest estimates.'],
 ['Government & Agriculture','Farming Expense & Profit Calculator','Record farm costs and sale proceeds to calculate net result.'],
 ['Government & Agriculture','Farm Equipment Rental Hub','List equipment, rental terms and contact details.'],
 ['Government & Agriculture','Soil Health & Crop Records','Record soil test values and crop history.'],
 ['Government & Agriculture','Crop Problem Guide','Record crop symptoms and verified agriculture-expert advice links.'],
 ['Government & Agriculture','Crop Storage & Transport Connect','Track storage/transport contacts, rates and availability notes.'],
 ['Government & Agriculture','Agriculture Input Directory','Save seed, fertilizer and farm-input supplier contacts.'],
 ['Government & Agriculture','Government Complaint & Grievance Guide','Save official grievance portals, reference numbers and follow-up dates.'],
 ['Tools & Safety','Voice Command Control','Use browser speech input where supported; permission is browser-controlled.'],
 ['Tools & Safety','Smart Form Assistant','Save reusable non-sensitive form checklists and draft answers.'],
 ['Tools & Safety','Document Translator','Save text and translated text manually; no paid translation API.'],
 ['Tools & Safety','Future Expense Predictor','Estimate upcoming costs from your manually entered recurring expenses.']
];
let dnSelectedModule = DN_FREE_MODULES[0][1];
function dnFeatureStoreKey(){return `free_modules_${activeUser?.uid||'guest'}`;}
function dnFeatureRecords(){try{return JSON.parse(localStorage.getItem(dnFeatureStoreKey())||'[]')}catch{return []}}
function dnRenderFeatureDirectory(){
 const group=$('freeModuleGroup')?.value||'All'; const search=($('freeModuleSearch')?.value||'').toLowerCase();
 const list=DN_FREE_MODULES.filter(x=>(group==='All'||x[0]===group)&&(`${x[1]} ${x[2]}`).toLowerCase().includes(search));
 $('freeModuleCards').innerHTML=list.map(x=>`<button type="button" class="resource free-module-card" data-free-module="${esc(x[1])}"><strong>${esc(x[1])}</strong><small>${esc(x[0])}</small><span>${esc(x[2])}</span></button>`).join('')||'<p class="muted">No matching features.</p>';
 $('freeModuleTitle').textContent=dnSelectedModule;
 const records=dnFeatureRecords().filter(x=>x.module===dnSelectedModule);
 $('freeModuleRows').innerHTML=records.length?records.map(x=>`<article class="resource"><strong>${esc(x.title)}</strong><p>${esc(x.notes||'')}</p><small>${esc(x.date||'No date')} · ${esc(x.status||'Saved')}</small><button class="delete" type="button" data-free-delete="${esc(x.id)}">Delete</button></article>`).join(''):'<p class="muted">No entries yet. Add your first record below.</p>';
}
$('freeModuleGroup')?.addEventListener('change',dnRenderFeatureDirectory); $('freeModuleSearch')?.addEventListener('input',dnRenderFeatureDirectory);
document.addEventListener('click',e=>{const b=e.target.closest('[data-free-module]');if(b){dnSelectedModule=b.dataset.freeModule;dnRenderFeatureDirectory();}const del=e.target.closest('[data-free-delete]');if(del){const rows=dnFeatureRecords().filter(x=>x.id!==del.dataset.freeDelete);localStorage.setItem(dnFeatureStoreKey(),JSON.stringify(rows));dnRenderFeatureDirectory();}});
$('freeModuleForm')?.addEventListener('submit',e=>{e.preventDefault();const title=$('freeModuleEntryTitle').value.trim();if(!title)return;const rows=dnFeatureRecords();rows.unshift({id:crypto.randomUUID(),module:dnSelectedModule,title,notes:$('freeModuleEntryNotes').value.trim(),date:$('freeModuleEntryDate').value,status:$('freeModuleEntryStatus').value,createdAt:new Date().toISOString()});localStorage.setItem(dnFeatureStoreKey(),JSON.stringify(rows));e.target.reset();dnRenderFeatureDirectory();});
$('freeModuleExport')?.addEventListener('click',()=>{const blob=new Blob([JSON.stringify(dnFeatureRecords(),null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='dailynest-free-features.json';a.click();URL.revokeObjectURL(a.href);});
dnRenderFeatureDirectory();
