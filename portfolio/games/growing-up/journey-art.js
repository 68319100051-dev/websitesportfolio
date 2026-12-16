/* Dedicated background art added 2026-11-16. Loaded after all authored story modules. */
(() => {
  'use strict';
  const story = window.JOURNEY_STORY;
  const places = story.places;
  const originalPlaceBg = Object.fromEntries(Object.entries(places).map(([id, p]) => [id, p.bg]));
  const dedicated = ['home', 'canteen', 'library', 'corridor', 'stairs', 'tree', 'road', 'tent', 'bus', 'museum', 'office', 'hall'];
  for (const id of dedicated) if (places[id]) places[id].bg = id;
  Object.assign(places, {
    market: {name: 'ตลาดเย็น · แผงผักแม่มิ้ว', icon: '◍', bg: 'market'},
    kindergarten: {name: 'หน้าอาคารอนุบาล', icon: '⌂', bg: 'kindergarten'},
    'jet-workbench': {name: 'มุมซ่อมของเจ็ท', icon: '⚒', bg: 'jet-workbench'},
  });

  const specialScenes = {
    a_market: 'market',
    a_jet_house: 'jet-workbench',
    l_fers_fence: 'kindergarten',
    d88_a_gate: 'kindergarten',
  };
  const groups = [];
  for (const [id, scene] of Object.entries(story.scenes)) {
    const oldBg = scene.bg || originalPlaceBg[scene.place] || 'classroom';
    let newBg = oldBg;
    if (specialScenes[id]) {
      scene.place = specialScenes[id];
      newBg = specialScenes[id];
    } else if (dedicated.includes(scene.place) && oldBg === originalPlaceBg[scene.place]) {
      newBg = scene.place;
    }
    // The cleaning-duty scene is explicitly after lessons, with chairs put up.
    if (id === 'd88_a_classroom') newBg = 'classroom-evening';
    if (newBg !== oldBg) {
      scene.bg = newBg;
      groups.push({id, oldBg, newBg, place: scene.place});
    }
  }
  // Longest prefix wins, so one scene's branches never inherit a shorter scene's art.
  groups.sort((a, b) => b.id.length - a.id.length);
  let changed = 0;
  for (const [id, node] of Object.entries(story.nodes)) {
    const group = groups.find(g => id === g.id || id.startsWith(g.id + '_'));
    if (group && (!node.bg || node.bg === group.oldBg)) {
      node.bg = group.newBg;
      if (node.place) node.place = group.place;
      changed++;
    } else if (dedicated.includes(node.place) && node.bg === originalPlaceBg[node.place]) {
      node.bg = node.place;
      changed++;
    }
    // The market episode also has older standalone nodes without place metadata.
    if (/^mew64(?:_|$)/.test(id) && node.bg === 'snack') node.bg = 'market';
    // Graduation moves from the hall to the schoolyard after the ceremony.
    if (/^s1grad_[1-6]$/.test(id)) node.bg = 'hall';
  }
  if (story.nodes.s1grad) story.nodes.s1grad.bg = 'hall';
  story.artUpdate = {date: '2026-11-16', backgrounds: 17, sceneGroups: groups.length, nodesUpdated: changed};
})();
