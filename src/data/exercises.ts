export type Group = 'chest' | 'back' | 'legs' | 'shoulders' | 'arms' | 'core';
export type Equip = 'barbell' | 'dumbbell' | 'machine' | 'cable' | 'bodyweight';
/** weight: kg on the bar; bodyweight: optional added kg; time: seconds instead of reps */
export type Kind = 'weight' | 'bodyweight' | 'time';

export interface Exercise {
  id: string;
  name: string;
  group: Group;
  muscles: string;
  equipment: Equip[];
  kind: Kind;
  /** default rest in seconds */
  rest: number;
  cues: [string, string, string];
  /** how to do it, step by step, for the exercise page */
  steps?: string[];
  /** the form drawing's file name in public/img/ex, without -a.svg or -b.svg */
  demo?: string;
  /** other names for it, comma separated, which search also looks through */
  aka?: string;
}

type Row = [string, string, Group, string, Equip[], Kind, number, [string, string, string]];

const rows: Row[] = [
  // chest
  ['bench-press', 'Bench press', 'chest', 'Chest, front shoulders, triceps', ['barbell'], 'weight', 180, [
    'Eyes under the bar, feet flat, shoulder blades pinched together.',
    'Lower the bar to your lower chest with elbows about 45° from your sides.',
    'Press up and slightly back until the bar is over your shoulders.']],
  ['incline-db-press', 'Incline dumbbell press', 'chest', 'Upper chest, front shoulders, triceps', ['dumbbell'], 'weight', 120, [
    'Set the bench to 30–45° and start with the dumbbells over your shoulders.',
    'Lower them to the sides of your upper chest, forearms vertical.',
    'Press up and slightly in without knocking the dumbbells together.']],
  ['db-bench-press', 'Dumbbell bench press', 'chest', 'Chest, front shoulders, triceps', ['dumbbell'], 'weight', 120, [
    'Kick the dumbbells up off your knees as you lie back.',
    'Lower until your elbows are just below the bench.',
    'Press up with your wrists stacked over your elbows.']],
  ['push-up', 'Push-up', 'chest', 'Chest, triceps, core', ['bodyweight'], 'bodyweight', 90, [
    'Hands a little wider than your shoulders, body in one straight line.',
    'Lower until your chest is a fist’s height from the floor.',
    'Push the floor away; elbows angle back, not out to the sides.']],
  ['dip', 'Dip', 'chest', 'Lower chest, triceps, front shoulders', ['bodyweight'], 'bodyweight', 120, [
    'Start with locked arms and your shoulders pulled down, away from your ears.',
    'Lean forward a little and lower until your upper arms are level with the bars.',
    'Press back up to straight arms without swinging.']],
  ['cable-fly', 'Cable fly', 'chest', 'Chest', ['cable'], 'weight', 90, [
    'Set both pulleys above head height and step forward into a split stance.',
    'Keep a soft bend in your elbows and bring the handles together in front of your hips.',
    'Let your chest stretch on the way back; stop before your shoulders roll forward.']],
  ['machine-chest-press', 'Machine chest press', 'chest', 'Chest, triceps', ['machine'], 'weight', 90, [
    'Set the seat so the handles line up with your mid-chest.',
    'Press until your arms are straight but not locked hard.',
    'Return slowly until your hands are beside your chest.']],
  ['incline-bench-press', 'Incline bench press', 'chest', 'Upper chest, front shoulders, triceps', ['barbell'], 'weight', 150, [
    'Set the bench to about 30° and lie with your eyes under the bar.',
    'Lower the bar to your upper chest, just below your collarbones.',
    'Press up until your arms are straight over your shoulders.']],
  ['decline-bench-press', 'Decline bench press', 'chest', 'Lower chest, triceps', ['barbell'], 'weight', 150, [
    'Hook your feet under the pads and lie back on the decline bench.',
    'Lower the bar to your lower chest with your elbows tucked a little.',
    'Press back up over your chest; use a spotter when it gets heavy.']],
  ['db-fly', 'Dumbbell fly', 'chest', 'Chest', ['dumbbell'], 'weight', 90, [
    'Lie on a flat bench with the dumbbells above your chest, palms facing.',
    'Open your arms in a wide arc with a slight bend in your elbows.',
    'Stop when your chest stretches, then hug the dumbbells back up.']],
  ['incline-db-fly', 'Incline dumbbell fly', 'chest', 'Upper chest', ['dumbbell'], 'weight', 90, [
    'Set the bench to about 30° and hold the dumbbells above your chest.',
    'Lower them out to the sides in an arc, elbows slightly bent.',
    'Bring them back together over your upper chest without knocking them.']],
  ['smith-bench-press', 'Smith machine bench press', 'chest', 'Chest, front shoulders, triceps', ['machine'], 'weight', 120, [
    'Place the bench so the bar comes down over your lower chest.',
    'Unhook the bar with a twist of your wrists and lower it under control.',
    'Press up, and twist the hooks back on after your last rep.']],
  ['decline-push-up', 'Feet-up push-up', 'chest', 'Upper chest, shoulders, triceps', ['bodyweight'], 'bodyweight', 90, [
    'Put your feet on a bench or step and your hands on the floor.',
    'Keep your body straight and lower your chest towards the floor.',
    'Push back up without letting your hips sag.']],
  ['db-pullover', 'Dumbbell pullover', 'chest', 'Chest, lats', ['dumbbell'], 'weight', 90, [
    'Lie on a bench holding one dumbbell over your chest with both hands.',
    'Lower it behind your head in an arc, arms nearly straight.',
    'Stop when your upper arms reach your ears, then pull it back over your chest.']],
  ['pec-deck', 'Pec deck (butterfly)', 'chest', 'Chest, front shoulders', ['machine'], 'weight', 60, [
    'Set the seat so the handles sit at chest height, and keep your back against the pad.',
    'With a slight bend in your elbows, sweep the handles together in a wide arc.',
    'Squeeze for a moment, then let them open slowly until you feel a stretch in your chest.']],
  ['incline-push-up', 'Incline push-up', 'chest', 'Chest, front shoulders, triceps', ['bodyweight'], 'bodyweight', 60, [
    'Put your hands on a bench, box or bar, a little wider than your shoulders.',
    'Keep a straight line from head to heels and lower your chest to the edge.',
    'Push back up. The higher your hands, the easier it is, so go lower as you get stronger.']],
  ['decline-db-press', 'Decline dumbbell press', 'chest', 'Lower chest, triceps, front shoulders', ['dumbbell'], 'weight', 120, [
    'Hook your legs under the pads of a decline bench and hold the dumbbells over your chest.',
    'Lower them to the sides of your lower chest with elbows about 45° from your body.',
    'Press back up until your arms are straight, without banging the weights together.']],
  ['decline-db-fly', 'Decline dumbbell fly', 'chest', 'Lower chest', ['dumbbell'], 'weight', 90, [
    'Lie on a decline bench with the dumbbells above your chest, palms facing each other.',
    'With a slight bend in your elbows, open your arms in a wide arc until you feel a stretch.',
    'Bring them back up the same way, as if hugging a big tree.']],
  ['incline-cable-fly', 'Incline cable fly', 'chest', 'Upper chest, front shoulders', ['cable'], 'weight', 60, [
    'Set an incline bench between two low pulleys and lie back with a handle in each hand.',
    'Keep a slight bend in your elbows and bring the handles together above your upper chest.',
    'Lower them slowly out to the sides until you feel a stretch, then repeat.']],
  ['lying-cable-fly', 'Flat cable fly', 'chest', 'Chest', ['cable'], 'weight', 60, [
    'Set a flat bench between two low pulleys and lie back with a handle in each hand.',
    'With a slight bend in your elbows, bring the handles together over your chest.',
    'Let them open slowly out to the sides, keeping the same bend in your elbows.']],
  ['low-cable-fly', 'Low-to-high cable fly', 'chest', 'Upper chest, front shoulders', ['cable'], 'weight', 60, [
    'Set both pulleys low, take a handle in each hand and step forward into a split stance.',
    'With a slight bend in your elbows, sweep the handles up and together to chin height.',
    'Lower them slowly back down and out to the sides.']],
  ['smith-incline-press', 'Smith machine incline press', 'chest', 'Upper chest, front shoulders, triceps', ['machine'], 'weight', 120, [
    'Set an incline bench under the bar so it comes down to your upper chest.',
    'Unhook the bar and lower it to your upper chest with elbows about 45° from your sides.',
    'Press it back up until your arms are straight, and hook it again when you are done.']],
  ['barbell-pullover', 'Barbell pullover', 'chest', 'Chest, lats, triceps', ['barbell'], 'weight', 90, [
    'Lie on a bench and hold a light barbell over your chest with a narrow grip.',
    'Keeping your elbows slightly bent, lower the bar back over your head until your arms line up with your body.',
    'Pull it back over your chest the same way, with a weight you can control.']],
  // back
  ['deadlift', 'Deadlift', 'back', 'Hamstrings, glutes, lower and upper back', ['barbell'], 'weight', 180, [
    'Stand with the bar over your mid-foot, shins a few centimetres away.',
    'Grip just outside your legs, chest up, and pull the slack out of the bar.',
    'Push the floor away and stand tall; lower it the way it came up.']],
  ['barbell-row', 'Barbell row', 'back', 'Upper back, lats, rear shoulders', ['barbell'], 'weight', 150, [
    'Hinge until your torso is at about 45°, bar at arm’s length; palms up or down both work.',
    'Pull the bar to your lower ribs, elbows travelling back.',
    'Lower under control without standing up between reps.']],
  ['pull-up', 'Pull-up', 'back', 'Lats, upper back, biceps', ['bodyweight'], 'bodyweight', 150, [
    'Hang from an overhand grip a little wider than your shoulders.',
    'Pull your shoulder blades down, then drive your elbows to your sides.',
    'Get your chin over the bar and lower to straight arms.']],
  ['chin-up', 'Chin-up', 'back', 'Lats, biceps', ['bodyweight'], 'bodyweight', 150, [
    'Hang from an underhand grip, hands shoulder-width apart.',
    'Pull until your chin clears the bar, chest towards it.',
    'Lower slowly to a full hang on every rep.']],
  ['lat-pulldown', 'Lat pulldown', 'back', 'Lats, biceps', ['cable'], 'weight', 90, [
    'Lock your knees under the pad and grip a little wider than your shoulders.',
    'Pull the bar to your upper chest, leaning back only slightly.',
    'Let your arms straighten fully at the top.']],
  ['seated-cable-row', 'Seated cable row', 'back', 'Mid back, lats, biceps', ['cable'], 'weight', 90, [
    'Sit tall with a slight bend in your knees.',
    'Pull the handle to your stomach and squeeze your shoulder blades together.',
    'Reach forward under control without rounding your lower back.']],
  ['one-arm-db-row', 'One-arm dumbbell row', 'back', 'Lats, mid back', ['dumbbell'], 'weight', 90, [
    'Put one knee and one hand on a bench, back flat.',
    'Row the dumbbell towards your hip, not your chest.',
    'Lower until your arm is straight and your shoulder reaches forward.']],
  ['inverted-row', 'Inverted row', 'back', 'Upper back, biceps', ['bodyweight'], 'bodyweight', 90, [
    'Lie under a low bar or the edge of a sturdy table and grip it shoulder-width.',
    'Keep your body straight from heels to head.',
    'Pull your chest to the bar, then lower to straight arms.']],
  ['t-bar-row', 'T-bar row', 'back', 'Mid back, lats, rear shoulders', ['barbell', 'machine'], 'weight', 120, [
    'Straddle the bar, hinge forward with a flat back and grip the handle.',
    'Pull the weight to your lower chest, squeezing your shoulder blades together.',
    'Lower until your arms are straight without rounding your back.']],
  ['close-grip-pulldown', 'Close-grip pulldown', 'back', 'Lats, mid back, biceps', ['cable'], 'weight', 90, [
    'Attach a V-handle, sit with your knees under the pad and lean back a little.',
    'Pull the handle to your upper chest, driving your elbows down.',
    'Let your arms straighten fully before the next rep.']],
  ['underhand-pulldown', 'Underhand pulldown', 'back', 'Lats, biceps', ['cable'], 'weight', 90, [
    'Grip the bar with your palms facing you, about shoulder-width apart.',
    'Pull it to your upper chest with your elbows close to your sides.',
    'Return slowly until your arms are straight.']],
  ['straight-arm-pulldown', 'Straight-arm pulldown', 'back', 'Lats', ['cable'], 'weight', 60, [
    'Stand facing a high pulley and grip the bar with straight arms.',
    'Sweep the bar down to your thighs, keeping your arms straight.',
    'Let it rise back to eye level under control.']],
  ['barbell-shrug', 'Barbell shrug', 'back', 'Upper traps', ['barbell'], 'weight', 60, [
    'Hold the bar in front of your thighs with straight arms.',
    'Lift your shoulders straight up towards your ears.',
    'Pause for a second at the top, then lower all the way.']],
  ['db-shrug', 'Dumbbell shrug', 'back', 'Upper traps', ['dumbbell'], 'weight', 60, [
    'Stand tall with a dumbbell in each hand at your sides.',
    'Shrug your shoulders straight up; don’t roll them.',
    'Hold the top for a second and lower slowly.']],
  ['back-extension', 'Back extension', 'back', 'Lower back, glutes, hamstrings', ['machine'], 'bodyweight', 60, [
    'Set the pad just below your hips and cross your arms on your chest.',
    'Bend forward at the hips until your upper body points at the floor.',
    'Rise until your body is in a straight line; don’t lean back past it.']],
  ['superman', 'Superman', 'back', 'Lower back, glutes', ['bodyweight'], 'bodyweight', 45, [
    'Lie face down with your arms stretched out in front of you.',
    'Lift your arms, chest and legs a few centimetres off the floor.',
    'Hold for two seconds, then lower slowly.']],
  ['assisted-pull-up', 'Assisted pull-up', 'back', 'Lats, biceps, upper back', ['machine'], 'bodyweight', 90, [
    'Kneel or stand on the pad of the assisted pull-up machine and take the handles, palms facing away.',
    'Pull your chin over the bar, then lower yourself slowly until your arms are straight.',
    'The weight on the stack helps you up, so use less of it as you get stronger.']],
  ['negative-pull-up', 'Negative pull-up', 'back', 'Lats, biceps, upper back', ['bodyweight'], 'bodyweight', 90, [
    'Step up on a box, or jump, so your chin starts above the bar.',
    'Lower yourself as slowly as you can, aiming for 3 to 5 seconds, until your arms are straight.',
    'Step back up and repeat. This builds the strength for full pull-ups.']],
  ['scapular-pull-up', 'Scapular pull-up', 'back', 'Lower traps, lats, upper back', ['bodyweight'], 'bodyweight', 60, [
    'Hang from a pull-up bar with straight arms.',
    'Without bending your elbows, pull your shoulders down away from your ears so your body rises a little.',
    'Hold for a second, then let your shoulders rise slowly back up.']],
  ['neutral-grip-pull-up', 'Neutral-grip pull-up', 'back', 'Lats, biceps, upper back', ['bodyweight'], 'bodyweight', 120, [
    'Hold the parallel handles with your palms facing each other and hang with straight arms.',
    'Pull your chest up towards the handles, leading with your elbows.',
    'Lower yourself under control until your arms are straight again.']],
  ['wide-grip-pull-up', 'Wide-grip pull-up', 'back', 'Lats, upper back', ['bodyweight'], 'bodyweight', 120, [
    'Hold the bar well wider than your shoulders, palms facing away.',
    'Pull your chest towards the bar, driving your elbows down and back.',
    'Lower yourself under control until your arms are straight.']],
  ['wide-grip-cable-row', 'Wide-grip seated cable row', 'back', 'Upper back, rear shoulders, lats', ['cable'], 'weight', 90, [
    'Attach a long bar, sit tall with your feet on the plate and take a wide overhand grip.',
    'Pull the bar to your lower chest, elbows out to the sides, squeezing your shoulder blades together.',
    'Let your arms straighten slowly without rounding your back.']],
  ['machine-row', 'Machine row', 'back', 'Upper back, lats, biceps', ['machine'], 'weight', 90, [
    'Set the seat so the handles are at chest height, with your chest against the pad.',
    'Pull the handles back until your elbows pass your body, squeezing your shoulder blades together.',
    'Let them go forward slowly until your arms are straight.']],
  ['rack-pull', 'Rack pull', 'back', 'Upper back, traps, glutes, hamstrings', ['barbell'], 'weight', 180, [
    'Set the bar on rack pins or blocks just below your knees and stand close to it.',
    'Grip just outside your legs, brace, and stand up tall by driving your hips forward.',
    'Lower it back to the pins under control with a flat back.']],
  ['cable-shrug', 'Cable shrug', 'back', 'Upper traps', ['cable'], 'weight', 60, [
    'Hold a bar attached to a low pulley with straight arms, standing tall.',
    'Lift your shoulders straight up towards your ears.',
    'Hold for a second at the top, then lower slowly. Do not roll your shoulders.']],
  // legs
  ['back-squat', 'Back squat', 'legs', 'Quads, glutes, adductors', ['barbell'], 'weight', 180, [
    'Bar on your upper back, feet shoulder-width, toes slightly out.',
    'Sit down between your hips until your thighs are at least parallel.',
    'Drive up with your chest and hips rising together.']],
  ['front-squat', 'Front squat', 'legs', 'Quads, glutes, upper back', ['barbell'], 'weight', 180, [
    'Rest the bar on the front of your shoulders, elbows high.',
    'Squat straight down, keeping your torso upright.',
    'Drive up through your whole foot without letting your elbows drop.']],
  ['romanian-deadlift', 'Romanian deadlift', 'legs', 'Hamstrings, glutes', ['barbell'], 'weight', 150, [
    'Start standing with the bar, knees slightly bent.',
    'Push your hips back and slide the bar down your thighs until your hamstrings stretch.',
    'Squeeze your glutes to stand up; keep your back flat throughout.']],
  ['leg-press', 'Leg press', 'legs', 'Quads, glutes', ['machine'], 'weight', 120, [
    'Feet hip-width in the middle of the platform.',
    'Lower until your knees reach about 90° without your hips lifting off the seat.',
    'Press back up without locking your knees hard.']],
  ['bulgarian-split-squat', 'Bulgarian split squat', 'legs', 'Quads, glutes', ['dumbbell', 'barbell', 'bodyweight'], 'weight', 90, [
    'Rest your back foot on a bench, front foot a long stride ahead.',
    'Lower straight down until your back knee nearly touches the floor.',
    'Push through your front heel; finish one side, then switch.']],
  ['goblet-squat', 'Goblet squat', 'legs', 'Quads, glutes', ['dumbbell'], 'weight', 90, [
    'Hold one dumbbell upright against your chest.',
    'Squat down between your knees, elbows inside your thighs.',
    'Stand up tall, keeping the weight close.']],
  ['walking-lunge', 'Walking lunge', 'legs', 'Quads, glutes', ['dumbbell'], 'weight', 90, [
    'Hold a dumbbell in each hand, arms by your sides.',
    'Step forward and lower until both knees are near 90°.',
    'Drive through the front foot into the next step.']],
  ['reverse-lunge', 'Reverse lunge', 'legs', 'Quads, glutes', ['bodyweight', 'dumbbell'], 'bodyweight', 60, [
    'Stand tall, then step one foot well behind you.',
    'Lower until your back knee hovers above the floor.',
    'Push through your front heel to return; alternate legs.']],
  ['leg-curl', 'Leg curl', 'legs', 'Hamstrings', ['machine'], 'weight', 60, [
    'Line your knees up with the machine’s pivot.',
    'Curl the pad as far as it goes without lifting your hips.',
    'Lower slowly, over about two seconds.']],
  ['leg-extension', 'Leg extension', 'legs', 'Quads', ['machine'], 'weight', 60, [
    'Set the pad just above your ankles.',
    'Straighten your legs and pause at the top.',
    'Lower under control; don’t let the stack crash.']],
  ['calf-raise', 'Calf raise', 'legs', 'Calves', ['machine', 'bodyweight'], 'weight', 60, [
    'Balls of your feet on a step, heels hanging off.',
    'Rise as high as you can and pause for a second.',
    'Lower until your calves fully stretch.']],
  ['hip-thrust', 'Hip thrust', 'legs', 'Glutes, hamstrings', ['barbell'], 'weight', 120, [
    'Upper back on a bench, a padded bar over your hips.',
    'Drive through your heels until your hips are level with your shoulders.',
    'Keep your chin tucked and ribs down at the top.']],
  ['glute-bridge', 'Glute bridge', 'legs', 'Glutes, hamstrings', ['bodyweight'], 'bodyweight', 60, [
    'Lie on your back, knees bent, feet flat near your hips.',
    'Press through your heels until your body is straight from knees to shoulders.',
    'Hold for a second, then lower.']],
  ['bodyweight-squat', 'Bodyweight squat', 'legs', 'Quads, glutes', ['bodyweight'], 'bodyweight', 60, [
    'Feet shoulder-width, arms forward for balance.',
    'Sit down until your thighs are at least parallel.',
    'Stand up fully and squeeze your glutes.']],
  ['db-romanian-deadlift', 'Dumbbell Romanian deadlift', 'legs', 'Hamstrings, glutes', ['dumbbell'], 'weight', 90, [
    'Hold the dumbbells in front of your thighs, knees soft.',
    'Hinge back until the dumbbells pass your knees and your hamstrings stretch.',
    'Stand up by pushing your hips forward.']],
  ['step-up', 'Step-up', 'legs', 'Quads, glutes', ['dumbbell', 'bodyweight'], 'weight', 60, [
    'Put your whole foot on a bench or a sturdy chair.',
    'Stand up through that leg without pushing off the back foot.',
    'Lower slowly; finish one side before switching.']],
  ['good-morning', 'Good morning', 'legs', 'Hamstrings, glutes, lower back', ['barbell'], 'weight', 120, [
    'Rest a light bar on your upper back, feet hip-width apart, knees soft.',
    'Push your hips back and lower your chest until your hamstrings stretch.',
    'Keep your back flat and drive your hips forward to stand.']],
  ['hack-squat', 'Hack squat', 'legs', 'Quads, glutes', ['machine'], 'weight', 120, [
    'Back flat on the pad, shoulders under the supports, feet shoulder-width apart.',
    'Release the safeties and bend your knees until your thighs are parallel.',
    'Drive back up through your whole foot without snapping your knees straight.']],
  ['smith-squat', 'Smith machine squat', 'legs', 'Quads, glutes', ['machine'], 'weight', 120, [
    'Set the bar on your upper back with your feet slightly in front of you.',
    'Unhook it and sit down until your thighs are parallel to the floor.',
    'Stand back up, pushing through your heels.']],
  ['box-squat', 'Box squat', 'legs', 'Quads, glutes, hamstrings', ['barbell'], 'weight', 150, [
    'Set a bench behind you at about knee height and take the bar on your back.',
    'Sit back until you touch the bench lightly; don’t drop onto it.',
    'Stand straight back up, chest up.']],
  ['db-squat', 'Dumbbell squat', 'legs', 'Quads, glutes', ['dumbbell'], 'weight', 90, [
    'Hold a dumbbell at each side, feet shoulder-width apart.',
    'Squat down until your thighs are parallel, chest up.',
    'Stand up through your whole foot.']],
  ['sumo-db-squat', 'Sumo dumbbell squat', 'legs', 'Inner thighs, glutes, quads', ['dumbbell'], 'weight', 90, [
    'Stand wide with your toes turned out, one dumbbell hanging between your legs.',
    'Squat straight down, knees pushing out over your toes.',
    'Stand up and squeeze your glutes at the top.']],
  ['barbell-lunge', 'Barbell lunge', 'legs', 'Quads, glutes', ['barbell'], 'weight', 120, [
    'Take the bar on your upper back and stand tall.',
    'Step forward and lower until your back knee nearly touches the floor.',
    'Push back to standing and switch legs.']],
  ['db-lunge', 'Dumbbell lunge', 'legs', 'Quads, glutes', ['dumbbell'], 'weight', 90, [
    'Stand tall with a dumbbell in each hand.',
    'Step forward and drop your back knee towards the floor.',
    'Push off your front foot back to standing; alternate legs.']],
  ['seated-leg-curl', 'Seated leg curl', 'legs', 'Hamstrings', ['machine'], 'weight', 60, [
    'Sit with the pad above your ankles and the thigh pad snug.',
    'Curl your heels down and under the seat as far as they go.',
    'Return slowly until your legs are almost straight.']],
  ['hip-abduction', 'Hip abduction machine', 'legs', 'Outer glutes', ['machine'], 'weight', 60, [
    'Sit with the pads against the outside of your knees.',
    'Push your knees apart as far as you can.',
    'Hold for a moment, then let them come back slowly.']],
  ['hip-adduction', 'Hip adduction machine', 'legs', 'Inner thighs', ['machine'], 'weight', 60, [
    'Sit with the pads against the inside of your knees, legs apart.',
    'Squeeze your knees together.',
    'Open back up slowly to a comfortable stretch.']],
  ['cable-kickback', 'Cable kickback', 'legs', 'Glutes', ['cable'], 'weight', 60, [
    'Strap a cuff to your ankle and face the low pulley, holding the frame.',
    'Kick your leg straight back, squeezing your glute.',
    'Return slowly without arching your back; finish one side, then switch.']],
  ['seated-calf-raise', 'Seated calf raise', 'legs', 'Calves', ['machine'], 'weight', 60, [
    'Sit with the pad on your lower thighs and the balls of your feet on the step.',
    'Push your heels up as high as they go and pause.',
    'Lower until your calves stretch fully.']],
  ['leg-press-calf-raise', 'Leg press calf raise', 'legs', 'Calves', ['machine'], 'weight', 60, [
    'Sit in the leg press with the balls of your feet on the bottom edge of the plate.',
    'Keep your knees straight and push the plate away with your toes.',
    'Let it come back until your calves stretch; keep the safeties on.']],
  ['standing-leg-curl', 'Standing leg curl', 'legs', 'Hamstrings', ['machine'], 'weight', 60, [
    'Stand at the machine with the pad just above the back of your ankle and hold the handles.',
    'Curl your heel up towards your glutes without moving your thigh.',
    'Lower it slowly, finish your reps, then switch legs.']],
  ['narrow-leg-press', 'Close-stance leg press', 'legs', 'Quads, glutes', ['machine'], 'weight', 120, [
    'Sit in the leg press with your feet close together in the middle of the platform.',
    'Release the locks and lower the platform until your knees are well bent, lower back on the pad.',
    'Press back up without locking your knees hard.']],
  ['sissy-squat', 'Sissy squat', 'legs', 'Quads', ['bodyweight'], 'bodyweight', 90, [
    'Hold a rack or post with one hand and rise onto the balls of your feet.',
    'Push your knees forward and lean back, in a straight line from knees to shoulders, as you lower down.',
    'Go only as low as feels fine for your knees, then come back up. Hold a plate to make it harder.']],
  ['db-calf-raise', 'Dumbbell calf raise', 'legs', 'Calves', ['dumbbell'], 'weight', 60, [
    'Hold a dumbbell in each hand and stand with the balls of your feet on a step or plate.',
    'Rise up onto your toes as high as you can.',
    'Lower your heels slowly below the step for a full stretch, then repeat.']],
  ['wall-sit', 'Wall sit', 'legs', 'Quads, glutes', ['bodyweight'], 'time', 60, [
    'Lean your back against a wall and slide down until your thighs are about level with the floor.',
    'Keep your knees over your ankles and your whole back on the wall.',
    'Hold for the time, then slide back up.']],
  ['sumo-deadlift', 'Sumo deadlift', 'legs', 'Glutes, inner thighs, hamstrings, back', ['barbell'], 'weight', 180, [
    'Stand with your feet wide, toes turned out, and the bar over the middle of your feet.',
    'Grip inside your knees, push your knees out and keep your chest up and back flat.',
    'Push the floor away and stand tall, then lower the bar the same way.']],
  ['single-leg-rdl', 'Single-leg Romanian deadlift', 'legs', 'Hamstrings, glutes, balance', ['dumbbell'], 'weight', 90, [
    'Hold a dumbbell in the hand opposite your standing leg, with a soft bend in that knee.',
    'Hinge forward, letting your free leg rise behind you, until you feel a stretch in your hamstring.',
    'Squeeze your glute to stand back up. Finish your reps, then switch sides.']],
  ['nordic-curl', 'Nordic curl', 'legs', 'Hamstrings', ['bodyweight'], 'bodyweight', 120, [
    'Kneel on a pad with your ankles held down by a partner, or hooked under something solid.',
    'Keeping a straight line from knees to head, lower your body forward as slowly as you can.',
    'Catch yourself with your hands, then push off lightly to get back up.']],
  ['jump-squat', 'Jump squat', 'legs', 'Quads, glutes, calves', ['bodyweight'], 'bodyweight', 60, [
    'Stand with your feet shoulder-width apart and squat down to about half depth.',
    'Jump straight up as high as you can, swinging your arms.',
    'Land softly on the balls of your feet and go straight into the next squat.']],
  ['split-squat', 'Split squat', 'legs', 'Quads, glutes', ['bodyweight', 'dumbbell'], 'bodyweight', 90, [
    'Stand in a long stride with your back heel up. Hold dumbbells for more weight.',
    'Drop your back knee straight down until it nearly touches the floor.',
    'Push through your front foot to rise. Finish your reps, then switch legs.']],
  ['single-leg-glute-bridge', 'Single-leg glute bridge', 'legs', 'Glutes, hamstrings', ['bodyweight'], 'bodyweight', 60, [
    'Lie on your back with one knee bent and that foot flat, the other leg straight.',
    'Drive through your heel and lift your hips until your body makes a straight line.',
    'Squeeze your glute at the top, lower slowly, and switch legs after your reps.']],
  ['burpee', 'Burpee', 'legs', 'Quads, glutes, chest, shoulders, core', ['bodyweight'], 'bodyweight', 60, [
    'From standing, squat down and put your hands on the floor.',
    'Jump your feet back to a push-up position, then jump them back in to your hands.',
    'Jump up with your arms overhead. Step instead of jumping to make it easier.']],
  // shoulders
  ['overhead-press', 'Overhead press', 'shoulders', 'Shoulders, triceps, upper chest', ['barbell'], 'weight', 150, [
    'Bar at your collarbones, grip just outside your shoulders.',
    'Press straight up, moving your head back slightly to clear the bar.',
    'Finish with the bar over your mid-foot and your arms locked.']],
  ['db-shoulder-press', 'Dumbbell shoulder press', 'shoulders', 'Shoulders, triceps', ['dumbbell'], 'weight', 90, [
    'Sit tall with the dumbbells at shoulder height, palms forward.',
    'Press up until your arms are straight.',
    'Lower until the dumbbells are level with your ears.']],
  ['lateral-raise', 'Lateral raise', 'shoulders', 'Side shoulders', ['dumbbell'], 'weight', 60, [
    'Stand with light dumbbells at your sides, elbows slightly bent.',
    'Raise them out to the sides until your arms are level with your shoulders.',
    'Lower slowly, leading with your elbows.']],
  ['rear-delt-fly', 'Rear delt fly', 'shoulders', 'Rear shoulders, upper back', ['dumbbell'], 'weight', 60, [
    'Hinge forward with a flat back, dumbbells below your chest; rest your head on a bench if you like.',
    'Raise them out to the sides with a soft bend in your elbows.',
    'Pause at shoulder height, then lower.']],
  ['face-pull', 'Face pull', 'shoulders', 'Rear shoulders, upper back', ['cable'], 'weight', 60, [
    'Set a rope at face height and step back until the stack lifts.',
    'Pull the rope towards your eyes, hands ending beside your ears.',
    'Pause, then return slowly.']],
  ['pike-push-up', 'Pike push-up', 'shoulders', 'Shoulders, triceps', ['bodyweight'], 'bodyweight', 90, [
    'Start in a push-up, then walk your feet in so your hips point up.',
    'Lower the top of your head towards the floor between your hands.',
    'Press back up to straight arms.']],
  ['seated-barbell-press', 'Seated barbell press', 'shoulders', 'Shoulders, triceps', ['barbell'], 'weight', 120, [
    'Sit on an upright bench with the bar at the top of your chest.',
    'Press it straight up, moving your head back slightly to clear it.',
    'Lower to your upper chest under control.']],
  ['front-raise', 'Front raise', 'shoulders', 'Front shoulders', ['dumbbell'], 'weight', 60, [
    'Stand with the dumbbells in front of your thighs.',
    'Raise one or both arms forward to shoulder height, elbows soft.',
    'Lower slowly without swinging your body.']],
  ['upright-row', 'Upright row', 'shoulders', 'Side shoulders, upper traps', ['barbell'], 'weight', 90, [
    'Hold the bar with your hands a little wider than shoulder-width.',
    'Pull it up along your body, leading with your elbows.',
    'Stop at chest height, below your chin, then lower.']],
  ['chest-supported-rear-fly', 'Chest-supported rear fly', 'shoulders', 'Rear shoulders, upper back', ['dumbbell'], 'weight', 60, [
    'Lie face down on a bench with the dumbbells hanging below you.',
    'Raise them out to the sides, thumbs forward, elbows soft.',
    'Pause level with the bench, then lower slowly.']],
  ['cable-lateral-raise', 'Cable lateral raise', 'shoulders', 'Side shoulders', ['cable'], 'weight', 60, [
    'Stand side-on to a low pulley and hold the handle in your far hand, in front of your body.',
    'With a slight bend in your elbow, raise your arm out to the side until it is level with your shoulder.',
    'Lower it slowly. Finish your reps, then turn around and do the other arm.']],
  ['arnold-press', 'Arnold press', 'shoulders', 'Front and side shoulders, triceps', ['dumbbell'], 'weight', 90, [
    'Sit tall holding the dumbbells in front of your shoulders, palms facing you.',
    'As you press up, turn your palms so they face forward at the top.',
    'Reverse the turn on the way down to the start.']],
  ['machine-shoulder-press', 'Machine shoulder press', 'shoulders', 'Shoulders, triceps', ['machine'], 'weight', 90, [
    'Set the seat so the handles start at about shoulder height, back flat on the pad.',
    'Press the handles up until your arms are nearly straight.',
    'Lower them slowly back to shoulder height.']],
  ['reverse-pec-deck', 'Reverse pec deck', 'shoulders', 'Rear shoulders, upper back', ['machine'], 'weight', 60, [
    'Sit facing the pad of the pec deck and take the handles with straight arms.',
    'Sweep your arms out and back in a wide arc until they line up with your body.',
    'Bring them back slowly. Keep your shoulders down and do not shrug.']],
  ['cable-front-raise', 'Cable front raise', 'shoulders', 'Front shoulders', ['cable'], 'weight', 60, [
    'Stand with your back to a low pulley, the handle in one hand down by your side.',
    'With a straight arm, raise the handle in front of you to shoulder height.',
    'Lower it slowly. Finish your reps, then switch arms.']],
  ['db-upright-row', 'Dumbbell upright row', 'shoulders', 'Side shoulders, upper traps', ['dumbbell'], 'weight', 90, [
    'Stand tall with a dumbbell in each hand in front of your thighs, palms facing you.',
    'Pull the dumbbells up close to your body, leading with your elbows, to about chest height.',
    'Lower them slowly. Stop lower if your shoulders feel pinched.']],
  ['cable-upright-row', 'Cable upright row', 'shoulders', 'Side shoulders, upper traps', ['cable'], 'weight', 90, [
    'Attach a straight bar to a low pulley and hold it in front of your thighs.',
    'Pull the bar up close to your body, elbows leading and higher than your hands, to chest height.',
    'Lower it slowly. Stop lower if your shoulders feel pinched.']],
  ['cable-rear-delt-raise', 'Bent-over cable rear delt raise', 'shoulders', 'Rear shoulders, upper back', ['cable'], 'weight', 60, [
    'Hold a low pulley handle in the hand furthest from the machine and bend forward until your back is nearly flat.',
    'With a slight bend in your elbow, raise your arm out to the side until it is level with your shoulder.',
    'Lower it slowly. Finish your reps, then switch arms.']],
  // arms
  ['barbell-curl', 'Barbell curl', 'arms', 'Biceps', ['barbell'], 'weight', 60, [
    'Hold the bar at shoulder width, elbows at your sides.',
    'Curl it up without swinging your torso.',
    'Lower all the way to straight arms.']],
  ['db-curl', 'Dumbbell curl', 'arms', 'Biceps', ['dumbbell'], 'weight', 60, [
    'Stand tall with your palms facing forward.',
    'Curl both dumbbells, keeping your elbows still.',
    'Lower slowly, over about two seconds.']],
  ['hammer-curl', 'Hammer curl', 'arms', 'Biceps, forearms', ['dumbbell'], 'weight', 60, [
    'Hold the dumbbells with your palms facing each other.',
    'Curl up while keeping that grip.',
    'Lower until your arms are straight.']],
  ['triceps-pushdown', 'Triceps pushdown', 'arms', 'Triceps', ['cable'], 'weight', 60, [
    'Grip a bar or rope at chest height, elbows tucked in.',
    'Push down until your arms are straight.',
    'Let it rise until your elbows pass 90°, upper arms still.']],
  ['overhead-triceps-extension', 'Overhead triceps extension', 'arms', 'Triceps', ['dumbbell'], 'weight', 60, [
    'Hold one dumbbell with both hands overhead.',
    'Lower it behind your head, elbows pointing up.',
    'Extend back to straight arms.']],
  ['diamond-push-up', 'Diamond push-up', 'arms', 'Triceps, inner chest', ['bodyweight'], 'bodyweight', 90, [
    'Touch your thumbs and index fingers to make a diamond under your chest.',
    'Keep your elbows close to your ribs as you lower.',
    'Lock out fully at the top of each rep.']],
  ['bench-dip', 'Bench dip', 'arms', 'Triceps', ['bodyweight'], 'bodyweight', 60, [
    'Hands on the edge of a bench or chair behind you, legs out in front.',
    'Bend your elbows until your upper arms are level with the seat.',
    'Press back up without shrugging.']],
  ['close-grip-bench-press', 'Close-grip bench press', 'arms', 'Triceps, chest', ['barbell'], 'weight', 150, [
    'Grip the bar about shoulder-width apart, no narrower.',
    'Lower it to your lower chest, elbows close to your sides.',
    'Press up by straightening your arms, wrists over your elbows.']],
  ['ez-bar-curl', 'EZ-bar curl', 'arms', 'Biceps', ['barbell'], 'weight', 60, [
    'Hold the EZ bar on its angled grips with straight arms.',
    'Curl it up, keeping your elbows by your sides.',
    'Lower all the way down slowly.']],
  ['preacher-curl', 'Preacher curl', 'arms', 'Biceps', ['barbell'], 'weight', 60, [
    'Sit with the backs of your upper arms flat on the preacher pad.',
    'Curl the bar up until your forearms are nearly upright.',
    'Lower slowly to almost straight arms; don’t bounce at the bottom.']],
  ['concentration-curl', 'Concentration curl', 'arms', 'Biceps', ['dumbbell'], 'weight', 60, [
    'Sit with your elbow braced against the inside of your thigh.',
    'Curl the dumbbell towards your shoulder.',
    'Lower slowly to a straight arm; finish one side, then switch.']],
  ['cable-curl', 'Cable curl', 'arms', 'Biceps', ['cable'], 'weight', 60, [
    'Stand facing a low pulley holding a straight bar, arms straight.',
    'Curl the bar up with your elbows fixed at your sides.',
    'Lower under control against the cable’s pull.']],
  ['reverse-curl', 'Reverse curl', 'arms', 'Forearms, biceps', ['dumbbell', 'barbell'], 'weight', 60, [
    'Hold the weight with your palms facing down.',
    'Curl it up, keeping your wrists straight.',
    'Lower slowly to straight arms.']],
  ['skull-crusher', 'Skull crusher', 'arms', 'Triceps', ['barbell'], 'weight', 90, [
    'Lie on a bench holding the bar over your chest, hands shoulder-width apart.',
    'Bend only at the elbows to lower the bar towards your forehead.',
    'Straighten your arms back up; your upper arms stay still.']],
  ['rope-pushdown', 'Rope pushdown', 'arms', 'Triceps', ['cable'], 'weight', 60, [
    'Grip the rope at a high pulley with your elbows pinned to your sides.',
    'Push down and spread the rope ends apart at the bottom.',
    'Let the rope rise until your forearms pass level.']],
  ['db-kickback', 'Triceps kickback', 'arms', 'Triceps', ['dumbbell'], 'weight', 60, [
    'Put one knee and hand on a bench, upper arm level with your back.',
    'Straighten your arm behind you until it lines up with your body.',
    'Lower the dumbbell slowly without moving your upper arm.']],
  ['lying-db-extension', 'Lying dumbbell extension', 'arms', 'Triceps', ['dumbbell'], 'weight', 60, [
    'Lie on a bench with the dumbbells straight above your shoulders.',
    'Bend your elbows to lower them beside your head.',
    'Straighten your arms, elbows still pointing up.']],
  ['machine-dip', 'Machine dip', 'arms', 'Triceps, chest', ['machine'], 'weight', 90, [
    'Sit with your back against the pad and grip the handles.',
    'Push down until your arms are straight.',
    'Let the handles rise until your elbows reach about 90°.']],
  ['machine-curl', 'Machine biceps curl', 'arms', 'Biceps', ['machine'], 'weight', 60, [
    'Set the seat so your elbows line up with the machine’s pivot and your upper arms rest on the pad.',
    'Curl the handles up until your arms are fully bent.',
    'Lower them slowly until your arms are nearly straight.']],
  ['incline-db-curl', 'Incline dumbbell curl', 'arms', 'Biceps', ['dumbbell'], 'weight', 60, [
    'Sit back on a bench set at about 45° and let the dumbbells hang straight down, palms forward.',
    'Curl them up without letting your elbows move forward.',
    'Lower slowly all the way down for a full stretch.']],
  ['rope-hammer-curl', 'Rope hammer curl', 'arms', 'Biceps, forearms', ['cable'], 'weight', 60, [
    'Attach a rope to a low pulley and hold an end in each hand, palms facing each other.',
    'Keeping your elbows by your sides, curl the rope up to your chest.',
    'Lower it slowly until your arms are straight.']],
  ['cross-body-hammer-curl', 'Cross-body hammer curl', 'arms', 'Biceps, forearms', ['dumbbell'], 'weight', 60, [
    'Stand with a dumbbell in each hand, palms facing your thighs.',
    'Curl one dumbbell up and across your body towards the opposite shoulder.',
    'Lower it slowly, then do the other arm.']],
  ['spider-curl', 'Spider curl', 'arms', 'Biceps', ['barbell', 'dumbbell'], 'weight', 60, [
    'Lean your chest on the steep side of a preacher bench, or face-down on an incline bench, arms hanging straight.',
    'Curl the weight up without moving your upper arms.',
    'Squeeze at the top, then lower slowly.']],
  ['zottman-curl', 'Zottman curl', 'arms', 'Biceps, forearms', ['dumbbell'], 'weight', 60, [
    'Curl the dumbbells up with your palms facing up.',
    'At the top, turn your palms to face down.',
    'Lower slowly with palms down, then turn them back up at the bottom.']],
  ['reverse-grip-pushdown', 'Reverse-grip pushdown', 'arms', 'Triceps', ['cable'], 'weight', 60, [
    'Hold a bar on a high pulley with your palms facing up and your elbows by your sides.',
    'Push the bar down until your arms are straight, without moving your elbows.',
    'Let it come back up slowly to about chest height.']],
  ['v-bar-pushdown', 'V-bar pushdown', 'arms', 'Triceps', ['cable'], 'weight', 60, [
    'Attach a V-bar to a high pulley and hold it with your elbows tucked in by your sides.',
    'Push it down until your arms are straight and squeeze your triceps.',
    'Let it come up slowly without your elbows drifting forward.']],
  ['machine-triceps-extension', 'Triceps extension machine', 'arms', 'Triceps', ['machine'], 'weight', 60, [
    'Set the seat so your elbows line up with the machine’s pivot and rest on the pad.',
    'Push the handles down until your arms are straight.',
    'Let them come back up slowly.']],
  // core
  ['plank', 'Plank', 'core', 'Abs, deep core', ['bodyweight'], 'time', 60, [
    'Forearms under your shoulders, body straight from head to heels.',
    'Squeeze your glutes and brace your stomach.',
    'Breathe steadily; stop the set when your hips sag.']],
  ['side-plank', 'Side plank', 'core', 'Obliques', ['bodyweight'], 'time', 45, [
    'Elbow under your shoulder, feet stacked.',
    'Lift your hips until your body is straight.',
    'Hold for the time on one side, then switch.']],
  ['hanging-leg-raise', 'Hanging leg raise', 'core', 'Abs, hip flexors', ['bodyweight'], 'bodyweight', 60, [
    'Hang from a bar with straight arms.',
    'Raise your legs by curling your pelvis up, not just lifting your knees.',
    'Lower slowly without swinging.']],
  ['dead-bug', 'Dead bug', 'core', 'Abs, deep core', ['bodyweight'], 'bodyweight', 45, [
    'Lie on your back, arms up, knees bent at 90° over your hips.',
    'Lower the opposite arm and leg slowly, lower back pressed to the floor.',
    'Return and switch sides; each side counts as one rep.']],
  ['cable-crunch', 'Cable crunch', 'core', 'Abs', ['cable'], 'weight', 60, [
    'Kneel facing a high pulley with the rope beside your head.',
    'Crunch down by bringing your ribs towards your hips.',
    'Return slowly until your abs stretch.']],
  ['crunch', 'Crunch', 'core', 'Abs', ['bodyweight'], 'bodyweight', 45, [
    'Lie on your back with your calves on a bench or your feet flat.',
    'Curl your shoulders up by bringing your ribs towards your hips.',
    'Lower slowly; keep your hands light on your head.']],
  ['reverse-crunch', 'Reverse crunch', 'core', 'Lower abs', ['bodyweight'], 'bodyweight', 45, [
    'Lie on your back with your knees bent and feet off the floor.',
    'Curl your hips up off the floor, knees towards your chest.',
    'Lower your hips slowly without swinging your legs.']],
  ['bicycle-crunch', 'Bicycle crunch', 'core', 'Abs, obliques', ['bodyweight'], 'bodyweight', 45, [
    'Lie on your back with your hands by your head and legs raised.',
    'Bring one elbow towards the opposite knee as the other leg stretches out.',
    'Switch sides with control; each side counts as one rep.']],
  ['lying-leg-raise', 'Lying leg raise', 'core', 'Abs, hip flexors', ['bodyweight'], 'bodyweight', 45, [
    'Lie flat with your hands under your hips and legs straight.',
    'Raise your legs until they point at the ceiling.',
    'Lower them slowly, stopping before your lower back arches.']],
  ['ab-rollout', 'Ab rollout', 'core', 'Abs, deep core', ['barbell'], 'bodyweight', 60, [
    'Kneel holding an ab wheel, or a loaded barbell, under your shoulders.',
    'Roll forward as far as you can with a straight back and a tight stomach.',
    'Pull back to the start with your abs, not your hips.']],
  ['db-side-bend', 'Dumbbell side bend', 'core', 'Obliques', ['dumbbell'], 'weight', 45, [
    'Stand tall with a dumbbell in one hand.',
    'Bend sideways towards the dumbbell, then pull back up past straight.',
    'Finish all reps on one side, then switch.']],
  ['pallof-press', 'Pallof press', 'core', 'Obliques, deep core', ['cable'], 'weight', 60, [
    'Stand side-on to a cable set at chest height, the handle held at your chest.',
    'Brace and press the handle straight out without letting it turn you.',
    'Hold for a breath, bring it back in, then do the other side.']],
  ['captains-chair-raise', 'Captain’s chair leg raise', 'core', 'Abs, hip flexors', ['machine'], 'bodyweight', 60, [
    'Rest your forearms on the pads with your back against the backrest and your legs hanging down.',
    'Lift your knees towards your chest, or keep your legs straight to make it harder.',
    'Lower them slowly without swinging.']],
  ['hollow-hold', 'Hollow body hold', 'core', 'Abs, deep core', ['bodyweight'], 'time', 45, [
    'Lie on your back and press your lower back into the floor.',
    'Lift your shoulders, arms and legs a little off the floor so your body makes a shallow banana shape.',
    'Hold, keeping your lower back down. Bend your knees to make it easier.']],
  ['hanging-knee-raise', 'Hanging knee raise', 'core', 'Abs, hip flexors', ['bodyweight'], 'bodyweight', 60, [
    'Hang from a pull-up bar with straight arms and your legs together.',
    'Bring your knees up towards your chest, curling your hips up at the top.',
    'Lower them slowly without swinging.']],
  ['cross-body-crunch', 'Cross-body crunch', 'core', 'Abs, obliques', ['bodyweight'], 'bodyweight', 45, [
    'Lie on your back, knees bent, fingertips lightly at the sides of your head.',
    'Curl up and twist, bringing one elbow towards the opposite knee.',
    'Lower slowly and twist to the other side on the next rep.']],
  ['decline-crunch', 'Decline crunch', 'core', 'Abs', ['bodyweight'], 'bodyweight', 45, [
    'Lie back on a decline bench with your feet hooked under the pads.',
    'Curl your shoulders up towards your knees.',
    'Lower slowly back down. Hold a plate on your chest to make it harder.']],
  ['sit-up', 'Sit-up', 'core', 'Abs, hip flexors', ['bodyweight'], 'bodyweight', 45, [
    'Lie on your back with your knees bent and feet flat, hooked under something if you need to.',
    'Curl up until your chest is near your thighs.',
    'Lower back down slowly, one part of your back at a time.']],
  ['russian-twist', 'Russian twist', 'core', 'Obliques, abs', ['bodyweight', 'dumbbell'], 'bodyweight', 45, [
    'Sit with your knees bent, lean back a little and hold your hands or a weight in front of your chest.',
    'Turn your shoulders to one side, then the other, moving the weight with them.',
    'Keep your chest up. Lift your feet off the floor to make it harder.']],
  ['mountain-climber', 'Mountain climber', 'core', 'Abs, shoulders, hip flexors', ['bodyweight'], 'time', 45, [
    'Start in a push-up position with your hands under your shoulders.',
    'Drive one knee towards your chest, then switch legs in a quick running motion.',
    'Keep your hips level and your back flat the whole time.']],
  ['flutter-kick', 'Flutter kicks', 'core', 'Lower abs, hip flexors', ['bodyweight'], 'time', 45, [
    'Lie on your back, hands under your hips, and lift your legs a little off the floor.',
    'Kick your legs up and down in small, quick movements.',
    'Keep your lower back pressed down. Raise your legs higher if it lifts.']],
  ['bird-dog', 'Bird dog', 'core', 'Deep core, lower back, glutes', ['bodyweight'], 'bodyweight', 45, [
    'Kneel on all fours, hands under shoulders and knees under hips.',
    'Reach one arm forward and the opposite leg back until both line up with your body.',
    'Hold for a breath without your hips tipping, then switch sides.']],
  ['v-up', 'V-up', 'core', 'Abs, hip flexors', ['bodyweight'], 'bodyweight', 60, [
    'Lie flat on your back with your arms stretched out overhead.',
    'Lift your arms and straight legs together and reach for your toes, making a V shape.',
    'Lower back down slowly. Bend your knees to make it easier.']],
  ['cable-woodchop', 'Cable woodchop', 'core', 'Obliques, abs', ['cable'], 'weight', 60, [
    'Set a pulley high, stand side-on to it and hold the handle with both hands.',
    'Pull it down and across your body to the opposite hip, turning from your chest and hips.',
    'Return slowly. Finish your reps, then switch sides.']],
  // forearms and grip
  ['wrist-curl', 'Wrist curl', 'arms', 'Forearms', ['dumbbell', 'barbell'], 'weight', 60, [
    'Sit with your forearms on your thighs, palms up, wrists just past your knees.',
    'Let the weight roll down to your fingertips, then curl it up with your wrists only.',
    'Keep your forearms still: only your hands move.']],
  ['reverse-wrist-curl', 'Reverse wrist curl', 'arms', 'Forearms', ['dumbbell', 'barbell'], 'weight', 60, [
    'Set up as for a wrist curl, but with your palms facing down.',
    'Lift the backs of your hands up as far as they go.',
    'Use a light weight and lower it slowly.']],
  ['farmers-carry', 'Farmer’s carry', 'arms', 'Forearms, upper traps, core', ['dumbbell'], 'time', 90, [
    'Pick up a heavy dumbbell in each hand with a flat back, as in a deadlift.',
    'Stand tall with your shoulders down and walk with short, steady steps.',
    'Walk for the time, then put the weights down the way you picked them up.']],
  ['dead-hang', 'Dead hang', 'arms', 'Forearms, lats, shoulders', ['bodyweight'], 'time', 90, [
    'Hold a pull-up bar with both hands, a little wider than your shoulders.',
    'Hang with straight arms and your shoulders gently pulled away from your ears.',
    'Breathe and hold, and step down before your grip gives out.']],
  ['wrist-rotation', 'Wrist rotation', 'arms', 'Forearms', ['dumbbell'], 'weight', 45, [
    'Sit with your forearm on your thigh and hold a light dumbbell by one end, like a hammer.',
    'Slowly turn your palm to face up, then turn it over to face down.',
    'Move only your forearm and wrist. Finish your reps, then switch hands.']],
];

