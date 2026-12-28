/**
 * MJGG — youth-center automation demo (Week 1)
 * ---------------------------------------------------------------
 * DEMONSTRATION PROJECT — synthetic data only.
 * Named after « دار الشباب القصر قفصة — Maison de Jeunes Gsar Gafsa »
 * as an independent prototype: not commissioned, not affiliated, not deployed.
 * Never put real personal data (especially children's data) in this project.
 *
 * Bound script: open the Google Sheet, then Extensions > Apps Script,
 * paste this file, run setupDemo(), and authorize.
 */

const ORG_NAME_DEFAULT = 'Maison de Jeunes Gsar Gafsa — دار الشباب القصر قفصة';

const SHEET_MEMBERS = 'Members';
const SHEET_ATTENDANCE = 'Attendance';
const SHEET_CONFIG = 'Config';
const SHEET_REPORTS = 'Reports';

const REPORT_HEADERS = [
  'month',
  'generated_at',
  'attendances',
  'unique_members',
  'sent_to'
];

const MEMBER_HEADERS = [
  'member_id',
  'created_at',
  'display_name',
  'age_group',
  'activity',
  'guardian_consent',
  'status'
];

const ATTENDANCE_HEADERS = [
  'timestamp',
  'date',
  'member_id',
  'display_name',
  'activity',
  'status'
];

// Question titles — keep these in sync with the Google Form.
const Q_NAME = 'Nom affiché (ex. Adhérent 16)';
const Q_AGE = "Tranche d'âge";
const Q_ACT = 'Activité';
const Q_CONSENT = 'Accord du représentant légal (si mineur)';

const AGE_GROUPS = ['12-14', '15-17', '18-25'];
const ACTIVITIES = ['Théâtre', 'Football', 'Informatique', 'Musique', 'Aide aux devoirs'];

