// NEXORA configuration. Firebase browser config is public by design; secure data with Firestore Rules.
// Existing DailyNest Firebase project settings are retained as the initial backend connection.
// Change ownerEmail to the verified email address that should access the Owner Admin page.
window.NEXORA_CONFIG = {
  firebase: {
    apiKey: "AIzaSyCYWV8iq3N75fnkUfIeneublzgjIiYvTok",
    authDomain: "dailylife-hub-1a218.firebaseapp.com",
    projectId: "dailylife-hub-1a218",
    storageBucket: "dailylife-hub-1a218.firebasestorage.app",
    messagingSenderId: "1009907269886",
    appId: "1:1009907269886:web:1a0fad87def7487eff25af"
  },
  ownerEmail: "dailynest.owner@gmail.com",
  enableCloudSync: false
};
