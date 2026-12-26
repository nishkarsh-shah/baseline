/* Starting values for this copy of the app. All of them are optional. Goals start blank, and the app asks for them in Settings. */
const PROFILE={
 plan:'',                         // 'lose' or 'gain'. Also in Settings
 goal:{kg:null,by:null},          // weight to reach, in kg, and by when ('YYYY-MM-DD'). Also in Settings
 startKg:0,                       // about the weight now, only used to catch typing mistakes
 proteinMin:0,                    // grams of protein a day. Also in Settings
 sessions:0,                      // training sessions a week. Also in Settings
 minKcal:1500,                    // losing: the calorie goal never goes below this by itself (1200 at the least). Also in Settings
 maxKcal:3200,                    // the calorie goal never rises above this by itself
 presets:[],                      // frequent meals, e.g. [{name:'Bean burrito',kcal:480,protein:32}]. Also in Settings
 sleepFrom:'',                    // shown next to sleep, e.g. 'Typed in' or 'My watch'
 where:'',                        // for food estimates, e.g. 'Mostly home cooking.'
 eats:'',                         // e.g. 'Everything except pork.' Also in Settings
 about:'',                        // for the written reviews, e.g. 'Works late shifts.'
};
