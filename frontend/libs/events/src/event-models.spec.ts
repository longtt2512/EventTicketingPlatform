import {localTime,utcTime,money} from './event-models';
describe('Event time and price presentation',()=>{
 it('keeps event timezone independent of browser timezone',()=>{
  expect(localTime('2027-03-02T03:00:00Z')).toBe('2027-03-02T10:00');
  expect(utcTime('2027-03-02T10:00')).toBe('2027-03-02T03:00:00.000Z');
  expect(utcTime('2027-07-01T10:00','America/New_York')).toBe('2027-07-01T14:00:00.000Z');
  expect(()=>utcTime('2027-03-14T02:30','America/New_York')).toThrow();
 });
 it('keeps seconds in an unchanged date field and applies edited minutes', () => {
  const original = '2027-01-01T00:00:23.123456Z';
  expect(utcTime('2027-01-01T07:00', 'Asia/Ho_Chi_Minh', original)).toBe(original);
  expect(utcTime('2027-01-01T07:01', 'Asia/Ho_Chi_Minh', original)).toBe('2027-01-01T00:01:00.000Z');
  expect(utcTime('', 'Asia/Ho_Chi_Minh', original)).toBeNull();
 });
 it('distinguishes missing price from a free ticket',()=>{expect(money(null)).toBe('Chưa có giá vé');expect(money(0)).toBe('Miễn phí');});
});