const CONFIG_DEFAULTS = [
  ['ORG_NAME', ORG_NAME_DEFAULT, 'Nom affiché de l’organisation (démo)'],
  ['TEST_EMAIL', '', 'Adresse qui reçoit tous les emails de démo (jamais les adresses synthétiques)'],
  ['TIMEZONE', '', 'Fuseau horaire (rempli par setupDemo)'],
  ['AI_MODE', 'template', 'template = aucun appel IA externe'],
  ['FORM_ID', '', 'Identifiant du Google Form'],
  ['FORM_URL', '', 'Lien du Google Form'],
  ['QR_API', 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=', 'Service de génération QR']
];

const SYNTHETIC_MEMBERS = [
  ['MJGG-001', '2026-12-01 09:00:00', 'Adhérent 01', '12-14', 'Théâtre', 'Oui', 'active'],
  ['MJGG-002', '2026-12-01 09:00:00', 'Adhérent 02', '12-14', 'Théâtre', 'Oui', 'active'],
  ['MJGG-003', '2026-12-01 09:00:00', 'Adhérent 03', '15-17', 'Théâtre', 'Oui', 'active'],
  ['MJGG-004', '2026-12-01 09:00:00', 'Adhérent 04', '12-14', 'Football', 'Oui', 'active'],
  ['MJGG-005', '2026-12-01 09:00:00', 'Adhérent 05', '15-17', 'Football', 'Oui', 'active'],
  ['MJGG-006', '2026-12-01 09:00:00', 'Adhérent 06', '18-25', 'Football', 'Sans objet (majeur)', 'active'],
  ['MJGG-007', '2026-12-01 09:00:00', 'Adhérent 07', '12-14', 'Informatique', 'Oui', 'active'],
  ['MJGG-008', '2026-12-01 09:00:00', 'Adhérent 08', '15-17', 'Informatique', 'Oui', 'active'],
  ['MJGG-009', '2026-12-01 09:00:00', 'Adhérent 09', '18-25', 'Informatique', 'Sans objet (majeur)', 'active'],
  ['MJGG-010', '2026-12-01 09:00:00', 'Adhérent 10', '12-14', 'Musique', 'Oui', 'active'],
  ['MJGG-011', '2026-12-01 09:00:00', 'Adhérent 11', '15-17', 'Musique', 'Oui', 'active'],
  ['MJGG-012', '2026-12-01 09:00:00', 'Adhérent 12', '18-25', 'Musique', 'Sans objet (majeur)', 'active'],
  ['MJGG-013', '2026-12-01 09:00:00', 'Adhérent 13', '15-17', 'Aide aux devoirs', 'Oui', 'active'],
  ['MJGG-014', '2026-12-01 09:00:00', 'Adhérent 14', '12-14', 'Aide aux devoirs', 'Oui', 'active'],
  ['MJGG-015', '2026-12-01 09:00:00', 'Adhérent 15', '18-25', 'Aide aux devoirs', 'Sans objet (majeur)', 'active']
];

/**
 * Run once from the Apps Script editor.
 * Creates sheets, config, synthetic data, Google Form, and the form-submit trigger.
 */
function setupDemo() {
  try {
    setupDemoInternal_();
  } catch (err) {
    const details = err && err.stack ? err.stack : String(err);
    console.error('setupDemo FAILED: ' + details);
    try {
      SpreadsheetApp.getUi().alert('setupDemo a échoué. Copiez le journal d’exécution.\n\n' + details);
    } catch (uiErr) {
      // No UI available.
    }
    throw err;
  }
}

function setupDemoInternal_() {
  console.log('setupDemo: start');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('Ouvrez ce script depuis Google Sheets (Extensions > Apps Script).');
  }
  console.log('setupDemo: spreadsheet = ' + ss.getName() + ' (' + ss.getId() + ')');

  ensureSheet_(ss, SHEET_MEMBERS, MEMBER_HEADERS);
  ensureSheet_(ss, SHEET_ATTENDANCE, ATTENDANCE_HEADERS);
  ensureSheet_(ss, SHEET_REPORTS, REPORT_HEADERS);
  const configSheet = ensureSheet_(ss, SHEET_CONFIG, ['key', 'value', 'description']);
  console.log('setupDemo: sheets ready');

  const ownerEmail = getOwnerEmail_();
  console.log('setupDemo: owner email = ' + (ownerEmail || '(empty)'));
  const existing = getConfigMap_(ss);
  CONFIG_DEFAULTS.forEach(([key, value, description]) => {
    if (!(key in existing)) {
      let v = value;
      if (key === 'TEST_EMAIL') v = ownerEmail;
      if (key === 'TIMEZONE') v = ss.getSpreadsheetTimeZone();
      configSheet.appendRow([key, v, description]);
    }
  });
  console.log('setupDemo: config ready');

  const membersSheet = ss.getSheetByName(SHEET_MEMBERS);
  if (membersSheet.getLastRow() === 1) {
    seedSyntheticMembers_(membersSheet);
  }
  console.log('setupDemo: synthetic members ready (rows=' + membersSheet.getLastRow() + ')');

  let cfg = getConfigMap_(ss);
  let form = null;
  if (cfg.FORM_ID) {
    try {
      form = FormApp.openById(cfg.FORM_ID);
      console.log('setupDemo: reusing existing form ' + cfg.FORM_ID);
    } catch (err) {
      form = null;
    }
  }
  if (!form) {
    console.log('setupDemo: creating Google Form...');
    form = createRegistrationForm_(ss);
    setConfigValue_(ss, 'FORM_ID', form.getId());
    setConfigValue_(ss, 'FORM_URL', form.getPublishedUrl());
    console.log('setupDemo: form saved in Config: ' + form.getId());
  }

  console.log('setupDemo: ensuring form submit trigger...');
  ensureFormSubmitTrigger_(ss);

  console.log('setupDemo: installing monthly report trigger...');
  installMonthlyReportTrigger_();

  cfg = getConfigMap_(ss);
  const message = 'Démo prête !\nFormulaire : ' + cfg.FORM_URL + '\nEmail de test : ' + cfg.TEST_EMAIL;
  console.log(message);
  try {
    SpreadsheetApp.getUi().alert(message);
  } catch (err) {
    // No UI in some execution contexts; the log above is enough.
  }
}

/**
 * Form submit trigger handler.
 */
