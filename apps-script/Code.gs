/**
 * MJRA — fictional youth-center automation demo (Week 1, Day 2)
 * ---------------------------------------------------------------
 * DEMONSTRATION PROJECT — fictional organization, synthetic data only.
 * Never put real personal data (especially children's data) in this project.
 *
 * Bound script: open the Google Sheet, then Extensions > Apps Script,
 * paste this file, run setupDemo(), and authorize.
 */

const ORG_NAME_DEFAULT = 'Maison des Jeunes Rêve & Action (fictif)';

const SHEET_MEMBERS = 'Members';
const SHEET_ATTENDANCE = 'Attendance';
const SHEET_CONFIG = 'Config';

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
  ['ORG_NAME', ORG_NAME_DEFAULT, 'Nom de l’organisation fictive'],
  ['TEST_EMAIL', '', 'Adresse qui reçoit tous les emails de démo (jamais les adresses synthétiques)'],
  ['TIMEZONE', '', 'Fuseau horaire (rempli par setupDemo)'],
  ['AI_MODE', 'template', 'template = aucun appel IA externe'],
  ['FORM_ID', '', 'Identifiant du Google Form'],
  ['FORM_URL', '', 'Lien du Google Form'],
  ['QR_API', 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=', 'Service de génération QR']
];

const SYNTHETIC_MEMBERS = [
  ['MJRA-001', '2026-12-01 09:00:00', 'Adhérent 01', '12-14', 'Théâtre', 'Oui', 'active'],
  ['MJRA-002', '2026-12-01 09:00:00', 'Adhérent 02', '12-14', 'Théâtre', 'Oui', 'active'],
  ['MJRA-003', '2026-12-01 09:00:00', 'Adhérent 03', '15-17', 'Théâtre', 'Oui', 'active'],
  ['MJRA-004', '2026-12-01 09:00:00', 'Adhérent 04', '12-14', 'Football', 'Oui', 'active'],
  ['MJRA-005', '2026-12-01 09:00:00', 'Adhérent 05', '15-17', 'Football', 'Oui', 'active'],
  ['MJRA-006', '2026-12-01 09:00:00', 'Adhérent 06', '18-25', 'Football', 'Sans objet (majeur)', 'active'],
  ['MJRA-007', '2026-12-01 09:00:00', 'Adhérent 07', '12-14', 'Informatique', 'Oui', 'active'],
  ['MJRA-008', '2026-12-01 09:00:00', 'Adhérent 08', '15-17', 'Informatique', 'Oui', 'active'],
  ['MJRA-009', '2026-12-01 09:00:00', 'Adhérent 09', '18-25', 'Informatique', 'Sans objet (majeur)', 'active'],
  ['MJRA-010', '2026-12-01 09:00:00', 'Adhérent 10', '12-14', 'Musique', 'Oui', 'active'],
  ['MJRA-011', '2026-12-01 09:00:00', 'Adhérent 11', '15-17', 'Musique', 'Oui', 'active'],
  ['MJRA-012', '2026-12-01 09:00:00', 'Adhérent 12', '18-25', 'Musique', 'Sans objet (majeur)', 'active'],
  ['MJRA-013', '2026-12-01 09:00:00', 'Adhérent 13', '15-17', 'Aide aux devoirs', 'Oui', 'active'],
  ['MJRA-014', '2026-12-01 09:00:00', 'Adhérent 14', '12-14', 'Aide aux devoirs', 'Oui', 'active'],
  ['MJRA-015', '2026-12-01 09:00:00', 'Adhérent 15', '18-25', 'Aide aux devoirs', 'Sans objet (majeur)', 'active']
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
    subject: '[DÉMO MJRA] Carte de membre — ' + memberId,
    body:
      'Bonjour,\n\n' +
      'Voici la carte de membre de démonstration pour ' + name + ' (' + memberId + ').\n\n' +
      'Projet de démonstration : organisation fictive, données synthétiques. Aucune donnée réelle.\n\n' +
      '— ' + (cfg.ORG_NAME || ORG_NAME_DEFAULT),
    attachments: [pdf],
    name: cfg.ORG_NAME || ORG_NAME_DEFAULT
  });

  console.log('Carte envoyée à ' + email + ' pour ' + memberId);
}

/**
 * Manual test: generates and emails a card for synthetic member MJRA-001.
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
  const pdf = generateMembershipCard_('MJRA-001', 'Adhérent 01', 'Théâtre', '12-14', cfg);
  MailApp.sendEmail({
    to: email,
    subject: '[DÉMO MJRA] Test carte — MJRA-001',
    body:
      'Test manuel de la carte de démonstration.\n\n' +
      'Organisation fictive, données synthétiques. Aucune donnée réelle.',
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
  const form = FormApp.create('Inscription — MJRA (démo fictive)');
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
    .setHelpText('Nom fictif, par exemple « Adhérent 16 ». Aucune donnée réelle.')
    .setRequired(true);
  form.addMultipleChoiceItem().setTitle(Q_AGE).setChoiceValues(AGE_GROUPS).setRequired(true);
  form.addMultipleChoiceItem().setTitle(Q_ACT).setChoiceValues(ACTIVITIES).setRequired(true);
  form
    .addMultipleChoiceItem()
    .setTitle(Q_CONSENT)
    .setChoiceValues(['Oui', 'Non', 'Sans objet (majeur)'])
    .setHelpText('Pour un mineur : « Oui » seulement avec l’accord du représentant légal (démo fictive).')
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
      const match = /^MJRA-(\d+)$/.exec(String(id).trim());
      if (match) max = Math.max(max, parseInt(match[1], 10));
    });
  }
  return 'MJRA-' + String(max + 1).padStart(3, '0');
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
  const qrUrl = qrApi + encodeURIComponent('MJRA:' + memberId);

  let qrBlob = null;
  try {
    const response = UrlFetchApp.fetch(qrUrl, { muteHttpExceptions: true });
    if (response.getResponseCode() === 200) qrBlob = response.getBlob();
  } catch (err) {
    console.error('QR fetch failed: ' + err);
  }

  const doc = DocumentApp.create('mjra-card-' + memberId + '-' + Date.now());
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
    'Document de démonstration — données fictives, sans valeur officielle'
  );
  note
    .setAlignment(DocumentApp.HorizontalAlignment.CENTER)
    .setFontSize(9)
    .setItalic(true)
    .setForegroundColor('#666666');

  body.appendHorizontalRule();

  const table = body.appendTable([['', '']]);
  const left = table.getCell(0, 0);
  left.getChild(0).asParagraph().setText('Membre : ' + name).setBold(true).setFontSize(14);
  left.appendParagraph('ID : ' + memberId).setFontSize(12);
  left.appendParagraph('Activité : ' + activity).setFontSize(12);
  left.appendParagraph("Tranche d'âge : " + ageGroup).setFontSize(12);

  const right = table.getCell(0, 1);
  const qrPara = right.getChild(0).asParagraph();
  qrPara.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  if (qrBlob) {
    qrPara.appendInlineImage(qrBlob).setWidth(130).setHeight(130);
    right
      .appendParagraph('QR = MJRA:' + memberId)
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
