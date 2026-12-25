// Test logic lõi: cảnh giới và bộ đệm combo. Không cần DOM hay trình duyệt.
// Chạy: npm test
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {realms,duration,requirement,fmt,practice,stages} from '../src/van-kiep/realms.js';
import {phrase,press} from '../src/van-kiep/combo.js';

test('200 cảnh giới = 20 tầng × 10 trọng', () => {
  assert.equal(realms.length, 200);
  assert.equal(stages.length, 20);
  assert.equal(new Set(realms).size, 200, 'tên cảnh giới phải không trùng');
  assert.match(realms[0], /Phàm Nhân · 1 trọng/);
  assert.match(realms[199], /Vạn Kiếp · 10 trọng/);
});

test('thời gian tu luyện tăng dần đến cảnh giới cuối', () => {
  for (let i = 1; i < 199; i++) {
    assert.ok(duration(i) > duration(i - 1), `cảnh giới ${i} phải dài hơn ${i - 1}`);
  }
  assert.equal(requirement(0), Math.round(duration(0) * 0.38));
});

test('practice không vượt quá thời gian cảnh giới', () => {
  const s = {level: 0, practice: 0};
  practice(s, 1e9);
  assert.equal(s.practice, duration(0));
  practice(s, -50);
  assert.equal(s.practice, duration(0), 'số âm không được làm giảm');
});

test('fmt hiển thị phút, giờ, ngày', () => {
  assert.equal(fmt(0), '0 phút');
  assert.equal(fmt(90), '2 phút');
  assert.equal(fmt(3600 + 60), '1 giờ 1 phút');
  assert.equal(fmt(86400 + 60), '1 ngày 0 giờ 1 phút');
});

function feed(f, keys, school, id, level, start) {
  let now = start, out = null;
  for (const k of keys) {
    now += 100;
    out = press(f, k, now, school, [id], level);
  }
  return out;
}

test('phrase: 6 phím, chỉ dùng u i o j k l, không lặp liền kề', () => {
  for (let school = 0; school < 3; school++) {
    for (let id = 0; id < 170; id++) {
      const p = phrase(school, id);
      assert.equal(p.length, 6);
      assert.match(p, /^[uiojkl]{6}$/);
      for (let i = 1; i < 6; i++) {
        assert.notEqual(p[i], p[i - 1], `${school}/${id}: ${p} lặp liền kề`);
      }
      assert.equal(phrase(school, id), p, 'phải xác định');
    }
  }
});

test('press khớp chuỗi đúng và trả về id chiêu', () => {
  const id = 40, school = 1;
  const keys = phrase(school, id).split('');
  const f = {};
  assert.equal(feed(f, keys, school, id, 199, 0), id);
});

test('press bỏ qua phím bấm quá nhanh (dưới 65 ms)', () => {
  const f = {pressed: 1000};
  assert.equal(press(f, 'u', 1050, 0, [5], 199), null);
  assert.equal(f.pressed, 1000, 'phím bị bỏ không được ghi thời gian');
});

test('chuỗi bị reset khi khoảng cách trên 460 ms', () => {
  const id = 10, school = 0;
  const keys = phrase(school, id).split('');
  const f = {};
  feed(f, keys.slice(0, 3), school, id, 199, 0);
  assert.equal(f.chain.length, 3);
  press(f, keys[3], 3 * 100 + 600, school, [id], 199);
  assert.equal(f.chain, keys[3], 'sau khoảng nghỉ dài, chuỗi chỉ còn phím mới');
});

test('chiêu bị khóa khi cảnh giới chưa đủ', () => {
  const id = 80, school = 0;
  const keys = phrase(school, id).split('');
  const f = {};
  // level 0 thì chiêu có ngưỡng cao không được khớp
  assert.equal(feed(f, keys, school, id, 0, 0), null);
});