/**
  Form drawings: the Everkinetic drawing number for each exercise that has an exact match. public/img/ex/<number>-a.svg
  is the start position and -b.svg the finish. Exercises missing here show their written cues only.
*/
const DEMO: Record<string, string> = {
  'bench-press': '0042', 'incline-db-press': '0061', 'db-bench-press': '0055', 'push-up': '0077',
  'dip': '0054', 'cable-fly': '0048', 'machine-chest-press': '0066', 'deadlift': '0099',
  'barbell-row': '0026', 'pull-up': '0087', 'seated-cable-row': '0025', 'one-arm-db-row': '0024',
  'inverted-row': '0086', 'back-squat': '0122', 'front-squat': '0138', 'romanian-deadlift': '0118',
  'leg-press': '0127', 'bulgarian-split-squat': '0147', 'walking-lunge': '0121', 'reverse-lunge': '0129',
  'leg-curl': '0117', 'leg-extension': '0142', 'calf-raise': '0282', 'glute-bridge': '0109',
  'db-romanian-deadlift': '0107', 'step-up': '0137', 'lateral-raise': '0018', 'rear-delt-fly': '0032',
  'barbell-curl': '0211', 'db-curl': '0224', 'hammer-curl': '0227', 'triceps-pushdown': '0205',
  'overhead-triceps-extension': '0198', 'diamond-push-up': '0188', 'bench-dip': '0162', 'side-plank': '0113',
  'cable-crunch': '0288', 'incline-bench-press': '0043', 'decline-bench-press': '0051', 'close-grip-bench-press': '0049',
  'db-fly': '0056', 'incline-db-fly': '0062', 'smith-bench-press': '0078', 'decline-push-up': '0075',
  'db-pullover': '0079', 't-bar-row': '0029', 'close-grip-pulldown': '0096', 'underhand-pulldown': '0093',
  'straight-arm-pulldown': '0092', 'barbell-shrug': '0030', 'db-shrug': '0005', 'back-extension': '0103',
  'superman': '0105', 'good-morning': '0101', 'seated-barbell-press': '0004', 'front-raise': '0033',
  'upright-row': '0014', 'chest-supported-rear-fly': '0023', 'hack-squat': '0123', 'smith-squat': '0124',
  'box-squat': '0133', 'db-squat': '0130', 'sumo-db-squat': '0152', 'barbell-lunge': '0114',
  'db-lunge': '0115', 'seated-leg-curl': '0119', 'hip-abduction': '0156', 'hip-adduction': '0157',
  'cable-kickback': '0112', 'seated-calf-raise': '0279', 'leg-press-calf-raise': '0273', 'ez-bar-curl': '0226',
  'preacher-curl': '0239', 'concentration-curl': '0220', 'cable-curl': '0212', 'reverse-curl': '0257',
  'skull-crusher': '0183', 'rope-pushdown': '0206', 'db-kickback': '0204', 'lying-db-extension': '0184',
  'machine-dip': '0171', 'crunch': '0291', 'reverse-crunch': '0287', 'bicycle-crunch': '0284',
  'lying-leg-raise': '0021', 'ab-rollout': '0286', 'db-side-bend': '0294',
  'decline-db-press': '0052', 'decline-db-fly': '0053', 'incline-cable-fly': '0060', 'lying-cable-fly': '0057',
  'smith-incline-press': '0081', 'barbell-pullover': '0045', 'neutral-grip-pull-up': '0090', 'wide-grip-pull-up': '0091',
  'cable-shrug': '0009', 'standing-leg-curl': '0120', 'narrow-leg-press': '0143', 'sissy-squat': '0158',
  'cable-front-raise': '0008', 'db-upright-row': '0016', 'cable-upright-row': '0015', 'cable-rear-delt-raise': '0017',
  'machine-curl': '0253', 'incline-db-curl': '0214', 'rope-hammer-curl': '0216', 'cross-body-hammer-curl': '0221',
  'spider-curl': '0245', 'zottman-curl': '0251', 'reverse-grip-pushdown': '0189', 'v-bar-pushdown': '0207',
  'machine-triceps-extension': '0210', 'cross-body-crunch': '0289', 'decline-crunch': '0292',
};

