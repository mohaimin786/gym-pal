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
};

export const EXERCISES: Exercise[] = rows.map(([id, name, group, muscles, equipment, kind, rest, cues]) => ({
  id, name, group, muscles, equipment, kind, rest, cues, demo: DEMO[id],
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

/** Exercises that work the same group, for the logger's swap sheet. */
export function alternatives(id: string): Exercise[] {
  const e = EX[id];
  if (!e) return [];
  return EXERCISES.filter((x) => x.group === e.group && x.id !== id && (x.kind === 'time') === (e.kind === 'time'));
}
