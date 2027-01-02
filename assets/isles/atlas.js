export const isles=[ // x, altitude, z, radius, name
 [16,82,271,62,'Moonwell Garden'],[179,198,375,73,'Meridian College'],[-179,174,357,68,'Azure Springs'],[35,216,482,58,'Crown of the Falls'],[129,64,119,56,'Silverkeep Island'],[-129,55,126,54,'Amberwatch Island']

];
// Shore coordinates & outward normal in eighth turns. No inland gates.
export const portals=[[17.8,83,0],[-4,-443,4],[-136,33,6],[-8.5,780,5],[165.0,408,6],[-369.5,754.5,6],[86,-439,4],[302,-9,7],[-420,-271,0],[416,219,2]];
export const berths=[ [18,-458,4,'Canoe • Departures'],[38,-458,4,'Canoe • Arrivals'],[-53,-461,4,'Cruise • Departures'],[-27,-461,4,'Cruise • Arrivals'] ];
export const piers=(x,z)=>z< -440&&z> -465&&berths.some(([a])=>Math.abs(x-a)<2.13);
export const rooms=[
 [402,148,'The Conservatory'],[144,-236,'Rose Salon'],[391,230,'Azure Terrace'],[-292,602.5,'Sakura Atelier'],[359,-38,'Lantern Heights'],[0,43.2,'Wisteria Cloister'],[-118,-277,'Amber Gallery'],[390, 600, "Frost Lodge"],[176, 409, "Coral House"],[0.5, 831, "The Orrery"]
];