/** Other names people use for an exercise, in gym talk and other apps, so a search for any of them finds it. */
const AKA: Record<string, string> = {
  'pec-deck': 'butterfly, pec fly, machine fly, chest fly machine',
  'machine-chest-press': 'chest press machine, seated chest press',
  'cable-fly': 'cable crossover',
  'db-fly': 'dumbbell flyes, chest fly',
  'incline-push-up': 'elevated push-up',
  'decline-push-up': 'decline push-up',
  'barbell-row': 'bent-over row',
  'one-arm-db-row': 'dumbbell row, single-arm row',
  't-bar-row': 'landmine row',
  'lat-pulldown': 'pull down, lat pull down, wide-grip pulldown',
  'seated-cable-row': 'seated row, cable row, low row',
  'wide-grip-cable-row': 'wide bar cable row, wide-grip row',
  'machine-row': 'seated row machine, chest-supported row',
  'assisted-pull-up': 'assisted chin-up, gravitron',
  'negative-pull-up': 'eccentric pull-up',
  'scapular-pull-up': 'scap pull-up',
  'dead-hang': 'bar hang',
  'back-squat': 'barbell squat',
  'bodyweight-squat': 'air squat',
  'romanian-deadlift': 'rdl, stiff-leg deadlift',
  'db-romanian-deadlift': 'dumbbell rdl',
  'single-leg-rdl': 'one-leg deadlift',
  'leg-curl': 'hamstring curl, lying leg curl',
  'seated-leg-curl': 'hamstring curl',
  'standing-leg-curl': 'hamstring curl',
  'nordic-curl': 'nordic hamstring curl',
  'leg-extension': 'quad extension',
  'calf-raise': 'standing calf raise',
  'hip-abduction': 'abductor machine, outer thigh',
  'hip-adduction': 'adductor machine, inner thigh',
  'wall-sit': 'wall squat',
  'overhead-press': 'military press, standing barbell press, ohp',
  'db-shoulder-press': 'seated dumbbell shoulder press, dumbbell overhead press',
  'machine-shoulder-press': 'shoulder press machine',
  'lateral-raise': 'side raise, side lateral raise, dumbbell lateral raise',
  'rear-delt-fly': 'reverse fly, rear delt raise',
  'reverse-pec-deck': 'rear delt machine, reverse fly machine',
  'triceps-pushdown': 'cable pushdown, tricep pushdown, bar pushdown',
  'rope-pushdown': 'rope extension',
  'overhead-triceps-extension': 'seated dumbbell overhead tricep extension, french press',
  'skull-crusher': 'lying triceps extension',
  'db-kickback': 'tricep kickback',
  'machine-triceps-extension': 'tricep machine, triceps press machine',
  'machine-curl': 'bicep curl machine, biceps machine',
  'hammer-curl': 'dumbbell hammer curl',
  'farmers-carry': 'farmer’s walk',
  'wrist-rotation': 'forearm rotation, pronation, supination',
  'crunch': 'ab crunch',
  'captains-chair-raise': 'captain’s chair, vertical knee raise, knee raise station',
  'hanging-leg-raise': 'leg raise',
  'lying-leg-raise': 'leg raise, floor leg raise',
  'plank': 'front plank, forearm plank',
  'ab-rollout': 'ab wheel',
};