function onFormSubmit(e) {
  if (!e || !e.namedValues) {
    throw new Error('onFormSubmit doit être déclenché par un formulaire.');
  }
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const nv = e.namedValues;
  const name = getAnswer_(nv, Q_NAME);
  const ageGroup = getAnswer_(nv, Q_AGE);
  const activity = getAnswer_(nv, Q_ACT);
  const consent = getAnswer_(nv, Q_CONSENT);

  if (!name || !ageGroup || !activity || !consent) {
    console.error('Réponse incomplète : ' + JSON.stringify(nv));
    return;
  }

  const cfg = getConfigMap_(ss);
  const tz = cfg.TIMEZONE || ss.getSpreadsheetTimeZone();
  const now = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm:ss');
  const membersSheet = ss.getSheetByName(SHEET_MEMBERS);
  const memberId = nextMemberId_(membersSheet);
  const allowed = consent === 'Oui' || consent === 'Sans objet (majeur)';
  const status = allowed ? 'active' : 'refusé';

  membersSheet.appendRow([memberId, now, name, ageGroup, activity, consent, status]);

  if (!allowed) {
    console.log('Consentement manquant — aucune carte générée pour ' + memberId);
    return;
  }

  const email = String(cfg.TEST_EMAIL || '').trim();
  if (!email) {
    throw new Error('TEST_EMAIL est vide dans l’onglet Config.');
  }

  const pdf = generateMembershipCard_(memberId, name, activity, ageGroup, cfg);
  MailApp.sendEmail({
    to: email,
    subject: '[DÉMO MJGG] Carte de membre — ' + memberId,
    body:
      'Bonjour,\n\n' +
      'Voici la carte de membre de démonstration pour ' + name + ' (' + memberId + ').\n\n' +
      'Projet de démonstration — données synthétiques uniquement. Aucune donnée réelle.\n\n' +
      '— ' + (cfg.ORG_NAME || ORG_NAME_DEFAULT),
    attachments: [pdf],
    name: cfg.ORG_NAME || ORG_NAME_DEFAULT
  });

  console.log('Carte envoyée à ' + email + ' pour ' + memberId);
}

/**
 * Manual test: generates and emails a card for synthetic member MJGG-001.
 */
function testCard() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('Ouvrez ce script depuis Google Sheets (Extensions > Apps Script).');
  }
  const cfg = getConfigMap_(ss);
  const email = String(cfg.TEST_EMAIL || '').trim();
  if (!email) {
    throw new Error('Renseignez TEST_EMAIL dans l’onglet Config.');
  }
  const pdf = generateMembershipCard_('MJGG-001', 'Adhérent 01', 'Théâtre', '12-14', cfg);
  MailApp.sendEmail({
    to: email,
    subject: '[DÉMO MJGG] Test carte — MJGG-001',
    body:
      'Test manuel de la carte de démonstration.\n\n' +
      'Données synthétiques uniquement. Aucune donnée réelle.',
    attachments: [pdf],
    name: cfg.ORG_NAME || ORG_NAME_DEFAULT
  });
  console.log('Carte de test envoyée à ' + email);
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function ensureSheet_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#e8f5e9');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function getConfigMap_(ss) {
  let sheet = ss.getSheetByName(SHEET_CONFIG);
  if (!sheet) sheet = ensureSheet_(ss, SHEET_CONFIG, ['key', 'value', 'description']);
  const last = sheet.getLastRow();
  const map = {};
  if (last < 2) return map;
  const rows = sheet.getRange(2, 1, last - 1, 2).getValues();
  rows.forEach(row => {
    if (String(row[0]).trim()) map[String(row[0]).trim()] = row[1];
  });
  return map;
}

function setConfigValue_(ss, key, value) {
  const sheet = ss.getSheetByName(SHEET_CONFIG);
  const last = sheet.getLastRow();
  let rowIndex = -1;
  if (last > 1) {
    const keys = sheet.getRange(2, 1, last - 1, 1).getValues().flat();
    rowIndex = keys.findIndex(k => String(k).trim() === key);
  }
  if (rowIndex === -1) {
    sheet.appendRow([key, value, '']);
  } else {
    sheet.getRange(rowIndex + 2, 2).setValue(value);
  }
}

function getOwnerEmail_() {
  return Session.getEffectiveUser().getEmail() || Session.getActiveUser().getEmail() || '';
}

function seedSyntheticMembers_(membersSheet) {
  membersSheet.getRange(2, 1, SYNTHETIC_MEMBERS.length, MEMBER_HEADERS.length).setValues(SYNTHETIC_MEMBERS);
}

