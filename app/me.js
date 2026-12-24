/* The only file about you. Everything here is optional: the app also works with these blanks.
   Claude can fill it in from your answers (the "My food and routine" prompt on the Customize page). */
const ME={
 plan:'gain',                     // 'lose' or 'gain'. Also in Settings
 goal:{kg:null,by:null},          // weight you want to reach in kg, and by when ('YYYY-MM-DD'). Also in Settings
 startKg:0,                       // about what you weigh now, only used to catch typing mistakes
 proteinMin:75,                   // grams of protein a day
 sessions:3,                      // training sessions a week. Also in Settings
 minKcal:1500,                    // losing: the calorie goal never goes below this by itself (1200 at the least)
 maxKcal:3200,                    // the calorie goal never rises above this by itself
 presets:[],                      // meals you have often, e.g. [{name:'Bean burrito',kcal:480,protein:32}]. Also in Settings
 sleepFrom:'',                    // shown next to your sleep, e.g. 'Typed in' or 'My watch'
 where:'',                        // for food estimates, e.g. 'Mostly home cooking, in the Netherlands.'
 eats:'',                         // e.g. 'They eat everything except pork.'
 about:'',                        // for the written reviews, e.g. 'Works late shifts.'
};
