import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tabs, type Area } from '../lib/report';
import { areaForPath, activeTopic, pageIndex, routes, sectionHref, type Section } from '../lib/routes';

test('Cada sección y pestaña se puede abrir directamente', () => {
  for (const area of Object.keys(routes) as Area[]) assert.equal(areaForPath(routes[area]), area);
  for (const area of Object.keys(tabs) as Section[]) {
    for (const topic of tabs[area]) {
      const url = new URL(sectionHref(area, topic), 'http://localhost');
      assert.equal(areaForPath(url.pathname), area);
      assert.equal(activeTopic(area, url.searchParams.get('vista')), topic);
    }
  }
});
test('Ignora pestañas incompatibles y limita páginas fuera de rango', () => {
  assert.equal(activeTopic('profile', 'matches'), 'profile');
  assert.equal(activeTopic('league', 'vp'), 'store');
  assert.equal(pageIndex('3', 31, 15), 2);
  assert.equal(pageIndex('123', 30, 15), 1);
  for (const input of [null, '', '0', '-1', '1.2', 'abc']) assert.equal(pageIndex(input, 100, 15), 0);
  assert.equal(pageIndex('5', 0, 15), 0);
});
