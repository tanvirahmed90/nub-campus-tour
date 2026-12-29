// Story missions. Each step waits for one event; target = where the marker shows.
import { fy, ROOF } from './campus.js';
export const STEPS = [
  { m: 'Orientation Day', t: 'Go through the main gate and talk to the guard', at: [-49.6, 0, 7.2], ev: 'guard', cash: 50 },
  { m: 'Orientation Day', t: 'Follow the white columns and walk up the steps into the courtyard', at: [0, 1.2, -12], reach: 5, cash: 50 },
  { m: 'Orientation Day', t: 'Take the lift on the right side to G3, the CSE floor', at: [22, 1.2, -42.7], ev: 'lift3', cash: 100, end: 1 },
  { m: 'CSE3292', t: 'Go to CSE Lab 1 and use a computer', room: 'CSE Lab 1', ev: 'quiz', cash: 300, end: 1 },
  { m: 'Silence Please', t: 'Go up to G5 and borrow a book at the Central Library', room: 'Central Library', ev: 'book', cash: 100, end: 1 },
  { m: 'Cha Break', t: 'Buy cha at the Cafeteria counter on the ground floor', room: 'Cafeteria', ev: 'cha', cash: 50, end: 1 },
  { m: 'Ashiyan City Drive', t: 'Get into a car on the road outside the gate', car: 1, ev: 'car', cash: 50 },
  { m: 'Ashiyan City Drive', t: 'Drive to NUB Central Field in the east', at: [70, 0, -20], reach: 9, inCar: 1, cash: 150, end: 1 },
  { m: 'Game Time', t: 'Kick the football into a goal', ball: 1, ev: 'goal', cash: 300, end: 1 },
  { m: 'Golden Hour', t: 'Go up to the roof and take a photo (press C)', at: [33, ROOF, -6], ev: 'roofphoto', cash: 500, end: 1 },
];
export const QUIZ = [
  ['What does CSE stand for?', ['Computer Science & Engineering', 'Central Student Exam', 'Civil & Structural Engineering'], 0],
  ['Which data structure works as "last in, first out"?', ['Queue', 'Stack', 'Linked list'], 1],
  ['This game draws 3D in the browser. Which technology does that?', ['WebGL', 'Bluetooth', 'SQL'], 0],
];
export const FLAMES = [[0, .03, -40], [-33, 1.2, -58], [-22, fy(1), -47.5], [30, fy(2), -9], [0, fy(4), -48], [-30, fy(5), -25], [36, ROOF, -58], [-50, 0, -40], [160, 0, -80], [-107, 0, 12]];