function createRegistrationForm_(ss) {
  const form = FormApp.create('Inscription — Maison de Jeunes Gsar Gafsa (démo)');
  console.log('createRegistrationForm_: created ' + form.getId());
  form.setDescription(
    'Démonstration — données synthétiques uniquement. N’utilisez aucune donnée réelle.'
  );
  form.setConfirmationMessage(
    'Merci ! Votre carte de démonstration sera envoyée à l’adresse de test configurée.'
  );
  form.setCollectEmail(false);
  form.setAllowResponseEdits(false);
  form.setLimitOneResponsePerUser(false);

  form
    .addTextItem()
    .setTitle(Q_NAME)
    .setHelpText('Nom synthétique, par exemple « Adhérent 16 ». Aucune donnée réelle.')
    .setRequired(true);
  form.addMultipleChoiceItem().setTitle(Q_AGE).setChoiceValues(AGE_GROUPS).setRequired(true);
  form.addMultipleChoiceItem().setTitle(Q_ACT).setChoiceValues(ACTIVITIES).setRequired(true);
  form
    .addMultipleChoiceItem()
    .setTitle(Q_CONSENT)
    .setChoiceValues(['Oui', 'Non', 'Sans objet (majeur)'])
    .setHelpText('Pour un mineur : « Oui » seulement avec l’accord du représentant légal (démo).')
    .setRequired(true);

  console.log('createRegistrationForm_: questions ready');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  console.log('createRegistrationForm_: destination linked');
  return form;
}

function ensureFormSubmitTrigger_(ss) {
  ScriptApp.getProjectTriggers().forEach(trigger => {
    if (trigger.getHandlerFunction() === 'onFormSubmit') {
      ScriptApp.deleteTrigger(trigger);
    }
  });
  ScriptApp.newTrigger('onFormSubmit').forSpreadsheet(ss).onFormSubmit().create();
  console.log('ensureFormSubmitTrigger_: created');
}

function getAnswer_(namedValues, title) {
  const target = title.trim();
  const key = Object.keys(namedValues || {}).find(k => k.trim() === target);
  return key && namedValues[key] && namedValues[key].length
    ? String(namedValues[key][0]).trim()
    : '';
}

function nextMemberId_(membersSheet) {
  const last = membersSheet.getLastRow();
  let max = 0;
  if (last > 1) {
    const ids = membersSheet.getRange(2, 1, last - 1, 1).getValues().flat();
    ids.forEach(id => {
      const match = /^MJGG-(\d+)$/.exec(String(id).trim());
      if (match) max = Math.max(max, parseInt(match[1], 10));
    });
  }
  return 'MJGG-' + String(max + 1).padStart(3, '0');
}

/**
 * Builds a one-page PDF card with a QR code using a temporary Google Doc.
 */
function generateMembershipCard_(memberId, name, activity, ageGroup, cfg) {
  const org = (cfg && cfg.ORG_NAME) || ORG_NAME_DEFAULT;
  const tz = (cfg && cfg.TIMEZONE) || Session.getScriptTimeZone();
  const qrApi =
    (cfg && cfg.QR_API) ||
    'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=';
  const qrUrl = qrApi + encodeURIComponent('MJGG:' + memberId);

  let qrBlob = null;
  try {
    const response = UrlFetchApp.fetch(qrUrl, { muteHttpExceptions: true });
    if (response.getResponseCode() === 200) qrBlob = response.getBlob();
  } catch (err) {
    console.error('QR fetch failed: ' + err);
  }

  const doc = DocumentApp.create('mjgg-card-' + memberId + '-' + Date.now());
  const body = doc.getBody();

  const title = body.appendParagraph('CARTE DE MEMBRE — DÉMO');
  title
    .setAlignment(DocumentApp.HorizontalAlignment.CENTER)
    .setFontSize(20)
    .setBold(true)
    .setForegroundColor('#1b5e20');

  const orgPara = body.appendParagraph(org);
  orgPara.setAlignment(DocumentApp.HorizontalAlignment.CENTER).setFontSize(13).setBold(true);

  const note = body.appendParagraph(
    'Document de démonstration — données synthétiques, sans valeur officielle'
  );
  note
    .setAlignment(DocumentApp.HorizontalAlignment.CENTER)
    .setFontSize(9)
    .setItalic(true)
    .setForegroundColor('#666666');

  body.appendHorizontalRule();

  const table = body.appendTable([['', '']]);
  const left = table.getCell(0, 0);
  const namePara = left.getChild(0).asParagraph();
  namePara.setText('Membre : ' + name);
  namePara.setBold(true).setFontSize(14);
  left.appendParagraph('ID : ' + memberId).setFontSize(12);
  left.appendParagraph('Activité : ' + activity).setFontSize(12);
  left.appendParagraph("Tranche d'âge : " + ageGroup).setFontSize(12);

  const right = table.getCell(0, 1);
  const qrPara = right.getChild(0).asParagraph();
  qrPara.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  if (qrBlob) {
    qrPara.appendInlineImage(qrBlob).setWidth(130).setHeight(130);
    right
      .appendParagraph('QR = MJGG:' + memberId)
      .setFontSize(8)
      .setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  } else {
    qrPara.setText('[QR indisponible]');
  }

  body.appendParagraph('');
  body
    .appendParagraph(
      'Émis le ' + Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm')
    )
    .setFontSize(9)
    .setForegroundColor('#666666');
  body
    .appendParagraph('Projet de démonstration — aucune donnée réelle.')
    .setFontSize(8)
    .setForegroundColor('#888888');

  doc.saveAndClose();
  const file = DriveApp.getFileById(doc.getId());
  const pdf = file.getAs(MimeType.PDF).setName('carte-' + memberId + '.pdf');
  file.setTrashed(true);
  return pdf;
}

