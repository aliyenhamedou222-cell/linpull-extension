// Linpull UI strings: English is the launch default (first teams come from
// English communities); Arabic is fully supported. Language choice order:
// saved choice in extension storage, then browser language, then English.
(function (root) {
  'use strict';
  var STRINGS = {
    en: {
      warning: 'Open room (public repositories only): anyone signed in who knows the project can read and write here until the owner locks it. Please do not share secrets.',
      linkedToLine: 'Your message is linked to line:',
      unlink: 'Unlink',
      signInGithub: 'Sign in with GitHub',
      composerPlaceholder: 'Write a message…',
      send: 'Send',
      inviteFriend: 'Invite link for a friend',
      olderMessages: 'Older messages',
      delete: 'Delete',
      noMessages: 'No messages yet. Write the first one for your team.',
      deleteFailed: function (e) { return 'Could not delete: ' + e; },
      loadFailed: function (e) { return 'Could not load the room: ' + e; },
      branchUnknown: 'Could not tell which branch this file is on, so the line was not linked rather than linked to a wrong path.',
      roomSignedIn: function (room, login) { return 'Room ' + room + ' — signed in as ' + login; },
      signInHint: 'Sign in with your GitHub account. No new account, no repository permissions.',
      finishSignIn: 'Finish sign-in in the page that opened...',
      signedIn: 'Signed in.',
      signInFailed: function (e) { return 'Sign-in failed: ' + e; },
      sendFailed: function (e) { return 'Could not send: ' + e; },
      pickLineFirst: 'Click a line number in the code first, then ask for the invite link.',
      inviteFailed: function (e) { return 'Could not create the invite: ' + e; },
      inviteCopied: 'Invite link copied. Send it to your friend; it opens the room and the line with no repository permissions.',
      signedInAs: function (login) { return 'Signed in as ' + login; },
      notSignedIn: 'Not signed in. Open any GitHub project after signing in.',
      signOut: 'Sign out',
      identityNote: 'Identity only: your name and avatar, no permissions on your repositories, and your GitHub token is never stored.',
      serverLabel: 'Linpull server address',
      saveAddress: 'Save address',
      addressSaved: 'Server address saved.',
      addressInvalid: 'Invalid server address or permission refused. Nothing was saved.',
      checking: 'Checking...',
      language: 'Language',
      someoneWrote: 'Someone wrote on your line',
      repliedOnLine: function (who, room) { return who + ' replied on your line in ' + room; },
      noToken: 'Sign-in token did not arrive',
      report: 'Report',
      reported: 'Report sent to the room owner.',
      roomFree: 'Free room: not claimed by the repository owner yet.',
      roomClaimedBy: function (who) { return 'Claimed and locked by ' + who + '. Members only.'; },
      claimRoom: 'Claim and lock my room',
      claimFailed: function (e) { return 'Could not claim: ' + e; },
      requestJoin: 'Request to join',
      joinRequested: 'Join request sent to the room owner.',
      pendingRequests: 'Join requests',
      approve: 'Approve',
      reject: 'Reject',
    },
    ar: {
      warning: 'غرفة مفتوحة (للمستودعات العامة فقط): أي مسجل يعرف المشروع يقرأ ويكتب هنا حتى يقفلها المالك. لا تشارك أسراراً.',
      linkedToLine: 'رسالتك مربوطة بسطر:',
      unlink: 'إلغاء الربط',
      signInGithub: 'الدخول بحساب GitHub',
      composerPlaceholder: 'اكتب رسالة…',
      send: 'إرسال',
      inviteFriend: 'رابط دعوة لصديق',
      olderMessages: 'رسائل أقدم',
      delete: 'حذف',
      noMessages: 'لا رسائل بعد. اكتب أول رسالة لفريقك.',
      deleteFailed: function (e) { return 'تعذّر الحذف: ' + e; },
      loadFailed: function (e) { return 'تعذّر تحميل الغرفة: ' + e; },
      branchUnknown: 'تعذّر معرفة فرع هذا الملف، فلم نربط السطر حتى لا نربطه بمسار خاطئ.',
      roomSignedIn: function (room, login) { return 'غرفة ' + room + ' — مسجل كـ ' + login; },
      signInHint: 'سجّل بحساب GitHub نفسه، بلا حساب جديد وبلا صلاحيات مستودع.',
      finishSignIn: 'أكمل الدخول في الصفحة التي فُتحت…',
      signedIn: 'تم الدخول.',
      signInFailed: function (e) { return 'فشل الدخول: ' + e; },
      sendFailed: function (e) { return 'تعذّر الإرسال: ' + e; },
      pickLineFirst: 'اضغط رقم سطر في الكود أولاً، ثم اطلب رابط الدعوة.',
      inviteFailed: function (e) { return 'تعذّر إنشاء الدعوة: ' + e; },
      inviteCopied: 'نُسخ رابط الدعوة. أرسله لصديقك، يفتح الغرفة والسطر بلا صلاحيات مستودع.',
      signedInAs: function (login) { return 'مسجل كـ ' + login; },
      notSignedIn: 'غير مسجل. افتح أي مشروع على GitHub بعد الدخول.',
      signOut: 'تسجيل الخروج',
      identityNote: 'الدخول هوية فقط: اسمك وصورتك، بلا صلاحيات على مستودعاتك، ولا يُحفظ رمز GitHub عندنا.',
      serverLabel: 'عنوان خادم Linpull',
      saveAddress: 'حفظ العنوان',
      addressSaved: 'حُفظ عنوان الخادم.',
      addressInvalid: 'عنوان خادم غير صالح أو رُفض الإذن. لم يُحفظ شيء.',
      checking: 'جارٍ التحقق…',
      language: 'اللغة',
      someoneWrote: 'أحد كتب على سطرك',
      repliedOnLine: function (who, room) { return who + ' ردّ على سطرك في ' + room; },
      noToken: 'لم يصل رمز الدخول',
      report: 'إبلاغ',
      reported: 'أُرسل البلاغ إلى صاحب الغرفة.',
      roomFree: 'غرفة حرة: لم يطالب بها صاحب المستودع بعد.',
      roomClaimedBy: function (who) { return 'مطالَب بها ومقفلة من ' + who + '. للأعضاء فقط.'; },
      claimRoom: 'طالب بغرفتي واقفلها',
      claimFailed: function (e) { return 'تعذّرت المطالبة: ' + e; },
      requestJoin: 'اطلب الانضمام',
      joinRequested: 'أُرسل طلب الانضمام إلى صاحب الغرفة.',
      pendingRequests: 'طلبات الانضمام',
      approve: 'قبول',
      reject: 'رفض',
    },
  };

  function browserLang() {
    try {
      var nav = root.navigator || {};
      var langs = nav.languages && nav.languages.length ? nav.languages : [nav.language || ''];
      for (var i = 0; i < langs.length; i++) {
        if (/^ar\b/i.test(langs[i] || '')) return 'ar';
        if (/^en\b/i.test(langs[i] || '')) return 'en';
      }
    } catch (e) { /* default below */ }
    return 'en';
  }

  var current = browserLang();
  function setLang(lang) {
    if (lang === 'ar' || lang === 'en') current = lang;
    return current;
  }
  function t(key) {
    var args = Array.prototype.slice.call(arguments, 1);
    var value = (STRINGS[current] && STRINGS[current][key]);
    if (value === undefined) value = STRINGS.en[key];
    if (value === undefined) return key;
    return typeof value === 'function' ? value.apply(null, args) : value;
  }

  root.LinpullI18n = {
    STRINGS: STRINGS,
    t: t,
    setLang: setLang,
    lang: function () { return current; },
    dir: function () { return current === 'ar' ? 'rtl' : 'ltr'; },
    browserLang: browserLang,
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
