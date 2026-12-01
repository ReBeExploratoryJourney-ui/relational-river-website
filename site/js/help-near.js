/* Help near you: free support, as close to where someone is as the River can reach.
   Nothing here is sent anywhere. A chosen place is kept only on this device (localStorage 'rr.helpPlace').
   Every number below was checked against the service itself, a government page or a trusted directory (Nov 2026).
   For everywhere else, Find A Helpline (run by ThroughLine, which verifies helplines with the services directly)
   has a page for every country. Please re-check numbers at least twice a year. */
(function () {
  var FAH = function (cc) { return 'https://findahelpline.com/countries/' + cc.toLowerCase(); };

  // need keys: talk (someone to talk to), basics (shelter, warmth, food), money (debt and bills), health (care you can afford)
  var C = {
    US: {
      name: 'United States', emergency: '911',
      talk: [['988 Suicide & Crisis Lifeline', 'Call or text 988, free, any time, for anyone in emotional distress.', 'https://988lifeline.org', '988']],
      basics: [['211', 'Call or text 211, free, to reach local help with shelter, warming centres, food, rent and bills. They know what is near you.', 'https://www.211.org', '211'],
        ['findhelp.org', 'Search by ZIP code for free and low-cost food, housing, transport and more.', 'https://www.findhelp.org'],
        ['Feeding America', 'Find your nearest food bank and free food distributions by ZIP code.', 'https://www.feedingamerica.org/find-your-local-foodbank']],
      money: [['National Foundation for Credit Counseling', 'Nonprofit credit counsellors, many free or low-cost.', 'https://www.nfcc.org'],
        ['211', 'Local help with rent, utility bills and emergency costs.', 'https://www.211.org', '211']],
      health: [['Find a Health Center', 'Community health centres care for people with or without insurance, on a sliding scale by income.', 'https://findahealthcenter.hrsa.gov'],
        ['Free and charitable clinics', 'Search by ZIP code for free clinics near you.', 'https://nafcclinics.org/find-clinic/']]
    },
    CA: {
      name: 'Canada', emergency: '911',
      talk: [['9-8-8: Suicide Crisis Helpline', 'Call or text 9-8-8, any time, in English or French.', 'https://988.ca', '9-8-8'],
        ['Hope for Wellness Help Line', 'Emotional support for Indigenous Peoples across Canada, any time.', 'https://www.hopeforwellness.ca', '1-855-242-3310']],
      basics: [['211', 'Call 2-1-1 to find local shelters, food, and community and social services near you.', 'https://211.ca', '211']],
      money: [['211', 'Can point you to local help with bills, income support and free money advice.', 'https://211.ca', '211']],
      health: []
    },
    GB: {
      name: 'United Kingdom', emergency: '999',
      talk: [['Samaritans', 'Call 116 123, free, any time, about anything.', 'https://www.samaritans.org', '116 123']],
      basics: [['Shelter', 'Free housing and homelessness advice for England, including if you have nowhere to sleep tonight. Shelter Scotland and Shelter Cymru help in Scotland and Wales.', 'https://england.shelter.org.uk/get_help', '0808 800 4444'],
        ['Find a food bank', 'Trussell food banks across the UK.', 'https://www.trussell.org.uk']],
      money: [['StepChange', 'Free debt advice, by phone or online.', 'https://www.stepchange.org', '0800 138 1111'],
        ['National Debtline', 'Free, confidential debt advice for England, Wales and Scotland.', 'https://nationaldebtline.org', '0808 808 4000']],
      health: [['NHS 111', 'Call 111, free, for urgent health help when it is not an emergency.', 'https://111.nhs.uk', '111']]
    },
    IE: {
      name: 'Ireland', emergency: '112 or 999',
      talk: [['Samaritans Ireland', 'Freephone 116 123, any time, about anything.', 'https://www.samaritans.org/ireland/samaritans-ireland/', '116 123'],
        ['Text About It', 'Text HELLO to 50808, free, any time.', 'https://text50808.ie']],
      basics: [['Your local authority', 'If you are homeless or about to be, your city or county council is where help with emergency accommodation begins; the Housing Agency lists every council’s homeless service. In the Dublin region, the homeless freephone is 1800 707 707.', 'https://www.housingagency.ie/housing-information/homeless-services/homeless-directory', '1800 707 707', 'Dublin homeless freephone: 1800 707 707'],
        ['Threshold', 'Freephone advice for renters, including if you are at risk of losing your home.', 'https://www.threshold.ie', '1800 454 454']],
      money: [['MABS', 'The state’s free, confidential money advice and budgeting service.', 'https://www.mabs.ie', '0818 07 2000']],
      health: [['HSE Live', 'Information about health services near you, including medical cards and free care.', 'https://www2.hse.ie/contact/', '1800 700 700']]
    },
    AU: {
      name: 'Australia', emergency: '000',
      talk: [['Lifeline', 'Call 13 11 14, free, any time. You can also text or chat online.', 'https://www.lifeline.org.au', '13 11 14'],
        ['13YARN', 'Crisis support by and for Aboriginal and Torres Strait Islander peoples.', 'https://www.13yarn.org.au', '13 92 76']],
      basics: [['Ask Izzy', 'Free and anonymous: find a place to stay, a meal, health care and more near you, by postcode.', 'https://askizzy.org.au']],
      money: [['National Debt Helpline', 'Free, independent financial counselling.', 'https://ndh.org.au', '1800 007 007'],
        ['Mob Strong Debt Help', 'Free debt help for Aboriginal and Torres Strait Islander peoples.', 'https://financialrights.org.au/getting-help/mob-strong-debt-help/', '1800 808 488']],
      health: []
    },
    NZ: {
      name: 'Aotearoa New Zealand', emergency: '111',
      talk: [['1737, Need to talk?', 'Free call or text 1737, any time, to talk with a trained counsellor.', 'https://1737.org.nz', '1737']],
      basics: [['Citizens Advice Bureau', 'Free help finding local support with housing, food, income and more.', 'https://www.cab.org.nz', '0800 367 222']],
      money: [['MoneyTalks', 'Free financial helpline with trained financial mentors. You can also text 4029.', 'https://www.moneytalks.co.nz', '0800 345 123']],
      health: [['Healthline', 'Free health advice from registered nurses, any time.', '', '0800 611 116']]
    },
    PT: {
      name: 'Portugal', emergency: '112',
      talk: [['Linha de Prevenção do Suicídio e Apoio Psicológico', 'Call 1411, any time.', 'https://findahelpline.com/countries/pt', '1411'],
        ['SNS 24, aconselhamento psicológico', 'Call 808 24 24 24 and choose option 4 to talk with a psychologist, any time.', 'https://www.sns24.gov.pt', '808 24 24 24']],
      basics: [['Linha Nacional de Emergência Social', 'Call 144, free, any time, for urgent help with shelter and social protection.', 'https://www2.gov.pt/en/guias/cuidador-informal/linha-de-emergencia-social', '144']],
      money: [['Segurança Social', 'Social security support and benefits.', 'https://www.seg-social.pt', '300 502 502']],
      health: [['SNS 24', 'The national health line, any time.', 'https://www.sns24.gov.pt', '808 24 24 24']]
    },
    ES: {
      name: 'Spain', emergency: '112',
      talk: [['Línea 024', 'Call 024, free and confidential, any time, if you are struggling.', 'https://www.sanidad.gob.es/linea024/home.htm', '024']],
      basics: [['Servicios sociales de tu ayuntamiento', 'Your town hall’s social services can help with emergency housing, food and income support.', ''],
        ['Cáritas', 'Support with food, housing and more through local parishes and centres.', 'https://www.caritas.es']],
      money: [],
      health: []
    },
    MX: {
      name: 'México', emergency: '911',
      talk: [['Línea de la Vida', 'Call 800 911 2000, free and confidential, any time.', 'https://www.gob.mx/conasama/articulos/linea-de-la-vida-800-911-2000', '800 911 2000']],
      basics: [], money: [], health: []
    },
    BR: {
      name: 'Brasil', emergency: '192 (ambulance) or 190 (police)',
      talk: [['CVV, Centro de Valorização da Vida', 'Call 188, free, any time, or chat online.', 'https://cvv.org.br', '188']],
      basics: [['CRAS', 'Your local Centro de Referência de Assistência Social can help with food, shelter and social support.', '']],
      money: [], health: []
    },
    KE: {
      name: 'Kenya', emergency: '999 or 112',
      talk: [['Kenya Red Cross', 'Call 1199, toll-free, any time, for emotional support and urgent help. Free on most networks.', 'https://www.redcross.or.ke', '1199'],
        ['Befrienders Kenya', 'Free, confidential support by phone, SMS and WhatsApp on weekdays, 9am to 5pm.', 'https://findahelpline.com/organizations/befrienders-kenya', '0722 178 177']],
      basics: [], money: [], health: []
    },
    ZA: {
      name: 'South Africa', emergency: '112 from a mobile phone, 10111 for the police or 10177 for an ambulance',
      talk: [['SADAG Suicide Crisis Helpline', 'Call 0800 567 567, toll-free, any time.', 'https://www.sadag.org', '0800 567 567'],
        ['LifeLine South Africa', 'National counselling line.', 'https://findahelpline.com/countries/za', '0861 322 322']],
      basics: [['SASSA', 'The South African Social Security Agency, for social grants and relief.', 'https://www.sassa.gov.za', '0800 60 10 11']],
      money: [], health: []
    },
    PE: {
      name: 'Perú', emergency: '105 (police) or 106 (ambulance)',
      talk: [['Línea 113 Salud, opción 5', 'Call 113, free, any time, and choose mental health (option 5) to talk with a psychologist. You can also write on WhatsApp to 955 557 000.', 'https://www.gob.pe/institucion/minsa/noticias/1445771-minsa-ofrece-atencion-gratuita-en-salud-mental-ante-casos-de-violencia-y-acoso-escolar', '113']],
      basics: [], money: [],
      health: [['Línea 113 Salud', 'Free health guidance from the Ministry of Health, any time. Community Mental Health Centres (Centros de Salud Mental Comunitaria) also offer free care.', '', '113']]
    },
    DE: {
      name: 'Deutschland', emergency: '112 (police: 110)',
      talk: [['TelefonSeelsorge', 'Free, anonymous, any time: 0800 111 0 111, 0800 111 0 222 or 116 123. Chat and email too.', 'https://www.telefonseelsorge.de', '0800 111 0 111']],
      basics: [['Sozialamt and Wohnungslosenhilfe', 'Your town’s social services office and local homelessness services can help with emergency housing, food and income support.', '']],
      money: [['Caritas Schuldnerberatung', 'Debt counselling in person, by phone or online.', 'https://www.caritas.de']],
      health: [['Ärztlicher Bereitschaftsdienst', 'Call 116117 for a doctor outside surgery hours when it is not an emergency.', '', '116117']]
    },
    FR: {
      name: 'France', emergency: '15 (SAMU) or 112',
      talk: [['3114', 'The national suicide prevention line: free, confidential, any time.', 'https://3114.fr', '3114'],
        ['SOS Amitié', 'Free, anonymous listening, any time. In English: 01 46 21 46 46, 3pm to 11pm.', 'https://www.sos-amitie.com', '09 72 39 40 50']],
      basics: [['115, Samu social', 'Call 115, free, for emergency shelter, or to help someone sleeping outside.', 'https://solidarites.gouv.fr/tous-les-contacts-utiles', '115']],
      money: [], health: []
    }
  };
  var QUICK = ['US', 'CA', 'GB', 'IE', 'AU', 'NZ', 'PT', 'ES', 'MX', 'BR'];
  var ALL = ('AF AX AL DZ AS AD AO AI AG AR AM AW AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BA BW BR BN BG BF BI CV KH CM CA KY CF TD CL CN CO KM CG CD CK CR CI HR CU CW CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FK FO FJ FI FR GF PF GA GM GE DE GH GI GR GL GD GP GU GT GG GN GW GY HT HN HK HU IS IN ID IR IQ IE IM IL IT JM JP JE JO KZ KE KI KP KR XK KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MQ MR MU YT MX FM MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU MK MP NO OM PK PW PS PA PG PY PE PH PN PL PT PR QA RE RO RU RW BL SH KN LC MF PM VC WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TK TO TT TN TR TM TC TV UG UA AE GB US UY UZ VU VA VE VN VG VI WF EH YE ZM ZW').split(' ');
  var ALIAS = { usa: 'US', 'united states of america': 'US', america: 'US', us: 'US', uk: 'GB', britain: 'GB', 'great britain': 'GB', england: 'GB', scotland: 'GB', wales: 'GB', 'northern ireland': 'GB', eire: 'IE', 'éire': 'IE', aotearoa: 'NZ', mexico: 'MX', brazil: 'BR', 'españa': 'ES', kenia: 'KE', alemania: 'DE', allemagne: 'DE', germania: 'DE', francia: 'FR', frankreich: 'FR', sudafrica: 'ZA', 'afrique du sud': 'ZA', suedafrika: 'ZA' };

  var dn = null;
  try { dn = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (x) {}
  var nameOf = function (cc) { if (C[cc]) { return C[cc].name; } try { return (dn && dn.of(cc)) || cc; } catch (x) { return cc; } };
  var fold = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim(); };
  var index = null;
  var buildIndex = function () {
    index = {};
    ALL.forEach(function (cc) { index[fold(nameOf(cc))] = cc; index[fold(cc)] = index[fold(cc)] || cc; });
    Object.keys(ALIAS).forEach(function (k) { index[fold(k)] = ALIAS[k]; });
    try { var loc = new Intl.DisplayNames([navigator.language || 'en'], { type: 'region' }); ALL.forEach(function (cc) { var n = fold(loc.of(cc)); if (n && !index[n]) { index[n] = cc; } }); } catch (x) {}
  };
  var match = function (text) {
    if (!index) { buildIndex(); }
    var t = fold(text); if (!t) { return null; }
    if (index[t]) { return index[t]; }
    var hits = Object.keys(index).filter(function (k) { return k.indexOf(t) === 0; });
    var codes = hits.map(function (k) { return index[k]; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
    return codes.length === 1 ? codes[0] : null;
  };
  var saved = function () { try { var v = localStorage.getItem('rr.helpPlace'); return v && /^[A-Z]{2}$/.test(v) ? v : null; } catch (x) { return null; } };
  var save = function (cc) { try { if (cc) { localStorage.setItem('rr.helpPlace', cc); } else { localStorage.removeItem('rr.helpPlace'); } } catch (x) {} };
  // Order the quick choices so a browser's own region (read locally, never sent) comes first.
  var quick = function () {
    var r = ''; try { r = (navigator.language || '').split('-')[1] || ''; } catch (x) {}
    r = r.toUpperCase();
    return QUICK.indexOf(r) > 0 ? [r].concat(QUICK.filter(function (c) { return c !== r; })) : QUICK.slice();
  };
  var TITLES = { talk: 'Someone to talk to', basics: 'A safe place to sleep, warmth and food', money: 'Money, debt and bills', health: 'Health care you can afford' };
  var item = function (row) { return { name: row[0], text: row[1], href: row[2] || '', tel: row[3] ? 'tel:' + row[3].replace(/[^0-9+]/g, '') : '', callLabel: row[3] ? (row[4] || 'Call ' + row[3]) : '' }; };
  var forPlace = function (cc, needs) {
    needs = (needs && needs.length ? needs : ['talk', 'basics']).slice();
    if (needs.indexOf('talk') < 0) { needs.push('talk'); }
    var c = C[cc], name = nameOf(cc), groups = [];
    needs.forEach(function (n) {
      var rows = c && c[n] ? c[n].map(item) : [];
      if (n === 'talk') { rows.push({ name: 'More free helplines in ' + name, text: 'Find A Helpline lists helplines checked with the services themselves, by phone, text or chat.', href: FAH(cc), tel: '', callLabel: '' }); }
      if (!rows.length && n === 'basics') { rows.push({ name: 'Local help', text: 'Town or city councils, social services, food banks, places of worship, libraries and community centres can often point you to shelter, food and warmth nearby. Mutual aid groups may be close by too.', href: '', tel: '', callLabel: '' }); }
      if (!rows.length && n === 'money') { rows.push({ name: 'Free money advice', text: 'Many places have free, nonprofit or government money and debt advice. Your local council, social services or a community advice centre can usually point you to it. Be wary of anyone asking for large fees upfront.', href: '', tel: '', callLabel: '' }); }
      if (!rows.length && n === 'health') { rows.push({ name: 'Low-cost care', text: 'Public clinics, community health centres and some charities offer free or low-cost care. A local helpline or social services can help you find one.', href: '', tel: '', callLabel: '' }); }
      groups.push({ title: TITLES[n], items: rows });
    });
    var emergency = c ? 'If you or someone else is in danger right now, call ' + c.emergency + '.' : 'If you or someone else is in danger right now, call your local emergency number. In the European Union and many other places, 112 works from any mobile phone.';
    return { code: cc, name: name, emergency: emergency, groups: groups, curated: !!c };
  };
  // Map an inlet answer to a likely country, only as a starting suggestion.
  var fromAnswer = function (where) {
    var m = { socal: 'US', gulf: 'US', north: 'US', aus: 'AU', peru: 'PE', eaf: 'KE', saf: 'ZA' };
    var w = Array.isArray(where) ? where : (where ? [where] : []);
    for (var i = 0; i < w.length; i++) { if (m[w[i]]) { return m[w[i]]; } }
    return null;
  };
  // The country list behind the type-ahead field lives outside the page's re-rendered markup, so it is built once.
  var fillList = function () {
    var el = document.getElementById('rrCountries');
    if (!el) { el = document.createElement('datalist'); el.id = 'rrCountries'; document.body.appendChild(el); }
    if (el.childNodes.length) { return; }
    var names = ALL.map(nameOf).sort(function (a, b) { return a.localeCompare(b); });
    names.forEach(function (n) { var o = document.createElement('option'); o.value = n; el.appendChild(o); });
  };
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fillList); } else { fillList(); }
  window.RiverHelp = { forPlace: forPlace, match: match, nameOf: nameOf, saved: saved, save: save, quick: quick, fromAnswer: fromAnswer, fillList: fillList, curated: QUICK.slice() };
})();
