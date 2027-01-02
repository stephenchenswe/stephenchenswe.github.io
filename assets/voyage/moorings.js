import {docks} from './layout.js';
import {piers,river,toWorld} from '../isles/sakura/plan.js';
export const moorings=[...docks,...piers.map(b=>{
 const bearing=Math.atan2(-1,(river(b+2)-river(b-2))/4);
 return [...toWorld(river(b)-1.83,b),bearing,...toWorld(river(b)-4.68,b)]
})]
