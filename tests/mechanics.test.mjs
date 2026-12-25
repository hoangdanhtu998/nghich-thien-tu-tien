// Test ba cơ chế mới và đo chi phí. Chạy: npm test
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {daoVan, tamMaRisk, resolveBreakthrough, tribulationAt} from '../src/mechanics.js';

test('đạo vận: sáu môn phái có bầu trời riêng, thông số hợp lệ', () => {
  const skies = new Set();
  for (let s = 0; s < 6; s++) {
    const d = daoVan(s);
    skies.add(d.sky);
    assert.ok(d.fog > 0 && d.fog < 0.05, `sương môn ${s}`);
    assert.ok(d.key > 0.8 && d.key < 1.2, `đèn chính môn ${s}`);
  }
  assert.equal(skies.size, 6, 'mỗi môn phái một màu trời');
});

test('đạo vận: id ngoài phạm vi được kẹp, không lỗi', () => {
  assert.equal(daoVan(-3), daoVan(0));
  assert.equal(daoVan(99), daoVan(5));
  assert.equal(daoVan(NaN), daoVan(0));
});

test('tâm ma: rủi ro tăng theo tầng, không vượt 0,35', () => {
  let prev = -1;
  for (let s = 0; s < 20; s++) {
    const r = tamMaRisk(s, 0);
    assert.ok(r > prev, `tầng ${s} phải cao hơn tầng ${s - 1}`);
    assert.ok(r >= 0 && r <= 0.35);
    prev = r;
  }
});

test('tâm ma: tâm vững giảm rủi ro, tối đa một nửa', () => {
  assert.ok(tamMaRisk(10, 100) < tamMaRisk(10, 0));
  assert.equal(tamMaRisk(10, 100), tamMaRisk(10, 0) / 2);
});

test('tâm ma: roll quyết định có gặp không và mất bao nhiêu', () => {
  const hit = resolveBreakthrough(5, 0, 0);
  assert.equal(hit.demon, true);
  assert.equal(hit.practiceLoss, 0.2);
  const pass = resolveBreakthrough(5, 0, 0.999);
  assert.equal(pass.demon, false);
  assert.equal(pass.practiceLoss, 0);
});

test('thiên kiếp: chỉ ở tầng 3, 6, 9, 12, 15, 18', () => {
  for (let s = 0; s < 20; s++) {
    const t = tribulationAt(s);
    const expect = s >= 3 && s % 3 === 0 && s <= 19;
    assert.equal(t !== null, expect, `tầng ${s}`);
  }
});

test('thiên kiếp: số tia sét không vượt 12, sát thương tăng theo tầng', () => {
  let prev = 0;
  for (const s of [3, 6, 9, 12, 15, 18]) {
    const t = tribulationAt(s);
    assert.ok(t.bolts <= 12, `tầng ${s} có ${t.bolts} tia`);
    assert.ok(t.damage > prev);
    prev = t.damage;
  }
});

test('đo chi phí: 100.000 lần gọi mỗi hàm', (t) => {
  const N = 100000;
  const time = (label, fn) => {
    const start = performance.now();
    let sink = 0;
    for (let i = 0; i < N; i++) sink += fn(i) ? 1 : 0;
    const ms = performance.now() - start;
    t.diagnostic(`${label}: ${ms.toFixed(2)} ms cho ${N} lần (${(ms * 1000 / N).toFixed(3)} µs/lần), kết quả ${sink}`);
    return ms;
  };
  const a = time('daoVan', i => daoVan(i));
  const b = time('tamMaRisk', i => tamMaRisk(i % 20, i % 101) > 0.1);
  const c = time('tribulationAt', i => tribulationAt(i % 22) !== null);
  // Ngưỡng rất rộng, chỉ để bắt lỗi chi phí bất thường.
  assert.ok(a < 500 && b < 500 && c < 500, 'mỗi hàm phải dưới 500 ms cho 100.000 lần');
});
