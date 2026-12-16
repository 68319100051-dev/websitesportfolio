/* Dedicated expressions and previously unillustrated adults, 2026-11-16. */
(() => {
  'use strict';
  const story = window.JOURNEY_STORY;
  const cast = story.cast;
  const additions = {
    jet: {sad: 'jet-sad', serious: 'jet-serious', pout: 'jet-pout'},
    mew: {think: 'mew-think', serious: 'mew-serious'},
    nut: {blush: 'nut-blush', gentle: 'nut-gentle', smile: 'nut-smile'},
    prapha: {shock: 'prapha-shock', surprised: 'prapha-shock', sad: 'prapha-sad', pout: 'prapha-pout'},
    ying: {sad: 'ying-sad', blush: 'ying-blush-v2', angry: 'ying-angry'},
    teacher: {smile: 'teacher-b-kind', gentle: 'teacher-b-kind', sad: 'teacher-b-sad'},
    mewmom: {neutral: 'mewmom-b-smile', smile: 'mewmom-b-smile', gentle: 'mewmom-b-smile', sad: 'mewmom-b-sad', cry: 'mewmom-b-sad'},
    mom: {neutral: 'mom-b-smile', smile: 'mom-b-smile', gentle: 'mom-b-smile'},
    auntie: {neutral: 'auntie-b-smile', smile: 'auntie-b-smile', laugh: 'auntie-b-smile'},
  };
  for (const [who, faces] of Object.entries(additions)) Object.assign(cast[who].faces, faces);
  const adults = ['mewmom', 'mom', 'auntie'];
  const nameToWho = Object.fromEntries(adults.map(who => [cast[who].name, who]));
  const counts = {mewmom: 0, mom: 0, auntie: 0};
  for (const [id, node] of Object.entries(story.nodes)) {
    const who = adults.includes(node.who) ? node.who : nameToWho[node.speaker];
    if (!who) continue;
    const sad = who === 'mewmom' && id.startsWith('s1grad_mewmom');
    const face = sad ? 'sad' : 'smile';
    node.who = who;
    node.speaker = cast[who].name;
    // These lines were compiled while the adults had no art. Add their close-up
    // to the existing cast for this line only; preserve the children behind it.
    node.cast = (node.cast || []).filter(c => !adults.includes(c.who)).map(c => ({...c, focus: false}));
    node.cast.push({who, face, focus: true});
    counts[who]++;
  }
  story.characterArtUpdate = {date: '2026-11-16', assets: 20, adults: counts};
})();
