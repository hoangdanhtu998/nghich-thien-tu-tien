// Test treo máy: tích lũy khi vắng mặt, trần 72 giờ.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {idleGain,IDLE_CAP_SECONDS} from '../src/idle.js';

const H = 3600 * 1000;

test('không vắng mặt thì không nhận gì', () => {
  assert.deepEqual(idleGain(9, 1000, 1000), {seconds: 0, gained: 0});
});

test('một giờ ở tốc độ 9/phút được 540 linh thạch', () => {
  assert.equal(idleGain(9, 0, H).gained, 540);
});

test('trần 72 giờ: vắng 100 giờ bằng vắng 72 giờ', () => {
  const at72 = idleGain(32, 0, 72 * H);
  const at100 = idleGain(32, 0, 100 * H);
  assert.equal(at72.seconds, IDLE_CAP_SECONDS);
  assert.equal(at100.seconds, IDLE_CAP_SECONDS);
  assert.equal(at100.gained, at72.gained);
  assert.equal(at72.gained, 72 * 60 * 32);
});

test('thời gian lùi (đồng hồ sai) không cho linh thạch âm', () => {
  assert.equal(idleGain(9, H, 0).gained, 0);
  assert.equal(idleGain(9, H, 0).seconds, 0);
});

test('giá trị không hợp lệ không gây NaN', () => {
  assert.equal(idleGain(9, NaN, H).gained, 0);
  assert.equal(idleGain(9, 0, NaN).gained, 0);
});

test('làm tròn xuống theo số linh thạch', () => {
  // 10 giây ở 9/phút = 1,5 linh thạch, làm tròn còn 1
  assert.equal(idleGain(9, 0, 10 * 1000).gained, 1);
});
