// Built-in programs. Format per week variant:
//   "# Day title: Mon, Wed"           starts a day (weekdays optional)
//   "sets | Name: target ; Name: target"   one block; 2+ exercises = superset
const CYAN = '#2bbfe8', AMBER = '#e9a514', RED = '#d42a2a';

const PROGRAMS = [
  {
    id: 'ka-zero', icon: 'footprints', group: 'Knee Ability', name: 'Knee Ability Zero', category: 'Zero Equipment', color: CYAN,
    desc: 'No weights or equipment, no working through pain, no special abilities needed to start. Exercises joined by a bracket are a superset: do 1 set of each in the bracket.',
    weeks: { A: `
# Knee Ability Routine: Mon, Wed, Fri
1 | Backward Walking: Walk backwards for 5 Mins
1 | Tibialis Raise: 20 Reps
1 | Straight Leg Calf Raise: up to 25 Reps
1 | Bent Leg Calf Raise: up to 25 Reps
2 | Patrick Step Down: 25 Reps Per Side
3 | ATG Split Squat: up to 10 Reps Per Side
1 | Elephant Walk: 20 Reps Per Side
1 | L-Sit: 20 Reps or 20 secs hold
1 | Active Couch Stretch: up to 45 Secs Per Side
1 | Piriformis Push-up: 20 Reps Per Side
1 | Standing Pancake Pulse: 20 Reps
` },
  },
  {
    id: 'ka-basics', icon: 'sneaker-move', group: 'Knee Ability', name: 'Knee Ability Basics', category: 'Basics', color: CYAN,
    desc: 'Adds basic equipment to build on the results of Knee Ability Zero.',
    weeks: { A: `
# Knee Ability Workout A: Mon
1 | ATG Warm-up: 100 yards (forward & backward)
1 | Tibialis Raise: 20 Reps
2 | Single-Leg Calf Raise: To Failure
2 | Step Down Progression: 20 Reps Per Side
3 | ATG Split Squat: 10 Reps Per Side
3 | Slow-Eccentric Front Squat: 5 Reps
2 | Ham Roller: 10 Reps ; Garhammer Raise: 20 Reps
2 | Pigeon Stretch: 30-60s Per Side ; Standing Pancake: 30 Secs
# Optional Sled-Stretch-Upper: Tue
1 | ATG Warm-up: 100 yards (forward & backward)
2 | Slant Calf Stretch: 30 Secs Per Side on Slantboard ; Couch Stretch: 30 Secs Per Side ; Pigeon Stretch: 30-60s Per Side
2 | ATG Shoulder Press: 10 Reps ; ATG Pull-up Progression: To Failure ; External Rotation: 10 Reps Per Side
# Knee Ability Workout B: Thu
1 | ATG Warm-up: 100 yards (forward & backward)
1 | Tibialis Raise: 20 Reps
2 | Single-Leg Calf Raise: To Failure
2 | Step Down Progression: 20 Reps Per Side
3 | ATG Split Squat: 10 Reps Per Side
3 | Slow-Eccentric Front Squat: 5 Reps
2 | Full-Stretch RDL: 15 Reps ; Garhammer Raise: 20 Reps
2 | Pigeon Stretch: 30-60s Per Side ; Standing Pancake: 30 Secs
# Optional Sled-Stretch-Upper: Fri
1 | ATG Warm-up: 100 yards (forward & backward)
2 | Slant Calf Stretch: 30 Secs Per Side on Slantboard ; Couch Stretch: 30 Secs Per Side ; Pigeon Stretch: 30-60s Per Side
2 | ATG Push-up Progression: Burnout ; Bodyweight Row: To Failure per side ; External Rotation: 12 Reps Per Side
` },
  },
  {
    id: 'ka-pro', icon: 'barbell', group: 'Knee Ability', name: 'Knee Ability Pro', category: 'Knee', color: AMBER,
    desc: 'Knee Ability with access to all the helpful equipment.',
    weeks: { A: `
# Knee Ability Workout A: Mon
1 | ATG Warm-up: 100 yards (forward & backward)
1 | Tibialis Raise: 20 Reps
2 | Single-Leg Calf Raise: To Failure
2 | Petersen Step Down: 20 Reps Per Side
3 | ATG Split Squat: 10 Reps Per Side
3 | Slow-Eccentric Front Squat: 5 Reps
2 | Eccentric-Only Nordic: 5 Reps ; Sissy Squat: 5 Reps ; Garhammer Raise: 20 Reps
2 | Pigeon Stretch: 30-60s Per Side ; Standing Pancake: 30 Secs
# Optional Sled-Stretch-Upper: Tue
1 | ATG Warm-up: 100 yards (forward & backward)
2 | Slant Calf Stretch: 30 Secs Per Side on Slantboard ; Couch Stretch: 30 Secs Per Side ; Pigeon Stretch: 30-60s Per Side
2 | ATG Shoulder Press: 10 Reps ; ATG Pull-up Progression: To Failure ; External Rotation: 10 Reps Per Side
# Knee Ability Workout B: Thu
1 | ATG Warm-up: 100 yards (forward & backward)
1 | Tibialis Raise: 20 Reps
2 | Single-Leg Calf Raise: To Failure
2 | Petersen Step Down: 20 Reps Per Side
3 | ATG Split Squat: 10 Reps Per Side
3 | Slow-Eccentric Back Squat: 5 Reps
2 | Full-Stretch RDL: 15 Reps ; Bodyweight Leg Extensions: 5 Reps
2 | Pigeon Stretch: 30-60s Per Side ; Standing Pancake: 30 Secs
# Optional Sled-Stretch-Upper: Fri
1 | ATG Warm-up: 100 yards (forward & backward)
2 | Slant Calf Stretch: 30 Secs Per Side on Slantboard ; Couch Stretch: 30 Secs Per Side ; Pigeon Stretch: 30-60s Per Side
2 | ATG Push-up Progression: Burnout ; Bodyweight Row: To Failure per side ; External Rotation: 10 Reps Per Side
` },
  },
  {
    id: 'knee-dense', icon: 'bone', group: 'Knee Ability', name: 'Knee Dense', category: 'Knee', color: AMBER,
    desc: 'A 12-week block of dense lower-body sessions with hip and upper-body days in between.',
    weeks: { A: `
# Lower Body Session 1: Mon
1 | Sled: Backwards for 5 Mins
3 | Tibialis Raise: 20 Reps ; Nordic Eccentric: 5 Reps ; Hip Flexors: 20 Reps
10 | Poliquin Step Up: 10 Reps Per Min
2 | Couch Stretch: 1 Min Per Side
# Hips & Upper Body Mobility: Tue
3 | External Rotation: 15 Reps Per Side ; Pullover: 12 Reps ; Trap-3 Raise: 5 Reps ; Pigeon: 20 Reps per side ; Seated Goodmorning: 20 Reps
# Lower Body Session 2: Wed
1 | Sled: Backwards for 5 Mins
3 | Tibialis Raise: 20 Reps ; Nordic Eccentric: 5 Reps ; Bent Leg Calf Raise: 20 Reps per leg
10 | ATG Split Squat: 5 Reps Per Side
2 | Couch Stretch: 1 Min Per Side
# Hips & Upper Body Strength: Thu
3 | Zottman Curl: 5 Reps ; Powell Raise: 10 Reps Per Side ; Incline Chest Press: 15 Reps
3 | Pigeon: 20 Reps per side ; Jefferson Curl: 10 Reps
# Lower Body Session 3: Fri
1 | Sled: Backwards for 5 Mins
3 | Tibialis Raise: 20 Reps ; Hip Flexors: 20 Reps ; Straight Leg Calf Raise: 15 Reps per side
1 | ATG Split Squat: 25 Reps Per Side
10 | VMO Squat: 10 Reps per minute
2 | Couch Stretch: 1 Min Per Side
# Rest: Sat, Sun
` },
  },
  {
    id: 'atg-basics', icon: 'person-simple-tai-chi', group: 'ATG Basics', name: 'ATG Basics', category: 'Basics', color: RED,
    desc: 'The go-to basics. Every exercise has step-by-step levels, so you start where you are right now.',
    weeks: { A: `
# Lower Body Day: Mon
1 | ATG Warm-up: 100 yards (forward & backward)
2 | Tibialis Raise + Rotation: 20 Reps
1 | Seated Calf Raise: 10 - 20 Reps
2 | Ham Roller: 5 - 10 Reps ; Step Down Progression: 20 - 25 Reps Per Side
4 | Close-Stance Heel-Elevated Squat: 5 - 10 Reps
2 | Couch Stretch: 30-60s Per Side
# Upper Body Day: Wed
2 | Shoulder External Rotation: 6 - 8 Reps Per Side ; Powell Raise: 6 - 8 Reps Per Side ; Trap-3 Progression: 5 - 10 Reps
2 | Full Pull-up: To Failure ; Full Range Overhead Press: up to 6 - 10 Reps
2 | ATG Row: 8 - 12 Reps per side ; ATG Pushup: Burnout
2 | Forearms (Optional): 5 - 15 Reps
# Spine Day: Fri
1 | ATG Warm-up: 100 yards (forward & backward)
2 | Full Single Leg Calf Raise: 10 - 20 Reps
3 | Back Extension Progression: 10 - 20 Reps ; ATG Split Squat Progression: 10 Reps Per Side
2 | QL Extension: 10 Reps Per Side ; Hip Flexors: 20 Reps
2 | Internal & External Hip Rotation: 1 Min each side ; Pancake: 30 Secs
` },
  },
  {
    id: 'basketball', icon: 'basketball', group: 'Basketball', name: 'Basketball', category: 'Pro Sports', color: AMBER,
    desc: 'Full-body program for jumping, cutting and sprinting. Long ranges of motion for strength and mobility, built for durability. 3 days per week.',
    weeks: {
      A: `
# Lower Body Day
1 | ATG Warm-up: 100 yards (forward & backward)
1 | Tibialis Raise + Rotation: 20 Reps
2 | Seated Calf Machine: 8 - 12 Reps
2 | Step Down Progression: 20 Reps
2 | Nordic: 5 Reps ; Bodyweight Quad Extension: 5 - 10 Reps
5 | Full Squat With Bands Or Chains: 3 - 5 Reps
# Upper Body Day
1-2 | Full Pull-up: To Failure
1-2 | Full Range Overhead Press: up to 10 Reps
1-2 | ATG Row: 12 Reps
1-2 | ATG Pushup: Burnout
1-2 | Shoulder External Rotation: 10 Reps Per Side
1-2 | Forearms (Optional): 5 - 15 Reps
# Spine Day
1 | ATG Warm-up: 100 yards (forward & backward)
1 | Ankle Wobble Board: 40 Reps
2 | Full Single Leg Calf Raise: 10 - 20 Reps
3 | Back Extension Progression: 10 - 20 Reps ; ATG Split Squat Progression: 6 - 8 Reps Per Side
2 | QL Extension: 10 Reps Per Side ; Hip Flexors: 20 Reps
2 | Internal & External Hip Rotation: 1 Min each side ; Pancake: 30 Secs
`,
      B: `
# Lower Body
1 | ATG Warm-up: 100 yards (forward & backward)
1 | Tibialis Raise + Rotation: 20 Reps
2 | Seated Calf Machine: 8 - 12 Reps
2 | Sissy Squat: 10 Reps ; Ham Roller: 10 - 20 Reps
4 | Hang Clean: 5 Reps
4 | Banded RDL: 5 - 10 Reps
2 | Couch Stretch: 30-60s Per Side
# Upper Body
1 | Full Pull-up: To Failure
1 | Full Range Overhead Press: up to 10 Reps
1 | ATG Row: 12 Reps
1 | ATG Pushup: Burnout
1 | Shoulder External Rotation: 10 Reps Per Side
1 | Forearms (Optional): 5 - 15 Reps
# Spine Day
1 | ATG Warm-up: 100 yards (forward & backward)
1 | Ankle Wobble Board: 40 Reps
2 | Full Single Leg Calf Raise: 10 - 20 Reps
3 | Single Leg Back Extension: 10 - 20 Reps ; Cossack Squat: 10 Reps Per Side
2 | QL Extension: 10 Reps Per Side ; Single Leg Hip Flexor: 6 - 8 Reps
2 | Internal & External Hip Rotation: 1 Min each side ; Pancake: 30 Secs
`,
    },
  },
  {
    id: 'volleyball', icon: 'volleyball', group: 'Volleyball', name: 'Volleyball', category: 'Pro Sports', color: AMBER,
    desc: 'Full-body program for jumping, cutting and hitting, with extra work for ankles, knees and shoulders. 3 days per week.',
    weeks: {
      A: `
# Lower Body Day
1 | ATG Warm-up: 100 yards (forward & backward)
1 | Tibialis Raise + Rotation: 20 Reps
2 | Seated Calf Machine: 8 - 12 Reps
2 | Step Down Progression: 20 Reps
2 | Nordic: 5 Reps ; Bodyweight Quad Extension: 5 - 10 Reps
5 | Full Squat With Bands Or Chains: 3 - 5 Reps
# Upper Body Day
2 | Face Pull Or Band Pullapart: 8 - 12 Reps ; Trap-3 Raise: 8 - 12 Reps
2 | Shoulder External Rotation: 10 Reps Per Side ; Powell Raise: 10 Reps Per Side
2 | Pullover: 8 - 12 Reps ; ATG Incline Press: Up to 5 - 8 Reps
2 | Full Chin-up: To Failure
# Spine Day
1 | ATG Warm-up: 100 yards (forward & backward)
1 | Ankle Wobble Board: 40 Reps
2 | Full Single Leg Calf Raise: 10 - 20 Reps
3 | Back Extension Progression: 10 - 20 Reps ; ATG Split Squat Progression: 6 - 8 Reps Per Side
2 | QL Extension: 10 Reps Per Side ; Hip Flexors: 20 Reps
2 | Internal & External Hip Rotation: 1 Min each side ; Pancake: 30 Secs
`,
      B: `
# Lower Body
1 | ATG Warm-up: 100 yards (forward & backward)
1 | Tibialis Raise + Rotation: 20 Reps
2 | Seated Calf Machine: 8 - 12 Reps
2 | Sissy Squat: 10 Reps ; Ham Roller: 10 - 20 Reps
5 | Banded RDL: 5 - 10 Reps
2 | Couch Stretch: 30-60s Per Side
# Upper Body
2 | Face Pull Or Band Pullapart: 8 - 12 Reps ; Trap-3 Raise: 8 - 12 Reps
2 | Shoulder External Rotation: 10 Reps Per Side ; Powell Raise: 10 Reps Per Side
2 | Pullover: 8 - 12 Reps ; Full Range Overhead Press: up to 5 - 8 Reps
2 | Full Pull-up: To Failure
# Spine Day
1 | ATG Warm-up: 100 yards (forward & backward)
1 | Ankle Wobble Board: 40 Reps
2 | Full Single Leg Calf Raise: 10 - 20 Reps
3 | Single Leg Back Extension: 10 - 20 Reps ; Cossack Squat: 10 Reps Per Side
2 | QL Extension: 10 Reps Per Side ; Single Leg Hip Flexor: 6 - 8 Reps
2 | Internal & External Hip Rotation: 1 Min each side ; Pancake: 30 Secs
`,
    },
  },
  {
    id: 'soccer', icon: 'soccer-ball', group: 'Soccer', name: 'Soccer', category: 'Pro Sports', color: AMBER,
    desc: 'Full-body program for sprinting, cutting and striking. Long ranges of motion for strength, mobility and durability on the pitch.',
    weeks: {
      A: `
# Lower Body Day: Mon
1 | ATG Warm-up: 100 yards (forward & backward)
1 | Tibialis Raise + Rotation: 20 Reps
2 | Seated Calf Machine: 8 - 12 Reps
2 | Step Down Progression: 20 Reps
2 | Nordic: 5 Reps ; Bodyweight Quad Extension: 5 - 10 Reps
4 | Full Squat With Bands Or Chains: 3 - 5 Reps
# Upper Body Day: Wed
1 | Full Pull-up: To Failure
1 | Full Range Overhead Press: up to 10 Reps
1 | ATG Row: 12 Reps
1 | ATG Pushup: Burnout
1 | Shoulder External Rotation: 10 Reps Per Side
1 | Forearms (Optional): 5 - 15 Reps
# Spine Day: Fri
1 | ATG Warm-up: 100 yards (forward & backward)
2 | Full Single Leg Calf Raise: 10 - 20 Reps
3 | Back Extension Progression: 10 - 20 Reps ; ATG Split Squat Progression: 6 - 8 Reps Per Side
2 | QL Extension: 10 Reps Per Side ; Hip Flexors: 20 Reps
2 | Internal & External Hip Rotation: 1 Min each side ; Pancake: 30 Secs
`,
      B: `
# Lower Body Day: Mon
1 | ATG Warm-up: 100 yards (forward & backward)
1 | Tibialis Raise + Rotation: 20 Reps
2 | Seated Calf Machine: 8 - 12 Reps
2 | Sissy Squat: 10 Reps ; Ham Roller: 10 - 20 Reps
3 | Hang Clean: 3 - 5 Reps
4 | Banded RDL: 5 - 10 Reps
2 | Couch Stretch: 30-60s Per Side
# Upper Body Day: Wed
1 | Full Pull-up: To Failure
1 | Full Range Overhead Press: up to 10 Reps
1 | ATG Row: 12 Reps
1 | ATG Pushup: Burnout
1 | Shoulder External Rotation: 10 Reps Per Side
1 | Forearms (Optional): 5 - 15 Reps
# Spine Day: Fri
1 | ATG Warm-up: 100 yards (forward & backward)
2 | Full Single Leg Calf Raise: 10 - 20 Reps
3 | Single Leg Back Extension: 10 - 20 Reps ; Cossack Squat: 10 Reps Per Side
2 | QL Extension: 10 Reps Per Side ; Single Leg Hip Flexor: 5 - 8 Reps
2 | Internal & External Hip Rotation: 1 Min each side ; Pancake: 30 Secs
`,
    },
  },
];
