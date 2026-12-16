// Official SF Rec & Park pool schedules (Winter Holiday 2026), transcribed Dec 16, 2026 from each pool's PDF on recpark.sf.gov.
export const recparkMeta = {"source": "San Francisco Recreation and Parks, pool schedule PDFs linked from each pool's page on recpark.sf.gov", "sourceIndexUrl": "https://recpark.sf.gov/482/Swimming-Pools", "checkedAt": "2026-12-16", "fees": {"adult": 8, "youth": 2, "text": "$8 adults · $2 youth (drop-in, exact cash or card)"}, "citywideClosures": [{"date": "2026-12-25", "note": "All city pools closed (Christmas)"}, {"date": "2027-01-01", "note": "All city pools closed (New Year's Day)"}], "citywideEarlyClose": [{"date": "2026-12-24", "closeAt": "17:00"}, {"date": "2026-12-31", "closeAt": "17:00"}], "closedPools": [{"id": "mission", "name": "Mission Community Pool", "address": "1 Linda St", "lat": 37.7595, "lng": -122.4227, "note": "Outdoor pool closed for the season; reopens for the 2027 season in mid-May.", "sourceUrl": "https://recpark.sf.gov/Facilities/Facility/Details/Mission-Community-Pool-217"}]} as const;
export const recparkPools = [{"id": "hamilton", "name": "Hamilton Pool", "address": "1900 Geary Blvd (entrance on Post St)", "lat": 37.7844, "lng": -122.4351, "phone": "(415) 292-2008", "sourceUrl": "https://recpark.sf.gov/DocumentCenter/View/30660", "scheduleName": "Winter Holiday 2026", "validFrom": "2026-12-15", "validTo": "2027-01-02", "features": ["Heated", "Two indoor water slides", "Small pool"], "note": "Children must be over 48 in. for the yellow slide; orange slide needs a deep-water test."}, {"id": "balboa", "name": "Balboa Pool", "address": "51 Havelock St (San Jose Ave)", "lat": 37.7263, "lng": -122.4433, "phone": "(415) 831-6805", "sourceUrl": "https://recpark.sf.gov/DocumentCenter/View/30649", "scheduleName": "Winter Holiday 2026", "validFrom": "2026-12-15", "validTo": "2027-01-02", "features": ["Main pool", "Small pool", "Parking"], "note": "Small pool is open for shallow lap swim and parent-child swimming on the steps during lap swim."}, {"id": "coffman", "name": "Coffman Pool", "address": "1701 Visitacion Ave", "lat": 37.7133, "lng": -122.4157, "phone": "(415) 337-9085", "sourceUrl": "https://recpark.sf.gov/DocumentCenter/View/30658", "scheduleName": "Winter Holiday 2026", "validFrom": "2026-12-15", "validTo": "2027-01-02", "features": ["33 1/3 yd pool", "About 81°F", "Parking"]}, {"id": "garfield", "name": "Garfield Pool", "address": "1271 Treat Ave (26th & Harrison)", "lat": 37.75, "lng": -122.4121, "phone": "(628) 652-7221", "sourceUrl": "https://recpark.sf.gov/DocumentCenter/View/30659", "scheduleName": "Winter Holiday 2026", "validFrom": "2026-12-13", "validTo": "2026-12-31", "features": ["Main pool", "Small pool"], "note": "Closed Fridays and Saturdays in this schedule."}, {"id": "mlk", "name": "Martin Luther King Jr. Pool", "address": "5701 3rd St (Carroll Ave & Keith St)", "lat": 37.7254, "lng": -122.393, "phone": "(415) 822-2807", "sourceUrl": "https://recpark.sf.gov/DocumentCenter/View/30670", "scheduleName": "Winter Holiday 2026", "validFrom": "2026-12-15", "validTo": "2027-01-02", "features": ["25 yd x 25 m pool", "Tot wading pool", "Parking"], "note": "Training closure Dec 24, 12 PM to 2:30 PM."}, {"id": "north-beach", "name": "North Beach Pool", "address": "661 Lombard St", "lat": 37.8027, "lng": -122.4123, "phone": "(415) 391-0407", "sourceUrl": "https://recpark.sf.gov/DocumentCenter/View/30661", "scheduleName": "Winter Holiday 2026", "validFrom": "2026-12-15", "validTo": "2027-01-02", "features": ["Cool lap pool 76°F", "Warm pool 86°F", "Dry sauna (adults)"], "note": "Two schedules: cool pool https://recpark.sf.gov/DocumentCenter/View/30661 and warm pool https://recpark.sf.gov/DocumentCenter/View/30662"}, {"id": "rossi", "name": "Rossi Pool", "address": "600 Arguello Blvd (at Anza)", "lat": 37.7791, "lng": -122.4583, "phone": "(628) 652-7230", "sourceUrl": "https://recpark.sf.gov/DocumentCenter/View/30663", "scheduleName": "Winter Holiday 2026", "validFrom": "2026-12-13", "validTo": "2026-12-31", "features": ["33.3 yd pool"], "note": "Closed Fridays and Saturdays in this schedule."}, {"id": "sava", "name": "Sava Pool", "address": "2695 19th Ave (at Wawona)", "lat": 37.7378, "lng": -122.4759, "phone": "(415) 661-6327", "sourceUrl": "https://recpark.sf.gov/DocumentCenter/View/30664", "scheduleName": "Winter Holiday 2026", "validFrom": "2026-12-22", "validTo": "2027-01-02", "features": ["25 yd, 8 lanes", "Parking"], "note": "Closed for annual maintenance until Dec 22, 2026."}];
// One session per line: poolId|Day|start|end|type|label|closedDates(comma)|onlyDates(comma)|exceptions(; )
export const recparkSessionLines = `
hamilton|Tue|09:00|11:00|exercise|Self-Guided Exercise (2 lanes)
hamilton|Tue|09:00|11:00|lap|Lap Swim (4 lanes)
hamilton|Tue|11:00|12:30|lap|Lap Swim (6 lanes)
hamilton|Tue|13:00|15:00|family|Family Swim (Waterslide)
hamilton|Tue|16:30|17:30|parent_tot|Parent and Tot (Small Pool)
hamilton|Wed|06:30|08:30|lap|Lap Swim (6 lanes)
hamilton|Wed|09:00|11:00|exercise|Self-Guided Exercise (2 lanes)
hamilton|Wed|09:00|11:00|lap|Lap Swim (4 lanes)
hamilton|Wed|11:00|12:30|lap|Lap Swim (6 lanes)
hamilton|Wed|13:00|15:00|family|Family Swim (Waterslide)
hamilton|Wed|16:30|17:30|parent_tot|Parent and Tot (Small Pool)
hamilton|Wed|18:30|20:00|lap|Lap Swim (6 lanes)
hamilton|Wed|18:30|20:00|parent_tot|Parent and Tot (Small Pool)
hamilton|Thu|09:00|11:00|exercise|Self-Guided Exercise (2 lanes)
hamilton|Thu|09:00|11:00|lap|Lap Swim (4 lanes)
hamilton|Thu|11:00|12:30|lap|Lap Swim (6 lanes)|2026-12-24
hamilton|Thu|13:00|15:00|lap|Lap Swim (3 lanes)|||Starts at 2 PM on Dec 24
hamilton|Thu|13:00|15:00|family|Family Swim (3 lanes + Small Pool)|||Starts at 2 PM on Dec 24
hamilton|Thu|16:30|17:30|parent_tot|Parent and Tot (Small Pool)
hamilton|Fri|06:30|08:30|lap|Lap Swim (6 lanes)
hamilton|Fri|09:00|11:00|exercise|Self-Guided Exercise (2 lanes)
hamilton|Fri|09:00|11:00|lap|Lap Swim (4 lanes)
hamilton|Fri|11:00|12:30|lap|Lap Swim (6 lanes)
hamilton|Fri|13:00|15:00|lap|Lap Swim (4 lanes)
hamilton|Fri|13:00|15:00|family|Family Swim (2 lanes + Small Pool)
hamilton|Fri|18:30|20:00|family|Family Swim
hamilton|Sat|09:00|12:00|lap|Lap Swim (6 lanes)
hamilton|Sat|09:00|12:00|parent_tot|Parent and Tot (Small Pool)
hamilton|Sat|13:30|15:30|family|Family Swim (Waterslide)
hamilton|Sat|16:00|17:00|lap|Lap Swim (6 lanes)
hamilton|Sat|16:00|17:00|parent_tot|Parent and Tot (Small Pool)
balboa|Tue|07:00|10:00|lap|Lap Swim
balboa|Tue|10:30|12:00|senior|Senior/Therapy Swim
balboa|Tue|12:30|14:00|lap|Lap Swim
balboa|Tue|14:30|17:30|family|Family/Lap Swim (Small/Main)
balboa|Wed|09:00|10:15|lap|Lap Swim
balboa|Wed|10:30|12:00|senior|Senior/Therapy Swim
balboa|Wed|12:30|15:00|lap|Lap Swim (Main Pool)
balboa|Wed|14:00|15:00|family|Family Swim (Small Pool)
balboa|Wed|15:30|17:30|family|Family/Lap Swim (Small/Main)
balboa|Thu|07:00|10:00|lap|Lap Swim
balboa|Thu|10:00|11:00|senior|Senior/Therapy Swim
balboa|Thu|11:30|14:00|lap|Lap Swim|2026-12-24||Closed every 4th Thursday
balboa|Thu|14:30|17:00|lap|Lap Swim
balboa|Thu|18:00|19:30|family|Family Swim
balboa|Fri|09:00|10:15|lap|Lap Swim
balboa|Fri|10:30|12:00|senior|Senior/Therapy/Access Swim
balboa|Fri|12:00|13:00|exercise|Water Exercise
balboa|Fri|13:30|15:00|lap|Lap Swim
balboa|Fri|15:30|17:30|family|Family/Lap Swim (Small/Main)
balboa|Sat|09:00|11:00|lap|Lap Swim
balboa|Sat|12:30|14:00|family|Family Swim
balboa|Sat|14:30|15:30|family|Family Swim
balboa|Sat|16:00|17:00|lap|Lap Swim
coffman|Tue|07:00|08:30|lap|Lap Swim
coffman|Tue|08:45|10:00|senior|Senior/Therapy Swim
coffman|Tue|10:00|11:00|exercise|Self-Guided Exercise
coffman|Tue|11:30|13:00|lap|Lap Swim
coffman|Tue|14:00|16:00|senior|Senior Swim (4 lanes)
coffman|Tue|14:00|16:00|family|Family Swim (2 lanes)
coffman|Wed|09:00|10:30|senior|Senior Swim / Self-Guided Exercise
coffman|Wed|11:00|13:00|lap|Lap Swim
coffman|Wed|13:30|14:30|family|Rec Swim
coffman|Wed|15:30|17:30|family|Family Swim
coffman|Wed|18:00|19:00|family|Family Swim (3 lanes)
coffman|Wed|18:00|19:00|lap|Lap Swim (3 lanes)
coffman|Thu|07:00|08:30|lap|Lap Swim
coffman|Thu|08:45|10:00|senior|Senior/Therapy Swim
coffman|Thu|10:00|11:00|exercise|Self-Guided Exercise
coffman|Thu|11:30|13:00|lap|Lap Swim|2026-12-24||Closed every 4th Thursday for training
coffman|Thu|14:30|16:00|lap|Lap Swim
coffman|Fri|09:00|10:30|senior|Senior Swim / Self-Guided Exercise
coffman|Fri|11:00|13:00|lap|Lap Swim
coffman|Fri|14:00|15:00|family|Rec Swim
coffman|Fri|15:30|17:30|family|Family Swim
coffman|Sat|09:00|11:00|family|Family Swim
coffman|Sat|11:45|12:45|senior|Senior Swim
coffman|Sat|13:00|14:00|parent_tot|Parent and Tots Family Swim
coffman|Sat|14:30|15:45|family|Family Swim
coffman|Sat|16:00|17:00|lap|Lap Swim
garfield|Sun|08:30|11:00|lap|Lap Swim (Main Pool)|2026-12-13
garfield|Sun|08:30|11:00|family|Rec/Family Swim (Small Pool)|2026-12-13
garfield|Sun|12:30|14:00|lap|Lap Swim (Main Pool)
garfield|Sun|12:30|14:00|family|Rec/Family Swim (Small Pool)
garfield|Sun|14:30|16:30|family|Rec/Family Swim
garfield|Mon|07:00|08:45|lap|Lap Swim (Main Pool)
garfield|Mon|07:00|08:45|family|Rec/Family Swim (Small Pool)
garfield|Mon|15:45|17:00|youth_lap|Youth Lap Swim (Main Pool)
garfield|Mon|15:45|17:00|family|Rec/Family Swim (Small Pool)
garfield|Tue|07:00|08:45|lap|Lap Swim (Main Pool)
garfield|Tue|07:00|08:45|family|Rec/Family Swim (Small Pool)
garfield|Tue|15:45|17:00|youth_lap|Youth Lap Swim (Main Pool)
garfield|Tue|15:45|17:00|family|Rec/Family Swim (Small Pool)
garfield|Wed|07:00|08:45|lap|Lap Swim (Main Pool)
garfield|Wed|07:00|08:45|family|Rec/Family Swim (Small Pool)
garfield|Wed|15:45|17:00|youth_lap|Youth Lap Swim (Main Pool)
garfield|Wed|15:45|17:00|family|Rec/Family Swim (Small Pool)
garfield|Thu|07:00|08:45|lap|Lap Swim (Main Pool)
garfield|Thu|07:00|08:45|family|Rec/Family Swim (Small Pool)
garfield|Thu|15:45|17:00|youth_lap|Youth Lap Swim (Main Pool)
garfield|Thu|15:45|17:00|family|Rec/Family Swim (Small Pool)
garfield|Mon|09:00|10:45|senior|Senior/Therapy Swim (Main Pool)
garfield|Mon|09:00|10:45|exercise|Self-Guided Exercise (Small Pool)
garfield|Mon|11:00|13:00|lap|Lap Swim (Main Pool)
garfield|Mon|11:30|12:30|exercise|Water Exercise, Instructor Led (Small Pool)
garfield|Mon|14:00|15:30|lap|Lap Swim (Main Pool)
garfield|Mon|14:00|15:30|family|Rec/Family Swim (Small Pool)
garfield|Mon|17:30|19:00|lap|Lap Swim (Main Pool)
garfield|Mon|17:30|19:00|family|Rec/Family Swim (Small Pool)
garfield|Tue|09:00|10:45|senior|Senior/Therapy Swim (Main Pool)
garfield|Tue|09:00|10:45|family|Rec/Family Swim (Small Pool)
garfield|Tue|11:00|13:00|lap|Lap Swim (Main Pool)
garfield|Tue|11:15|12:15|exercise|Water Exercise, Instructor Led (Small Pool)
garfield|Tue|14:00|15:30|lap|Lap Swim (Main Pool)
garfield|Tue|14:00|15:30|family|Rec/Family Swim (Small Pool)
garfield|Wed|09:00|10:45|senior|Senior/Therapy Swim (Main Pool)
garfield|Wed|09:00|10:45|exercise|Self-Guided Exercise (Small Pool)
garfield|Wed|11:00|13:00|lap|Lap Swim (Main Pool)
garfield|Wed|11:00|13:00|family|Rec/Family Swim (Small Pool)
garfield|Wed|14:00|15:30|family|Rec/Family Swim
garfield|Wed|17:30|19:00|lap|Lap Swim (Main Pool)
garfield|Wed|17:30|19:00|family|Rec/Family Swim (Small Pool)
garfield|Thu|09:00|10:45|senior|Senior/Therapy Swim
garfield|Thu|09:30|10:30|exercise|Deep Water Exercise (Main Pool, 1 lane)
garfield|Thu|11:00|13:00|lap|Lap Swim (Main Pool)|2026-12-24
garfield|Thu|11:00|13:00|family|Rec/Family Swim (Small Pool)|2026-12-24
garfield|Thu|14:00|15:30|lap|Lap Swim (Main Pool)
garfield|Thu|14:00|15:30|family|Rec/Family Swim (Small Pool)
mlk|Tue|09:00|12:00|senior|Senior Lap Swim (4 lanes & shallow)
mlk|Tue|09:00|12:00|lap|Lap Swim (4 lanes)
mlk|Tue|12:30|15:30|family|Rec/Family Swim (shallow)
mlk|Tue|12:30|15:30|lap|Lap Swim (8 lanes)
mlk|Tue|15:30|17:30|family|Rec/Family Swim (shallow)
mlk|Tue|15:30|17:30|lap|Lap Swim (8 lanes)
mlk|Wed|09:00|10:30|senior|Senior Lap Swim (4 lanes & shallow)
mlk|Wed|09:00|12:00|lap|Lap Swim (4 lanes)
mlk|Wed|12:30|15:30|family|Rec/Family Swim (shallow)
mlk|Wed|12:30|15:30|lap|Lap Swim (8 lanes)
mlk|Wed|15:30|17:30|family|Rec/Family Swim (shallow)
mlk|Wed|15:30|17:30|lap|Lap Swim (8 lanes)
mlk|Thu|09:00|12:00|senior|Senior Lap Swim (4 lanes & shallow)
mlk|Thu|09:00|12:00|lap|Lap Swim (4 lanes)
mlk|Thu|12:30|15:30|family|Rec/Family Swim (shallow)|2026-12-24
mlk|Thu|12:30|15:30|lap|Lap Swim (8 lanes)|2026-12-24
mlk|Thu|15:30|17:30|family|Rec/Family Swim (shallow)
mlk|Thu|15:30|17:30|lap|Lap Swim (8 lanes)
mlk|Fri|09:00|10:30|senior|Senior Lap Swim (4 lanes & shallow)
mlk|Fri|09:00|12:00|lap|Lap Swim (4 lanes)
mlk|Fri|12:30|15:30|family|Rec/Family Swim (shallow)
mlk|Fri|12:30|15:30|lap|Lap Swim (8 lanes)
mlk|Fri|15:30|17:30|family|Rec/Family Swim (shallow)
mlk|Fri|15:30|17:30|lap|Lap Swim (8 lanes)
mlk|Tue|07:30|09:00|lap|Lap Swim (10 lanes)
mlk|Thu|07:30|09:00|lap|Lap Swim (10 lanes)
mlk|Tue|18:00|19:00|exercise|Water Exercise (shallow)
mlk|Tue|18:00|19:00|lap|Lap Swim (8 lanes)
mlk|Thu|18:00|19:00|exercise|Water Exercise (shallow)
mlk|Thu|18:00|19:00|lap|Lap Swim (8 lanes)
mlk|Sat|07:00|08:30|lap|Lap Swim (10 lanes)
mlk|Sat|13:30|15:00|family|Rec/Family Swim (10 lanes)
mlk|Sat|15:30|17:00|lap|Lap Swim (10 lanes)
north-beach|Tue|07:30|10:15|lap|Lap Swim (Cool Pool, 76°F)
north-beach|Tue|10:15|12:00|lap|Lap Swim (Cool Pool, 76°F)
north-beach|Tue|12:30|15:00|lap|Lap Swim (Cool Pool, 76°F)
north-beach|Tue|15:30|18:30|lap|Lap Swim (Cool Pool, 76°F)
north-beach|Wed|09:00|10:15|lap|Lap Swim (Cool Pool, 76°F)
north-beach|Wed|10:30|11:30|lap|Lap Swim (Cool Pool, 76°F)||2026-12-23,2026-12-30
north-beach|Wed|11:45|15:30|lap|Lap Swim (Cool Pool, 76°F)
north-beach|Wed|15:30|18:30|lap|Lap Swim (Cool Pool, 76°F)
north-beach|Thu|07:30|11:00|lap|Lap Swim (Cool Pool, 76°F)
north-beach|Thu|11:00|14:00|lap|Lap Swim (Cool Pool, 76°F)|2026-12-24
north-beach|Thu|14:15|15:30|lap|Lap Swim (Cool Pool, 76°F)
north-beach|Thu|15:30|18:30|lap|Lap Swim (Cool Pool, 76°F)|||Ends at 5 PM on Dec 24 and Dec 31
north-beach|Fri|09:00|10:15|lap|Lap Swim (Cool Pool, 76°F)
north-beach|Fri|11:45|15:30|lap|Lap Swim (Cool Pool, 76°F)
north-beach|Fri|15:30|19:30|lap|Lap Swim (Cool Pool, 76°F)
north-beach|Sat|09:00|11:00|lap|Lap Swim (Cool Pool, 76°F)
north-beach|Sat|12:00|13:30|lap|Lap Swim (Cool Pool, 76°F)
north-beach|Sat|13:45|17:00|lap|Lap Swim (Cool Pool, 76°F)
north-beach|Tue|07:30|09:00|lap|Lap Swim (Lap/Therapy) (Warm Pool, 86°F)
north-beach|Tue|09:00|10:15|senior|Senior Swim (Lap/Therapy) (Warm Pool, 86°F)
north-beach|Tue|10:30|12:00|family|Rec/Family Swim (Warm Pool, 86°F)
north-beach|Tue|12:30|15:00|lap|Lap Swim (Lap/Therapy) (Warm Pool, 86°F)
north-beach|Tue|15:30|17:30|family|Rec/Family Swim (Warm Pool, 86°F)
north-beach|Tue|17:30|18:30|lap|Lap Swim (Warm Pool, 86°F)
north-beach|Wed|09:00|10:15|senior|Senior Swim (Lap/Therapy) (Warm Pool, 86°F)
north-beach|Wed|10:30|11:30|family|Rec/Family Swim (Warm Pool, 86°F)||2026-12-23,2026-12-30
north-beach|Wed|11:45|12:45|exercise|Self-Guided Exercise (Warm Pool, 86°F)
north-beach|Wed|12:50|15:30|lap|Lap Swim (Lap/Therapy) (Warm Pool, 86°F)
north-beach|Wed|16:00|18:30|family|Rec/Family Swim (Warm Pool, 86°F)
north-beach|Thu|07:30|09:00|lap|Lap Swim (Lap/Therapy) (Warm Pool, 86°F)
north-beach|Thu|09:00|11:00|senior|Senior Swim (Lap/Therapy) (Warm Pool, 86°F)
north-beach|Thu|11:15|14:00|lap|Lap Swim (Lap/Therapy) (Warm Pool, 86°F)|2026-12-24
north-beach|Thu|14:15|15:30|lap|Lap Swim (Warm Pool, 86°F)
north-beach|Thu|15:45|17:30|family|Rec/Family Swim (Warm Pool, 86°F)|||Ends at 5 PM on Dec 24 and Dec 31
north-beach|Thu|17:30|18:30|exercise|Water Exercise (instructor led, deep end) (Warm Pool, 86°F)
north-beach|Fri|09:00|10:15|senior|Senior Swim (1 lane) (Warm Pool, 86°F)
north-beach|Fri|09:00|10:15|family|Rec/Family Swim (1 lane) (Warm Pool, 86°F)
north-beach|Fri|11:45|12:45|exercise|Self-Guided Exercise (Warm Pool, 86°F)
north-beach|Fri|12:50|15:30|lap|Lap Swim (Lap/Therapy) (Warm Pool, 86°F)
north-beach|Fri|16:00|19:00|family|Rec/Family Swim (Warm Pool, 86°F)
north-beach|Sat|09:00|11:00|family|Rec/Family Swim (Warm Pool, 86°F)
north-beach|Sat|12:00|13:15|family|Rec/Family Swim (Warm Pool, 86°F)
north-beach|Sat|13:45|15:00|lap|Lap Swim (Lap/Therapy) (Warm Pool, 86°F)
north-beach|Sat|15:30|17:00|family|Rec/Family Swim (Warm Pool, 86°F)
rossi|Sun|07:30|09:30|lap|Lap Swim|||Ends at 9 AM on Dec 13
rossi|Sun|11:00|12:00|parent_tot|Parent and Tot Swim
rossi|Sun|12:30|14:00|family|Rec/Family Swim
rossi|Sun|14:30|15:30|family|Rec/Family Swim
rossi|Mon|07:30|09:45|lap|Lap Swim
rossi|Mon|10:15|11:30|family|Rec/Family Swim (3 lanes)
rossi|Mon|10:15|11:30|lap|Lap Swim (3 lanes)
rossi|Mon|12:00|13:30|senior|Senior/Therapy Swim
rossi|Mon|13:45|15:45|lap|Lap Swim
rossi|Mon|18:15|19:30|lap|Lap Swim
rossi|Tue|07:30|09:45|lap|Lap Swim
rossi|Tue|10:15|12:00|senior|Senior/Therapy Swim
rossi|Tue|12:30|15:45|lap|Lap Swim
rossi|Tue|18:15|19:30|lap|Lap Swim (3 lanes)
rossi|Tue|18:15|19:30|family|Rec/Family Swim (3 lanes)
rossi|Wed|09:00|10:45|senior|Senior/Therapy Swim
rossi|Wed|11:00|13:30|lap|Lap Swim
rossi|Wed|14:00|15:30|family|Rec/Family Swim (3 lanes)
rossi|Wed|14:00|15:30|lap|Lap Swim (3 lanes)
rossi|Thu|07:30|09:45|lap|Lap Swim
rossi|Thu|10:15|12:00|senior|Senior/Therapy Swim
rossi|Thu|10:30|11:30|exercise|Water Exercise (Instructor Led)
rossi|Thu|12:30|15:45|lap|Lap Swim|||Closed 12 PM to 2 PM on Dec 24
rossi|Thu|18:15|19:30|lap|Lap Swim (3 lanes)
rossi|Thu|18:15|19:30|family|Rec/Family Swim (3 lanes)
sava|Tue|07:30|09:00|lap|Lap Swim
sava|Tue|09:30|11:30|senior|Senior/Therapy Swim
sava|Tue|12:00|14:30|lap|Lap Swim
sava|Tue|15:00|17:00|family|Family Swim
sava|Wed|06:30|09:00|lap|Lap Swim
sava|Wed|09:30|11:30|senior|Senior/Therapy Swim
sava|Wed|12:00|14:00|lap|Lap Swim
sava|Wed|14:30|17:30|family|Lap Swim (4 lanes) / Family Swim
sava|Wed|19:00|20:30|lap|Lap Swim
sava|Thu|07:30|09:30|lap|Lap Swim
sava|Thu|10:00|12:00|senior|Senior/Therapy Swim
sava|Thu|12:30|15:00|lap|Lap Swim|2026-12-24
sava|Thu|15:30|17:30|lap|Lap Swim|||Starts 2:30 PM on the 4th Thursday; ends 5 PM on Dec 24 and Dec 31
sava|Fri|06:30|09:00|lap|Lap Swim
sava|Fri|09:30|11:30|senior|Senior/Therapy Swim
sava|Fri|12:00|15:00|lap|Lap Swim
sava|Fri|15:30|17:00|family|Lap Swim (4 lanes) / Family Swim
sava|Fri|17:30|19:30|family|Family Swim
sava|Sat|09:00|11:00|lap|Lap Swim
sava|Sat|11:30|13:00|family|Family Swim
sava|Sat|13:30|15:00|family|Family Swim
sava|Sat|15:30|17:00|lap|Lap Swim
`;
