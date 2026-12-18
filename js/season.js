/*
 * The turning of the year: which season it is where you are, a small invitation that changes
 * each week, and when the wheel next turns (solstice or equinox). Nothing is stored or sent:
 * the half of the world is guessed from your device's time zone, and can be flipped for a visit.
 *
 * RiverSeason.now({ south: true|false|undefined }) -> { season, south, title, line, invite, next, nextIn, nextDate }
 */
(function () {
  'use strict';
  var SOUTH_TZ = /^(Australia|Antarctica|Pacific\/(Auckland|Chatham|Fiji|Tongatapu|Apia|Noumea|Efate|Port_Moresby|Guadalcanal|Rarotonga|Tahiti|Norfolk)|America\/(Santiago|Punta_Arenas|Argentina|Buenos_Aires|Montevideo|Asuncion|Sao_Paulo|La_Paz|Lima)|Africa\/(Johannesburg|Maputo|Harare|Lusaka|Windhoek|Gaborone|Maseru|Mbabane|Blantyre|Lubumbashi|Luanda)|Indian\/(Mauritius|Reunion|Antananarivo))/;
  function guessSouth() { try { return SOUTH_TZ.test(Intl.DateTimeFormat().resolvedOptions().timeZone || ''); } catch (e) { return false; } }
  // Turnings of the wheel, as month and day (they wander by a day or so from year to year).
  var TURN = [[3, 20, 'march'], [6, 21, 'june'], [9, 22, 'september'], [12, 21, 'december']];
  var NAMES = {
    north: { march: 'the spring equinox', june: 'the summer solstice', september: 'the autumn equinox', december: 'the winter solstice' },
    south: { march: 'the autumn equinox', june: 'the winter solstice', september: 'the spring equinox', december: 'the summer solstice' }
  };
  var SEASONS = {
    winter: ['Winter', 'The year turns inward. Long nights, bare branches, seeds resting under the soil. Rest is part of the play too.', [
      'Go outside, or to a window, after dark for a few minutes, and let your eyes slowly find the stars.',
      'Find a bare tree and trace the shape of their branches with your eyes, the whole way to the tips.',
      'Notice who is still singing in the cold, and where the birds go to shelter.',
      'If you can, give yourself one early night this week, without apology.',
      'Light a candle, or simply pause, and name one thing you are carrying into the new year, and one you could set down.'
    ]],
    spring: ['Spring', 'Sap rises, buds swell, birds are busy. The play quickens.', [
      'Choose one bud near you, and visit them every few days to watch them open.',
      'Listen at first light for ten minutes. Who is singing first?',
      'Find the first flower that insects are visiting, and keep them company for a while.',
      'Plant something, even a single seed in a cup.',
      'Notice one thing that has returned since last spring, and welcome them back.'
    ]],
    summer: ['Summer', 'Long light, full growth, warm evenings. Abundance, and sometimes heat to tend.', [
      'Sit outside at dusk and watch the light change, until the first bat or star appears.',
      'Find shade under a tree on a hot day, and thank them for it.',
      'Leave a shallow dish of water out for birds and insects.',
      'Eat one meal outdoors this week, and notice who joins you.',
      'Check on a neighbour when the heat rises.'
    ]],
    autumn: ['Autumn', 'Harvest and letting go. Leaves fall, seeds scatter, the light softens.', [
      'Gather a few fallen leaves, and notice how many colours one tree holds.',
      'Find seeds on the move: on the wind, in fur, in a bird’s beak.',
      'Share something you have plenty of with someone who has less.',
      'Notice what you are ready to let fall this season.',
      'Watch the sunset a little earlier each evening this week.'
    ]]
  };
  function seasonOf(m, d, south) {
    var md = m * 100 + d, n;
    if (md >= 320 && md < 621) { n = 'spring'; } else if (md >= 621 && md < 922) { n = 'summer'; } else if (md >= 922 && md < 1221) { n = 'autumn'; } else { n = 'winter'; }
    if (south) { n = { spring: 'autumn', summer: 'winter', autumn: 'spring', winter: 'summer' }[n]; }
    return n;
  }
  function now(opts) {
    opts = opts || {};
    var south = typeof opts.south === 'boolean' ? opts.south : guessSouth();
    var t = opts.date || new Date(), y = t.getFullYear(), m = t.getMonth() + 1, d = t.getDate();
    var key = seasonOf(m, d, south), S = SEASONS[key];
    var today = Date.UTC(y, m - 1, d), next = null;
    for (var k = 0; k < 8 && !next; k++) {
      var tt = TURN[k % 4], yy = y + Math.floor(k / 4), when = Date.UTC(yy, tt[0] - 1, tt[1]);
      if (when > today) { next = { key: tt[2], when: when }; }
    }
    var week = Math.floor((today / 864e5 + 3) / 7);
    var days = Math.round((next.when - today) / 864e5);
    var dateLabel = '';
    try { dateLabel = new Date(next.when).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }); } catch (e) {}
    return {
      season: key, south: south, title: S[0], line: S[1], invite: S[2][week % S[2].length],
      next: NAMES[south ? 'south' : 'north'][next.key], nextIn: days, nextDate: dateLabel,
      nextLine: (days === 1 ? 'Tomorrow, around ' + dateLabel : 'In ' + days + ' days, around ' + dateLabel) + ', comes ' + NAMES[south ? 'south' : 'north'][next.key] + '.'
    };
  }
  var api = { now: now, guessSouth: guessSouth };
  if (typeof window !== 'undefined') { window.RiverSeason = api; }
  if (typeof module !== 'undefined') { module.exports = api; }
})();