/** Diagnostic: run ping() alone to check that Apps Script executes at all. */
function ping() {
  console.log('pong — le script fonctionne');
}

/* ------------------------------------------------------------------ */
/* Day 3 — one-click attendance web app + monthly PDF report          */
/* ------------------------------------------------------------------ */

/**
 * Menu shown when the spreadsheet is opened.
 */
function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('Démo MJGG')
      .addItem('Générer le rapport mensuel maintenant', 'generateMonthlyReport')
      .addItem('Programmer le rapport mensuel (1er du mois)', 'installMonthlyReportTrigger')
      .addToUi();
  } catch (err) {
    // Menu not available in every context.
  }
}

/**
 * Web app entry point (Deploy > New deployment > Web app).
 * Serves the one-click attendance page.
 */
function doGet() {
  return HtmlService.createHtmlOutput(ATTENDANCE_HTML)
    .setTitle('Présence — MJGG (démo)')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * Data for the attendance page (called from the page via google.script.run).
 */
function getAttendanceData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Script non lié à une feuille.');
  const cfg = getConfigMap_(ss);
  const tz = cfg.TIMEZONE || ss.getSpreadsheetTimeZone();
  const today = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  const presentSet = {};
  readAttendance_(ss).forEach(function (r) {
    if (r.date === today && r.status === 'present') presentSet[r.member_id] = true;
  });
  const members = readMembers_(ss)
    .filter(function (m) { return m.status === 'active'; })
    .map(function (m) {
      return {
        member_id: m.member_id,
        display_name: m.display_name,
        activity: m.activity,
        present: !!presentSet[m.member_id]
      };
    });
  return {
    date: today,
    org: cfg.ORG_NAME || ORG_NAME_DEFAULT,
    activities: ACTIVITIES.slice(),
    members: members
  };
}

/**
 * Records one attendance for today. Idempotent: a second click on the same
 * day does not create a duplicate row.
 */
function recordAttendance(memberId) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const cfg = getConfigMap_(ss);
  const tz = cfg.TIMEZONE || ss.getSpreadsheetTimeZone();
  const now = new Date();
  const date = Utilities.formatDate(now, tz, 'yyyy-MM-dd');
  const ts = Utilities.formatDate(now, tz, 'yyyy-MM-dd HH:mm:ss');
  const member = readMembers_(ss).find(function (m) {
    return m.member_id === memberId && m.status === 'active';
  });
  if (!member) throw new Error('Membre inconnu ou inactif : ' + memberId);
  const already = readAttendance_(ss).some(function (r) {
    return r.date === date && r.member_id === memberId && r.status === 'present';
  });
  if (!already) {
    ss.getSheetByName(SHEET_ATTENDANCE).appendRow([
      ts, date, member.member_id, member.display_name, member.activity, 'present'
    ]);
  }
  return {
    ok: true,
    already: already,
    date: date,
    member_id: member.member_id,
    display_name: member.display_name,
    activity: member.activity
  };
}

/**
 * Demo helper: records today's attendance for three synthetic members using
 * the exact same function as the web app button (MJGG-001..003).
 */
function demoCheckInToday() {
  const result = ['MJGG-001', 'MJGG-002', 'MJGG-003'].map(function (id) {
    return recordAttendance(id);
  });
  console.log('demoCheckInToday: ' + JSON.stringify(result));
  return result;
}

