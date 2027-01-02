import {splashes} from './splashes.js';
import {group} from '../craft.js';
import {palette} from './surfaces.js';
import {atelier,suite,court} from './house.js';
import {gardens,park,grove,edgeWoods} from './garden.js';
import {shrine} from './shrine.js';
import {onsen} from './onsen.js';
import {town,coast} from './town.js';
import {seasonal} from './season.js';
export function sakura(root,base,U){
 const obj=group(root,-282,0,650.5);obj.rotation.y=-Math.PI/2;
 obj.name='IV · Sakura Island';
 const ctx=palette(obj,base,U);
 atelier(ctx);gardens(ctx);suite(ctx,-42,-13,11,7.6,true);court(ctx);
 town(ctx);park(ctx);grove(ctx);
 onsen(ctx);shrine(ctx);coast(ctx);seasonal(ctx);
 ctx.spray=splashes(obj);obj.updateMatrixWorld(true);return ctx
}
