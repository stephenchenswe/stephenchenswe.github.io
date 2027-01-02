import {headland,rockAt,ports,portEdge,sea,pi} from './plan.js'
import {ground,soil,relief} from '../isles/land.js'
import {local,pass,toWorld,points,near} from '../isles/sakura/plan.js'
import {here8,local as ab,world,places,walkable,top} from '../isles/alpine/plan.js'
export const remote=(x,z)=>headland(x,z)||near(x,z)||here8({x,z});
export const islandGround=(x,z)=>headland(x,z)?rockAt(x,z):ground(x,z);
export const allowed=(x,z,r=.23)=>headland(x,z)?rockAt(x,z)>sea-.1&&(Math.abs(z-1070)>10.7||Math.abs(x-82)>17.6):ground(x,z)>sea-.15&&(near(x,z)?pass(...local(x,z),r):walkable({},...ab(x,z)));
export const waterfront=(x,z)=>headland(x,z)?rockAt(x,z):remote(x,z)?soil(x,z):sea-11;
export const japanStops=points.flatMap(([n,a,b,yaw],i)=>i===19||i===20?[]:[[...toWorld(a,b),-pi/2-yaw,n,'s',i]]);
export const alpineStops=places.flatMap(([n,a,b,yaw],i)=>i>=21&&i<=28?[]:[[...world(a,b),yaw+pi/2,n,'a',i]]);
export const extra=[[-31,69.4,pi,'Rowboat'],...ports.map(o=>[portEdge(o)+3,o.z,pi/2,o.name+' Pier']),[82,1052,pi,"The Orrery"],...japanStops,...alpineStops];