/**
 * Builds and emails the monthly PDF report, then logs it in the Reports sheet.
 * With no argument it uses the current month (format yyyy-MM).
 */
function generateMonthlyReport(monthParam) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Ouvrez ce script depuis Google Sheets.');
  const cfg = getConfigMap_(ss);
  const tz = cfg.TIMEZONE || ss.getSpreadsheetTimeZone();
  const month =
    typeof monthParam === 'string' && /^\d{4}-\d{2}$/.test(monthParam)
      ? monthParam
      : Utilities.formatDate(new Date(), tz, 'yyyy-MM');
  const email = String(cfg.TEST_EMAIL || '').trim();
  if (!email) throw new Error('TEST_EMAIL est vide dans l’onglet Config.');

  const members = readMembers_(ss).filter(function (m) { return m.status === 'active'; });
  const rows = readAttendance_(ss).filter(function (r) {
    return String(r.date).slice(0, 7) === month && r.status === 'present';
  });

  const stats = ACTIVITIES.map(function (act) {
    const actMembers = members.filter(function (m) { return m.activity === act; });
    const actRows = rows.filter(function (r) { return r.activity === act; });
    const sessions = {};
    const presentMembers = {};
    actRows.forEach(function (r) {
      sessions[r.date] = true;
      presentMembers[r.member_id] = true;
    });
    const sessionCount = Object.keys(sessions).length;
    const markCount = actRows.length;
    return {
      activity: act,
      members: actMembers.length,
      sessions: sessionCount,
      marks: markCount,
      presentMembers: Object.keys(presentMembers).length,
      avgPerSession: sessionCount ? Math.round((markCount / sessionCount) * 10) / 10 : 0
    };
  });

  const totalMarks = rows.length;
  const uniquePresent = {};
  rows.forEach(function (r) { uniquePresent[r.member_id] = true; });
  const uniqueCount = Object.keys(uniquePresent).length;

  const pdf = buildMonthlyReportPdf_(month, stats, totalMarks, uniqueCount, members.length, cfg, tz);
  MailApp.sendEmail({
    to: email,
    subject: '[DÉMO MJGG] Rapport mensuel — ' + month,
    body:
      'Bonjour,\n\n' +
      'Veuillez trouver ci-joint le rapport mensuel de démonstration pour ' + month + '.\n' +
      'Présences pointées : ' + totalMarks + ' — membres présents : ' + uniqueCount + '.\n\n' +
      'Données synthétiques uniquement. Aucune donnée réelle.\n\n' +
      '— ' + (cfg.ORG_NAME || ORG_NAME_DEFAULT),
    attachments: [pdf],
    name: cfg.ORG_NAME || ORG_NAME_DEFAULT
  });

  ensureSheet_(ss, SHEET_REPORTS, REPORT_HEADERS);
  ss.getSheetByName(SHEET_REPORTS).appendRow([
    month,
    Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm:ss'),
    totalMarks,
    uniqueCount,
    email
  ]);

  const summary = {
    month: month,
    marks: totalMarks,
    uniqueMembers: uniqueCount,
    sentTo: email
  };
  console.log('Rapport mensuel envoyé : ' + JSON.stringify(summary));
  return summary;
}

/**
 * Adds deterministic synthetic attendance rows for the current month so the
 * monthly report has meaningful figures during the demo. Safe to run twice.
 */
function seedDemoAttendance() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const cfg = getConfigMap_(ss);
  const tz = cfg.TIMEZONE || ss.getSpreadsheetTimeZone();
  const month = Utilities.formatDate(new Date(), tz, 'yyyy-MM');
  const days = [5, 12, 19];
  const seen = {};
  readAttendance_(ss).forEach(function (r) { seen[r.member_id + '|' + r.date] = true; });
  const members = readMembers_(ss).filter(function (m) {
    return m.status === 'active' && m.member_id <= 'MJGG-015';
  });
  const sheet = ss.getSheetByName(SHEET_ATTENDANCE);
  let added = 0;
  days.forEach(function (d) {
    const date = month + '-' + String(d).padStart(2, '0');
    members.forEach(function (m, i) {
      if ((i + d) % 3 === 0) return;
      const key = m.member_id + '|' + date;
      if (seen[key]) return;
      sheet.appendRow([date + ' 17:30:00', date, m.member_id, m.display_name, m.activity, 'present']);
      seen[key] = true;
      added++;
    });
  });
  console.log('seedDemoAttendance: ' + added + ' présences synthétiques ajoutées pour ' + month);
  return added;
}