export const EXERCISES: Exercise[] = rows.map(([id, name, group, muscles, equipment, kind, rest, cues]) => ({
  id, name, group, muscles, equipment, kind, rest, cues, demo: DEMO[id], aka: AKA[id],
}));

export const EX: Record<string, Exercise> = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));

export const GROUPS: { id: Group; label: string }[] = [
  { id: 'chest', label: 'Chest' },
  { id: 'back', label: 'Back' },
  { id: 'legs', label: 'Legs' },
  { id: 'shoulders', label: 'Shoulders' },
  { id: 'arms', label: 'Arms' },
  { id: 'core', label: 'Core' },
];

export const EQUIP_LABEL: Record<Equip, string> = {
  barbell: 'Barbell',
  dumbbell: 'Dumbbells',
  machine: 'Machine',
  cable: 'Cable',
  bodyweight: 'Bodyweight',
};
/** The ways to do an exercise, in words: "Barbell or dumbbells" (only the first word capitalised). */
export const equipText = (e: { equipment: Equip[] }) => e.equipment.map((q, i) => (i ? EQUIP_LABEL[q].toLowerCase() : EQUIP_LABEL[q])).join(' or ');

/** Lower case with hyphens and apostrophes dropped and other marks as spaces, so push-up, pushup and push ups all meet. */
const fold = (t: string) => t.toLowerCase().replace(/[’'`-]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
/** Drops one plural ending, so squats finds squat and crunches finds crunch. */
const stem = (w: string) => (w.length > 4 && /(ch|sh|ss|x)es$/.test(w) ? w.slice(0, -2) : w.length > 2 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);

/** The words of a search box, ready for searchText(e).includes(word). */
export const searchWords = (q: string): string[] => fold(q).split(' ').filter(Boolean).map(stem);

/** Everything a search looks through for one exercise: its names, muscles, group and equipment. */
export const searchText = (e: Exercise): string =>
  fold(`${e.name} ${e.aka ?? ''} ${e.muscles} ${e.group} ${e.equipment.map((q) => EQUIP_LABEL[q]).join(' ')}`);

/** Exercises that work the same group, for the logger's swap sheet. */
export function alternatives(id: string): Exercise[] {
  const e = EX[id];
  if (!e) return [];
  return EXERCISES.filter((x) => x.group === e.group && x.id !== id && (x.kind === 'time') === (e.kind === 'time'));
}
