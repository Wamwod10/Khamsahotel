import test from "node:test";
import assert from "node:assert/strict";
import { groupStaffBookingRows } from "../src/pages/staff/bookings/groupStaffBookingRows.js";

test("four Standard rooms in one transaction are shown as 4 rooms and EUR 280", () => {
  const rows = [739,740,741,742].map(id => ({
    id, transactionId:"0772dcf3-26c3-4a2b-bd6a-c198a19f842b", room:"STANDARD",
    date:"2027-02-19", time:"22:00", duration:"10 soat", price:70, status:"paid",
  }));
  const cards = groupStaffBookingRows(rows);
  assert.equal(cards.length, 1);
  assert.equal(cards[0].roomCount, 4);
  assert.equal(cards[0].price, 280);
  assert.deepEqual(cards[0].roomRows.map(r=>r.id),[739,740,741,742]);
});
test("single/manual bookings do not incorrectly merge", () => {
  const rows = [{id:1,transactionId:null,room:"STANDARD",price:70},{id:2,transactionId:null,room:"STANDARD",price:70}];
  assert.equal(groupStaffBookingRows(rows).length, 2);
});
test("different room types or arrival times in same transaction stay separate", () => {
  const rows = [{id:1,transactionId:"tx",room:"STANDARD",date:"2027-02-19",time:"22:00",price:70},
   {id:2,transactionId:"tx",room:"FAMILY",date:"2027-02-19",time:"22:00",price:115},
   {id:3,transactionId:"tx",room:"STANDARD",date:"2027-02-19",time:"18:00",price:70}];
  assert.equal(groupStaffBookingRows(rows).length,3);
});
test("status is preserved and IDs are never discarded", () => {
 const [group] = groupStaffBookingRows([{id:1,room:"STANDARD",transactionId:"one",price:70,status:"pending"}]);
 assert.equal(group.status,"pending"); assert.equal(group.roomRows[0].id,1);
});