/**
 * Installs (or replaces) the monthly trigger: 1st of each month, around 8am.
 */
function installMonthlyReportTrigger() {
  installMonthlyReportTrigger_();
  console.log('Rapport mensuel programmé : 1er de chaque mois vers 8h.');
}

function installMonthlyReportTrigger_() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'generateMonthlyReport') {
      ScriptApp.deleteTrigger(t);
    }
  });
  ScriptApp.newTrigger('generateMonthlyReport').timeBased().onMonthDay(1).atHour(8).create();
}

function readMembers_(ss) {
  const sheet = ss.getSheetByName(SHEET_MEMBERS);
  if (!sheet || sheet.getLastRow() < 2) return [];
  return sheet
    .getRange(2, 1, sheet.getLastRow() - 1, MEMBER_HEADERS.length)
    .getValues()
    .map(function (r) {
      return {
        member_id: String(r[0]).trim(),
        created_at: r[1],
        display_name: String(r[2]).trim(),
        age_group: String(r[3]).trim(),
        activity: String(r[4]).trim(),
        guardian_consent: String(r[5]).trim(),
        status: String(r[6]).trim()
      };
    });
}

function readAttendance_(ss) {
  const sheet = ss.getSheetByName(SHEET_ATTENDANCE);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const cfg = getConfigMap_(ss);
  const tz = cfg.TIMEZONE || ss.getSpreadsheetTimeZone();
  return sheet
    .getRange(2, 1, sheet.getLastRow() - 1, ATTENDANCE_HEADERS.length)
    .getValues()
    .map(function (r) {
      const rawDate = r[1];
      const date =
        rawDate instanceof Date
          ? Utilities.formatDate(rawDate, tz, 'yyyy-MM-dd')
          : String(rawDate).trim().slice(0, 10);
      return {
        timestamp: r[0],
        date: date,
        member_id: String(r[2]).trim(),
        display_name: String(r[3]).trim(),
        activity: String(r[4]).trim(),
        status: String(r[5]).trim()
      };
    });
}

function buildMonthlyReportPdf_(month, stats, totalMarks, uniqueCount, activeMembers, cfg, tz) {
  const org = (cfg && cfg.ORG_NAME) || ORG_NAME_DEFAULT;
  const doc = DocumentApp.create('mjgg-report-' + month + '-' + Date.now());
  const body = doc.getBody();

  body
    .appendParagraph('RAPPORT MENSUEL — DÉMO')
    .setAlignment(DocumentApp.HorizontalAlignment.CENTER)
    .setFontSize(18)
    .setBold(true)
    .setForegroundColor('#1b5e20');
  body
    .appendParagraph(org)
    .setAlignment(DocumentApp.HorizontalAlignment.CENTER)
    .setFontSize(12)
    .setBold(true);
  body
    .appendParagraph('Période : ' + month + ' — document de démonstration, données synthétiques')
    .setAlignment(DocumentApp.HorizontalAlignment.CENTER)
    .setFontSize(9)
    .setItalic(true)
    .setForegroundColor('#666666');
  body.appendHorizontalRule();

  body.appendParagraph('Synthèse').setBold(true).setFontSize(13);
  body.appendParagraph(
    'Membres actifs : ' + activeMembers +
    ' — Présences pointées : ' + totalMarks +
    ' — Membres ayant participé : ' + uniqueCount
  );

  const header = ['Activité', 'Membres actifs', 'Séances', 'Présences', 'Membres présents', 'Moy./séance'];
  const data = [header].concat(
    stats.map(function (s) {
      return [
        s.activity,
        String(s.members),
        String(s.sessions),
        String(s.marks),
        String(s.presentMembers),
        String(s.avgPerSession)
      ];
    })
  );
  const table = body.appendTable(data);
  table.getRow(0).getCell(0).getChild(0).asParagraph().setBold(true);
  for (let c = 0; c < header.length; c++) {
    const cell = table.getRow(0).getCell(c);
    cell.setBackgroundColor('#e8f5e9');
    cell.getChild(0).asParagraph().setBold(true);
  }

  if (!totalMarks) {
    body.appendParagraph('Aucune présence pointée sur cette période.');
  }

  body.appendParagraph('');
  body.appendParagraph(
    'Généré le ' + Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm') + ' (fuseau ' + tz + ').'
  ).setFontSize(9).setForegroundColor('#666666');
  body.appendParagraph('Projet de démonstration — aucune donnée réelle.').setFontSize(8).setForegroundColor('#888888');

  doc.saveAndClose();
  const file = DriveApp.getFileById(doc.getId());
  const pdf = file.getAs(MimeType.PDF).setName('rapport-' + month + '.pdf');
  file.setTrashed(true);
  return pdf;
}

