export type YmcaSnapshotSession = {
  id: string;
  date: string;
  branchName: string;
  activityName: 'Lap Swim' | 'Recreation Swim';
  startTime: string;
  endTime: string;
  laneLabel?: '1 lane' | '2 lanes';
};

export const ymcaScheduleMeta = {
  validFrom: '2026-12-17',
  validTo: '2026-12-20',
  checkedOn: '2026-12-17',
  sourceNote: 'From the YMCA of SF public pool schedule',
} as const;

export const ymcaScheduleSessions: YmcaSnapshotSession[] = [
  { id: 'embarcadero-2026-12-17-lap-0530', date: '2026-12-17', branchName: 'Embarcadero YMCA', activityName: 'Lap Swim', startTime: '05:30', endTime: '20:30' },
  { id: 'embarcadero-2026-12-17-rec-0900', date: '2026-12-17', branchName: 'Embarcadero YMCA', activityName: 'Recreation Swim', startTime: '09:00', endTime: '12:30' },
  { id: 'embarcadero-2026-12-18-lap-0530', date: '2026-12-18', branchName: 'Embarcadero YMCA', activityName: 'Lap Swim', startTime: '05:30', endTime: '20:30' },
  { id: 'embarcadero-2026-12-18-rec-0900', date: '2026-12-18', branchName: 'Embarcadero YMCA', activityName: 'Recreation Swim', startTime: '09:00', endTime: '12:30' },
  { id: 'embarcadero-2026-12-19-lap-0700', date: '2026-12-19', branchName: 'Embarcadero YMCA', activityName: 'Lap Swim', startTime: '07:00', endTime: '16:30' },
  { id: 'embarcadero-2026-12-19-rec-0900', date: '2026-12-19', branchName: 'Embarcadero YMCA', activityName: 'Recreation Swim', startTime: '09:00', endTime: '14:00' },

  { id: 'chinatown-2026-12-17-lap-0800', date: '2026-12-17', branchName: 'Chinatown YMCA', activityName: 'Lap Swim', startTime: '08:00', endTime: '13:00' },
  { id: 'chinatown-2026-12-17-lap-1430', date: '2026-12-17', branchName: 'Chinatown YMCA', activityName: 'Lap Swim', startTime: '14:30', endTime: '19:30' },
  { id: 'chinatown-2026-12-18-lap-0800', date: '2026-12-18', branchName: 'Chinatown YMCA', activityName: 'Lap Swim', startTime: '08:00', endTime: '13:00' },
  { id: 'chinatown-2026-12-18-lap-1430', date: '2026-12-18', branchName: 'Chinatown YMCA', activityName: 'Lap Swim', startTime: '14:30', endTime: '19:30' },
  { id: 'chinatown-2026-12-19-lap-0800', date: '2026-12-19', branchName: 'Chinatown YMCA', activityName: 'Lap Swim', startTime: '08:00', endTime: '15:30' },
  { id: 'chinatown-2026-12-20-lap-0800', date: '2026-12-20', branchName: 'Chinatown YMCA', activityName: 'Lap Swim', startTime: '08:00', endTime: '15:30' },

  { id: 'stonestown-2026-12-17-lap-0535', date: '2026-12-17', branchName: 'Stonestown Family YMCA', activityName: 'Lap Swim', startTime: '05:35', endTime: '08:20' },
  { id: 'stonestown-2026-12-17-lap-1300-1lane', date: '2026-12-17', branchName: 'Stonestown Family YMCA', activityName: 'Lap Swim', startTime: '13:00', endTime: '15:45', laneLabel: '1 lane' },
  { id: 'stonestown-2026-12-17-rec-1100', date: '2026-12-17', branchName: 'Stonestown Family YMCA', activityName: 'Recreation Swim', startTime: '11:00', endTime: '12:55' },
  { id: 'stonestown-2026-12-17-rec-1940', date: '2026-12-17', branchName: 'Stonestown Family YMCA', activityName: 'Recreation Swim', startTime: '19:40', endTime: '20:30' },
  { id: 'stonestown-2026-12-17-rec-1800-1lane', date: '2026-12-17', branchName: 'Stonestown Family YMCA', activityName: 'Recreation Swim', startTime: '18:00', endTime: '18:30', laneLabel: '1 lane' },
  { id: 'stonestown-2026-12-18-lap-0535', date: '2026-12-18', branchName: 'Stonestown Family YMCA', activityName: 'Lap Swim', startTime: '05:35', endTime: '08:30' },
  { id: 'stonestown-2026-12-18-lap-1235-1lane', date: '2026-12-18', branchName: 'Stonestown Family YMCA', activityName: 'Lap Swim', startTime: '12:35', endTime: '14:55', laneLabel: '1 lane' },
  { id: 'stonestown-2026-12-18-lap-1705-2lanes', date: '2026-12-18', branchName: 'Stonestown Family YMCA', activityName: 'Lap Swim', startTime: '17:05', endTime: '18:05', laneLabel: '2 lanes' },
  { id: 'stonestown-2026-12-18-rec-0835', date: '2026-12-18', branchName: 'Stonestown Family YMCA', activityName: 'Recreation Swim', startTime: '08:35', endTime: '09:40' },
  { id: 'stonestown-2026-12-18-rec-1100', date: '2026-12-18', branchName: 'Stonestown Family YMCA', activityName: 'Recreation Swim', startTime: '11:00', endTime: '12:30' },
  { id: 'stonestown-2026-12-18-rec-1500-2lanes', date: '2026-12-18', branchName: 'Stonestown Family YMCA', activityName: 'Recreation Swim', startTime: '15:00', endTime: '17:00', laneLabel: '2 lanes' },
  { id: 'stonestown-2026-12-19-lap-1435-2lanes', date: '2026-12-19', branchName: 'Stonestown Family YMCA', activityName: 'Lap Swim', startTime: '14:35', endTime: '16:30', laneLabel: '2 lanes' },
  { id: 'stonestown-2026-12-19-rec-1135-2lanes', date: '2026-12-19', branchName: 'Stonestown Family YMCA', activityName: 'Recreation Swim', startTime: '11:35', endTime: '14:30', laneLabel: '2 lanes' },
  { id: 'stonestown-2026-12-20-lap-0705', date: '2026-12-20', branchName: 'Stonestown Family YMCA', activityName: 'Lap Swim', startTime: '07:05', endTime: '08:05' },
  { id: 'stonestown-2026-12-20-lap-1435-2lanes', date: '2026-12-20', branchName: 'Stonestown Family YMCA', activityName: 'Lap Swim', startTime: '14:35', endTime: '16:30', laneLabel: '2 lanes' },
  { id: 'stonestown-2026-12-20-rec-1135-2lanes', date: '2026-12-20', branchName: 'Stonestown Family YMCA', activityName: 'Recreation Swim', startTime: '11:35', endTime: '14:30', laneLabel: '2 lanes' },
];