/* Attendance page (single file, no external assets). */
const ATTENDANCE_HTML =
'<!DOCTYPE html>' +
'<html><head><meta charset="utf-8"><base target="_top">' +
'<style>' +
'body{font-family:Arial,Helvetica,sans-serif;margin:0;padding:16px;background:#f6f8f7;color:#1c1c1c}' +
'h1{font-size:20px;margin:0 0 4px;color:#1b5e20}' +
'.warn{font-size:12px;color:#8a5a00;background:#fff4d6;border:1px solid #f0d58c;padding:8px;border-radius:6px;margin:8px 0 14px}' +
'.date{font-weight:bold;margin:10px 0}' +
'.acts{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}' +
'.act{padding:10px 14px;border-radius:20px;border:1px solid #9cc7a1;background:#fff;cursor:pointer;font-size:14px}' +
'.act.sel{background:#1b5e20;color:#fff;border-color:#1b5e20}' +
'.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px}' +
'.m{padding:14px 10px;border-radius:10px;border:1px solid #cfd8dc;background:#fff;font-size:15px;text-align:center;cursor:pointer}' +
'.m.present{background:#d8f0da;border-color:#1b5e20;color:#1b5e20;font-weight:bold}' +
'.m small{display:block;color:#607d8b;font-weight:normal;margin-top:2px}' +
'#msg{margin-top:12px;font-size:13px;color:#607d8b;min-height:18px}' +
'</style></head><body>' +
'<h1 id="org">Présence — MJGG</h1>' +
'<div class="warn">Démonstration : données synthétiques uniquement. N’enregistrez aucune personne réelle.</div>' +
'<div class="date" id="date">Chargement…</div>' +
'<div class="acts" id="acts"></div>' +
'<div class="grid" id="grid"></div>' +
'<div id="msg"></div>' +
'<script>' +
'var state={date:"",activities:[],members:[],selected:""};' +
'function load(){google.script.run.withSuccessHandler(render).withFailureHandler(err).getAttendanceData();}' +
'function err(e){document.getElementById("msg").textContent="Erreur : "+(e && e.message ? e.message : e);}' +
'function render(d){' +
'state.date=d.date;state.activities=d.activities;state.members=d.members;' +
'document.getElementById("org").textContent=d.org+" — Feuille de présence";' +
'document.getElementById("date").textContent="Date : "+d.date;' +
'if(!state.selected){state.selected=d.activities[0]||"";}' +
'var acts=document.getElementById("acts");acts.innerHTML="";' +
'd.activities.forEach(function(a){var b=document.createElement("button");b.className="act"+(a===state.selected?" sel":"");b.textContent=a;b.onclick=function(){state.selected=a;render(state);};acts.appendChild(b);});' +
'var grid=document.getElementById("grid");grid.innerHTML="";' +
'd.members.filter(function(m){return m.activity===state.selected;}).forEach(function(m){' +
'var b=document.createElement("button");b.className="m"+(m.present?" present":"");' +
'b.innerHTML=m.display_name+"<small>"+m.member_id+(m.present?" — présent ✓":"")+"</small>";' +
'b.onclick=function(){if(m.present){document.getElementById("msg").textContent=m.display_name+" est déjà marqué présent aujourd’hui.";return;}mark(m);};' +
'grid.appendChild(b);});' +
'}' +
'function mark(m){' +
'document.getElementById("msg").textContent="Enregistrement de "+m.display_name+"…";' +
'google.script.run.withSuccessHandler(function(r){' +
'state.members.forEach(function(x){if(x.member_id===r.member_id){x.present=true;}});' +
'render(state);' +
'document.getElementById("msg").textContent=r.display_name+" enregistré présent ("+r.date+")"+(r.already?" — déjà présent":"")+".";' +
'}).withFailureHandler(err).recordAttendance(m.member_id);' +
'}' +
'load();' +
'</script></body></html>';

