import { towns } from './towns'

export interface Route {
  id: string
  originName: string
  destinationName: string
  corridor: string
  via: string
  distanceKm: number
  durationMinutes: number
  fareStandard: number
  fareVip: number
  fareBusiness?: number
  fareVerified: boolean
}

export const routes: Route[] = [
  // === NAIROBI ROUTES ===
  // Nairobi to Coast
  { id: 'r1', originName: 'Nairobi', destinationName: 'Mombasa', corridor: 'Nairobi-Mombasa', via: 'Voi', distanceKm: 480, durationMinutes: 540, fareStandard: 1600, fareVip: 2200, fareBusiness: 1800, fareVerified: true },
  { id: 'r2', originName: 'Nairobi', destinationName: 'Malindi', corridor: 'Nairobi-Mombasa', via: 'Mombasa', distanceKm: 560, durationMinutes: 660, fareStandard: 1700, fareVip: 2600, fareBusiness: 2300, fareVerified: true },
  { id: 'r3', originName: 'Nairobi', destinationName: 'Diani', corridor: 'Nairobi-Mombasa', via: 'Mombasa', distanceKm: 520, durationMinutes: 600, fareStandard: 1700, fareVip: 2200, fareVerified: false },
  { id: 'r4', originName: 'Nairobi', destinationName: 'Kilifi', corridor: 'Nairobi-Mombasa', via: 'Mombasa', distanceKm: 500, durationMinutes: 570, fareStandard: 1700, fareVip: 2200, fareVerified: false },
  { id: 'r5', originName: 'Nairobi', destinationName: 'Watamu', corridor: 'Nairobi-Mombasa', via: 'Malindi', distanceKm: 580, durationMinutes: 680, fareStandard: 1700, fareVip: 2200, fareVerified: false },
  { id: 'r6', originName: 'Nairobi', destinationName: 'Lamu', corridor: 'Nairobi-Mombasa', via: 'Malindi', distanceKm: 680, durationMinutes: 800, fareStandard: 1700, fareVip: 2200, fareVerified: false },
  { id: 'r7', originName: 'Nairobi', destinationName: 'Mtwapa', corridor: 'Nairobi-Mombasa', via: 'Mombasa', distanceKm: 490, durationMinutes: 540, fareStandard: 1500, fareVip: 1900, fareBusiness: 1600, fareVerified: true },
  { id: 'r8', originName: 'Nairobi', destinationName: 'Bamburi', corridor: 'Nairobi-Mombasa', via: 'Mombasa', distanceKm: 485, durationMinutes: 540, fareStandard: 1500, fareVip: 1900, fareVerified: false },
  { id: 'r9', originName: 'Nairobi', destinationName: 'Mpeketoni', corridor: 'Nairobi-Mombasa', via: 'Malindi', distanceKm: 620, durationMinutes: 720, fareStandard: 1700, fareVip: 2200, fareVerified: false },
  { id: 'r10', originName: 'Nairobi', destinationName: 'Ukunda', corridor: 'Nairobi-Mombasa', via: 'Mombasa', distanceKm: 525, durationMinutes: 600, fareStandard: 1700, fareVip: 2200, fareVerified: false },
  { id: 'r11', originName: 'Nairobi', destinationName: 'Voi', corridor: 'Nairobi-Mombasa', via: '', distanceKm: 330, durationMinutes: 330, fareStandard: 1800, fareVip: 2600, fareVerified: true },

  // Nairobi to Western
  { id: 'r12', originName: 'Nairobi', destinationName: 'Kisumu', corridor: 'Nairobi-Kisumu', via: 'Kericho', distanceKm: 350, durationMinutes: 390, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'r13', originName: 'Nairobi', destinationName: 'Kakamega', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 400, durationMinutes: 450, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'r14', originName: 'Nairobi', destinationName: 'Bungoma', corridor: 'Nairobi-Kisumu', via: 'Kakamega', distanceKm: 450, durationMinutes: 510, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'r15', originName: 'Nairobi', destinationName: 'Webuye', corridor: 'Nairobi-Kisumu', via: 'Bungoma', distanceKm: 470, durationMinutes: 530, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'r16', originName: 'Nairobi', destinationName: 'Eldoret', corridor: 'Nairobi-Eldoret', via: 'Nakuru', distanceKm: 310, durationMinutes: 360, fareStandard: 1200, fareVip: 1800, fareVerified: false },
  { id: 'r17', originName: 'Nairobi', destinationName: 'Kitale', corridor: 'Nairobi-Eldoret', via: 'Eldoret', distanceKm: 380, durationMinutes: 450, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'r18', originName: 'Nairobi', destinationName: 'Busia', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 480, durationMinutes: 540, fareStandard: 2100, fareVip: 2500, fareVerified: true },
  { id: 'r19', originName: 'Nairobi', destinationName: 'Malaba', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 490, durationMinutes: 550, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'r20', originName: 'Nairobi', destinationName: 'Kisii', corridor: 'Nairobi-Kisumu', via: 'Kericho', distanceKm: 320, durationMinutes: 390, fareStandard: 1600, fareVip: 2000, fareVerified: true },
  { id: 'r21', originName: 'Nairobi', destinationName: 'Homa Bay', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 390, durationMinutes: 480, fareStandard: 1600, fareVip: 2000, fareVerified: true },
  { id: 'r22', originName: 'Nairobi', destinationName: 'Kendu Bay', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 380, durationMinutes: 460, fareStandard: 1600, fareVip: 2000, fareVerified: true },
  { id: 'r23', originName: 'Nairobi', destinationName: 'Oyugis', corridor: 'Nairobi-Kisumu', via: 'Kisii', distanceKm: 340, durationMinutes: 410, fareStandard: 1600, fareVip: 2000, fareVerified: false },
  { id: 'r24', originName: 'Nairobi', destinationName: 'Nyawita', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 370, durationMinutes: 440, fareStandard: 1600, fareVip: 2000, fareVerified: false },
  { id: 'r25', originName: 'Nairobi', destinationName: 'Siaya', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 380, durationMinutes: 450, fareStandard: 1800, fareVip: 2400, fareVerified: false },
  { id: 'r26', originName: 'Nairobi', destinationName: 'Mumias', corridor: 'Nairobi-Kisumu', via: 'Kakamega', distanceKm: 410, durationMinutes: 470, fareStandard: 1800, fareVip: 2400, fareVerified: false },
  { id: 'r27', originName: 'Nairobi', destinationName: 'Kapsabet', corridor: 'Nairobi-Kisumu', via: 'Eldoret', distanceKm: 350, durationMinutes: 400, fareStandard: 1800, fareVip: 2400, fareVerified: false },
  { id: 'r28', originName: 'Nairobi', destinationName: 'Kericho', corridor: 'Nairobi-Kisumu', via: 'Nakuru', distanceKm: 260, durationMinutes: 300, fareStandard: 1800, fareVip: 2400, fareVerified: true },

  // Nairobi to Rift Valley
  { id: 'r29', originName: 'Nairobi', destinationName: 'Nakuru', corridor: 'Nairobi-Nakuru', via: '', distanceKm: 160, durationMinutes: 180, fareStandard: 900, fareVip: 1200, fareVerified: true },
  { id: 'r30', originName: 'Nairobi', destinationName: 'Naivasha', corridor: 'Nairobi-Nakuru', via: '', distanceKm: 130, durationMinutes: 150, fareStandard: 700, fareVip: 900, fareVerified: false },
  { id: 'r31', originName: 'Nairobi', destinationName: 'Narok', corridor: 'Nairobi-Maasai Mara', via: '', distanceKm: 150, durationMinutes: 180, fareStandard: 600, fareVip: 800, fareVerified: false },

  // Nairobi to Eastern
  { id: 'r32', originName: 'Nairobi', destinationName: 'Meru', corridor: 'Nairobi-Meru', via: '', distanceKm: 250, durationMinutes: 300, fareStandard: 800, fareVip: 1100, fareVerified: false },
  { id: 'r33', originName: 'Nairobi', destinationName: 'Embu', corridor: 'Nairobi-Meru', via: '', distanceKm: 120, durationMinutes: 150, fareStandard: 500, fareVip: 700, fareVerified: false },
  { id: 'r34', originName: 'Nairobi', destinationName: 'Machakos', corridor: 'Nairobi-Machakos', via: '', distanceKm: 60, durationMinutes: 90, fareStandard: 300, fareVip: 400, fareVerified: false },
  { id: 'r35', originName: 'Nairobi', destinationName: 'Kibwezi', corridor: 'Nairobi-Mombasa', via: '', distanceKm: 200, durationMinutes: 240, fareStandard: 700, fareVip: 900, fareVerified: false },
  { id: 'r36', originName: 'Nairobi', destinationName: 'Mtito Andei', corridor: 'Nairobi-Mombasa', via: '', distanceKm: 230, durationMinutes: 270, fareStandard: 750, fareVip: 1000, fareVerified: false },
  { id: 'r37', originName: 'Nairobi', destinationName: 'Kitui', corridor: 'Nairobi-Eastern', via: '', distanceKm: 180, durationMinutes: 210, fareStandard: 600, fareVip: 800, fareVerified: false },

  // Nairobi to International
  { id: 'r38', originName: 'Nairobi', destinationName: 'Kampala', corridor: 'International', via: 'Busia', distanceKm: 750, durationMinutes: 840, fareStandard: 1800, fareVip: 2300, fareVerified: true },

  // === MOMBASA ROUTES ===
  // Mombasa to Western/North
  { id: 'r39', originName: 'Mombasa', destinationName: 'Kisumu', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 830, durationMinutes: 960, fareStandard: 2300, fareVip: 2800, fareBusiness: 2600, fareVerified: true },
  { id: 'r40', originName: 'Mombasa', destinationName: 'Eldoret', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 790, durationMinutes: 900, fareStandard: 2300, fareVip: 2800, fareVerified: false },
  { id: 'r41', originName: 'Mombasa', destinationName: 'Kitale', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 860, durationMinutes: 990, fareStandard: 2500, fareVip: 2900, fareBusiness: 2600, fareVerified: true },
  { id: 'r42', originName: 'Mombasa', destinationName: 'Busia', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 960, durationMinutes: 1080, fareStandard: 2400, fareVip: 2900, fareBusiness: 2600, fareVerified: true },
  { id: 'r43', originName: 'Mombasa', destinationName: 'Malaba', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 970, durationMinutes: 1090, fareStandard: 2500, fareVip: 3000, fareBusiness: 2700, fareVerified: true },
  { id: 'r44', originName: 'Mombasa', destinationName: 'Kisii', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 800, durationMinutes: 930, fareStandard: 2300, fareVip: 2800, fareVerified: false },
  { id: 'r45', originName: 'Mombasa', destinationName: 'Kendu Bay', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 860, durationMinutes: 1000, fareStandard: 2300, fareVip: 2800, fareVerified: false },
  { id: 'r46', originName: 'Mombasa', destinationName: 'Kapsabet', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 830, durationMinutes: 960, fareStandard: 2300, fareVip: 2800, fareVerified: false },
  { id: 'r47', originName: 'Mombasa', destinationName: 'Mumias', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 890, durationMinutes: 1020, fareStandard: 2300, fareVip: 2700, fareBusiness: 2500, fareVerified: true },
  { id: 'r48', originName: 'Mombasa', destinationName: 'Kakamega', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 880, durationMinutes: 1010, fareStandard: 2300, fareVip: 2800, fareVerified: false },
  { id: 'r49', originName: 'Mombasa', destinationName: 'Nyawita', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 850, durationMinutes: 980, fareStandard: 2300, fareVip: 2800, fareVerified: false },
  { id: 'r50', originName: 'Mombasa', destinationName: 'Bungoma', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 930, durationMinutes: 1070, fareStandard: 2500, fareVip: 3000, fareVerified: false },
  { id: 'r51', originName: 'Mombasa', destinationName: 'Webuye', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 950, durationMinutes: 1090, fareStandard: 2500, fareVip: 3000, fareVerified: false },
  { id: 'r52', originName: 'Mombasa', destinationName: 'Homa Bay', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 870, durationMinutes: 1020, fareStandard: 2300, fareVip: 2800, fareVerified: false },
  { id: 'r53', originName: 'Mombasa', destinationName: 'Kericho', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 740, durationMinutes: 870, fareStandard: 2200, fareVip: 2800, fareVerified: false },

  // Mombasa to Coast
  { id: 'r54', originName: 'Mombasa', destinationName: 'Malindi', corridor: 'Coast', via: '', distanceKm: 120, durationMinutes: 150, fareStandard: 1200, fareVip: 1600, fareVerified: false },
  { id: 'r55', originName: 'Mombasa', destinationName: 'Watamu', corridor: 'Coast', via: 'Malindi', distanceKm: 140, durationMinutes: 180, fareStandard: 1200, fareVip: 1600, fareVerified: false },
  { id: 'r56', originName: 'Mombasa', destinationName: 'Lamu', corridor: 'Coast', via: 'Malindi', distanceKm: 200, durationMinutes: 240, fareStandard: 1500, fareVip: 2000, fareVerified: false },
  { id: 'r57', originName: 'Mombasa', destinationName: 'Kibwezi', corridor: 'Nairobi-Mombasa', via: '', distanceKm: 340, durationMinutes: 390, fareStandard: 1000, fareVip: 1400, fareVerified: false },
  { id: 'r58', originName: 'Mombasa', destinationName: 'Kitui', corridor: 'Coast-Eastern', via: '', distanceKm: 380, durationMinutes: 450, fareStandard: 1200, fareVip: 1700, fareBusiness: 1400, fareVerified: true },
  { id: 'r59', originName: 'Mombasa', destinationName: 'Mtito Andei', corridor: 'Nairobi-Mombasa', via: '', distanceKm: 290, durationMinutes: 330, fareStandard: 900, fareVip: 1300, fareVerified: false },
  { id: 'r60', originName: 'Mombasa', destinationName: 'Voi', corridor: 'Nairobi-Mombasa', via: '', distanceKm: 160, durationMinutes: 180, fareStandard: 600, fareVip: 900, fareVerified: false },
  { id: 'r61', originName: 'Mombasa', destinationName: 'Mtwapa', corridor: 'Coast', via: '', distanceKm: 15, durationMinutes: 30, fareStandard: 300, fareVip: 500, fareVerified: false },
  { id: 'r62', originName: 'Mombasa', destinationName: 'Bamburi', corridor: 'Coast', via: '', distanceKm: 10, durationMinutes: 25, fareStandard: 300, fareVip: 500, fareVerified: false },
  { id: 'r63', originName: 'Mombasa', destinationName: 'Meru', corridor: 'Coast-Eastern', via: '', distanceKm: 630, durationMinutes: 720, fareStandard: 2000, fareVip: 2800, fareVerified: false },
  { id: 'r64', originName: 'Mombasa', destinationName: 'Nakuru', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 640, durationMinutes: 720, fareStandard: 2000, fareVip: 2600, fareVerified: false },
  { id: 'r65', originName: 'Mombasa', destinationName: 'Mpeketoni', corridor: 'Coast', via: 'Malindi', distanceKm: 220, durationMinutes: 270, fareStandard: 1500, fareVip: 2000, fareVerified: false },
  { id: 'r66', originName: 'Mombasa', destinationName: 'Ukunda', corridor: 'Coast', via: '', distanceKm: 35, durationMinutes: 60, fareStandard: 400, fareVip: 600, fareVerified: false },
  { id: 'r67', originName: 'Mombasa', destinationName: 'Mokowe', corridor: 'Coast', via: 'Lamu', distanceKm: 220, durationMinutes: 270, fareStandard: 1500, fareVip: 2000, fareVerified: false },
  { id: 'r68', originName: 'Mombasa', destinationName: 'Nairobi', corridor: 'Nairobi-Mombasa', via: 'Voi', distanceKm: 480, durationMinutes: 540, fareStandard: 1600, fareVip: 2200, fareBusiness: 1800, fareVerified: true },

  // === VOI ROUTES ===
  { id: 'r69', originName: 'Voi', destinationName: 'Nairobi', corridor: 'Nairobi-Mombasa', via: '', distanceKm: 330, durationMinutes: 330, fareStandard: 1800, fareVip: 2600, fareVerified: true },
  { id: 'r70', originName: 'Voi', destinationName: 'Bamburi', corridor: 'Coast', via: 'Mombasa', distanceKm: 175, durationMinutes: 210, fareStandard: 1000, fareVip: 1400, fareVerified: false },
  { id: 'r71', originName: 'Voi', destinationName: 'Busia', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 810, durationMinutes: 930, fareStandard: 2500, fareVip: 3000, fareVerified: false },
  { id: 'r72', originName: 'Voi', destinationName: 'Kakamega', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 730, durationMinutes: 860, fareStandard: 2500, fareVip: 3000, fareVerified: false },
  { id: 'r73', originName: 'Voi', destinationName: 'Nyawita', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 700, durationMinutes: 830, fareStandard: 2500, fareVip: 3000, fareVerified: false },
  { id: 'r74', originName: 'Voi', destinationName: 'Mombasa', corridor: 'Nairobi-Mombasa', via: '', distanceKm: 160, durationMinutes: 180, fareStandard: 600, fareVip: 900, fareVerified: false },
  { id: 'r75', originName: 'Voi', destinationName: 'Malindi', corridor: 'Coast', via: 'Mombasa', distanceKm: 280, durationMinutes: 330, fareStandard: 1200, fareVip: 1600, fareVerified: false },
  { id: 'r76', originName: 'Voi', destinationName: 'Mtwapa', corridor: 'Coast', via: 'Mombasa', distanceKm: 175, durationMinutes: 210, fareStandard: 1000, fareVip: 1400, fareVerified: false },
  { id: 'r77', originName: 'Voi', destinationName: 'Kisumu', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 680, durationMinutes: 810, fareStandard: 2500, fareVip: 3000, fareVerified: false },
  { id: 'r78', originName: 'Voi', destinationName: 'Athi River', corridor: 'Nairobi-Mombasa', via: '', distanceKm: 300, durationMinutes: 300, fareStandard: 1500, fareVip: 2000, fareVerified: false },

  // === MALINDI ROUTES ===
  { id: 'r79', originName: 'Malindi', destinationName: 'Nairobi', corridor: 'Nairobi-Mombasa', via: 'Mombasa', distanceKm: 560, durationMinutes: 660, fareStandard: 1700, fareVip: 2600, fareBusiness: 2200, fareVerified: true },
  { id: 'r80', originName: 'Malindi', destinationName: 'Nakuru', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 720, durationMinutes: 840, fareStandard: 2200, fareVip: 2700, fareBusiness: 2300, fareVerified: true },
  { id: 'r81', originName: 'Malindi', destinationName: 'Lamu', corridor: 'Coast', via: '', distanceKm: 80, durationMinutes: 90, fareStandard: 600, fareVip: 900, fareVerified: false },
  { id: 'r82', originName: 'Malindi', destinationName: 'Mombasa', corridor: 'Coast', via: '', distanceKm: 120, durationMinutes: 150, fareStandard: 1200, fareVip: 1600, fareVerified: false },
  { id: 'r83', originName: 'Malindi', destinationName: 'Bamburi', corridor: 'Coast', via: 'Mombasa', distanceKm: 130, durationMinutes: 180, fareStandard: 1200, fareVip: 1600, fareVerified: false },
  { id: 'r84', originName: 'Malindi', destinationName: 'Mokowe', corridor: 'Coast', via: 'Lamu', distanceKm: 100, durationMinutes: 120, fareStandard: 700, fareVip: 1000, fareVerified: false },
  { id: 'r85', originName: 'Malindi', destinationName: 'Watamu', corridor: 'Coast', via: '', distanceKm: 20, durationMinutes: 30, fareStandard: 400, fareVip: 600, fareVerified: false },
  { id: 'r86', originName: 'Malindi', destinationName: 'Kilifi', corridor: 'Coast', via: '', distanceKm: 60, durationMinutes: 75, fareStandard: 500, fareVip: 800, fareVerified: false },
  { id: 'r87', originName: 'Malindi', destinationName: 'Voi', corridor: 'Coast', via: 'Mombasa', distanceKm: 280, durationMinutes: 330, fareStandard: 1200, fareVip: 1600, fareVerified: false },
  { id: 'r88', originName: 'Malindi', destinationName: 'Mpeketoni', corridor: 'Coast', via: '', distanceKm: 60, durationMinutes: 75, fareStandard: 500, fareVip: 800, fareVerified: false },

  // === LAMU ROUTES ===
  { id: 'r89', originName: 'Lamu', destinationName: 'Nairobi', corridor: 'Nairobi-Mombasa', via: 'Malindi', distanceKm: 680, durationMinutes: 800, fareStandard: 1700, fareVip: 2200, fareVerified: false },
  { id: 'r90', originName: 'Lamu', destinationName: 'Malindi', corridor: 'Coast', via: '', distanceKm: 80, durationMinutes: 90, fareStandard: 600, fareVip: 900, fareVerified: false },
  { id: 'r91', originName: 'Lamu', destinationName: 'Bamburi', corridor: 'Coast', via: 'Malindi', distanceKm: 210, durationMinutes: 270, fareStandard: 1200, fareVip: 1600, fareVerified: false },
  { id: 'r92', originName: 'Lamu', destinationName: 'Watamu', corridor: 'Coast', via: 'Malindi', distanceKm: 100, durationMinutes: 120, fareStandard: 700, fareVip: 1000, fareVerified: false },
  { id: 'r93', originName: 'Lamu', destinationName: 'Mombasa', corridor: 'Coast', via: 'Malindi', distanceKm: 200, durationMinutes: 240, fareStandard: 1500, fareVip: 2000, fareVerified: false },
  { id: 'r94', originName: 'Lamu', destinationName: 'Mokowe', corridor: 'Coast', via: '', distanceKm: 20, durationMinutes: 30, fareStandard: 300, fareVip: 500, fareVerified: false },
  { id: 'r95', originName: 'Lamu', destinationName: 'Kilifi', corridor: 'Coast', via: 'Malindi', distanceKm: 140, durationMinutes: 165, fareStandard: 800, fareVip: 1200, fareVerified: false },
  { id: 'r96', originName: 'Lamu', destinationName: 'Mpeketoni', corridor: 'Coast', via: '', distanceKm: 40, durationMinutes: 45, fareStandard: 400, fareVip: 600, fareVerified: false },

  // === WESTERN/RIFT VALLEY ROUTES ===
  { id: 'r97', originName: 'Eldoret', destinationName: 'Nairobi', corridor: 'Nairobi-Eldoret', via: 'Nakuru', distanceKm: 310, durationMinutes: 360, fareStandard: 1200, fareVip: 1800, fareVerified: false },
  { id: 'r98', originName: 'Eldoret', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 790, durationMinutes: 900, fareStandard: 2300, fareVip: 2800, fareVerified: false },
  { id: 'r99', originName: 'Kitale', destinationName: 'Nairobi', corridor: 'Nairobi-Eldoret', via: 'Eldoret', distanceKm: 380, durationMinutes: 450, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'r100', originName: 'Kitale', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 860, durationMinutes: 990, fareStandard: 2500, fareVip: 2900, fareBusiness: 2600, fareVerified: true },
  { id: 'r101', originName: 'Kisii', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Kericho', distanceKm: 320, durationMinutes: 390, fareStandard: 1600, fareVip: 2000, fareVerified: true },
  { id: 'r102', originName: 'Kisii', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 800, durationMinutes: 930, fareStandard: 2300, fareVip: 2800, fareVerified: false },
  { id: 'r103', originName: 'Kisii', destinationName: 'Voi', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 650, durationMinutes: 750, fareStandard: 2000, fareVip: 2800, fareVerified: false },
  { id: 'r104', originName: 'Kakamega', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 400, durationMinutes: 450, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'r105', originName: 'Kakamega', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 880, durationMinutes: 1010, fareStandard: 2300, fareVip: 2800, fareVerified: false },
  { id: 'r106', originName: 'Bungoma', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Kakamega', distanceKm: 450, durationMinutes: 510, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'r107', originName: 'Bungoma', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 930, durationMinutes: 1070, fareStandard: 2500, fareVip: 3000, fareVerified: false },
  { id: 'r108', originName: 'Busia', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 480, durationMinutes: 540, fareStandard: 2100, fareVip: 2500, fareVerified: true },
  { id: 'r109', originName: 'Busia', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 960, durationMinutes: 1080, fareStandard: 2400, fareVip: 2900, fareBusiness: 2600, fareVerified: true },
  { id: 'r110', originName: 'Homa Bay', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 870, durationMinutes: 1020, fareStandard: 2300, fareVip: 2800, fareVerified: false },
  { id: 'r111', originName: 'Nakuru', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 640, durationMinutes: 720, fareStandard: 2000, fareVip: 2600, fareVerified: false },
  { id: 'r112', originName: 'Nakuru', destinationName: 'Bamburi', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 650, durationMinutes: 750, fareStandard: 2000, fareVip: 2600, fareVerified: false },
  { id: 'r113', originName: 'Nakuru', destinationName: 'Malindi', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 720, durationMinutes: 840, fareStandard: 2200, fareVip: 2700, fareBusiness: 2300, fareVerified: true },
  { id: 'r114', originName: 'Nakuru', destinationName: 'Mtwapa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 655, durationMinutes: 770, fareStandard: 2000, fareVip: 2600, fareVerified: false },
  { id: 'r115', originName: 'Nakuru', destinationName: 'Kisumu', corridor: 'Western', via: 'Kericho', distanceKm: 200, durationMinutes: 240, fareStandard: 1000, fareVip: 1400, fareVerified: false },
  { id: 'r116', originName: 'Kericho', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Nakuru', distanceKm: 260, durationMinutes: 300, fareStandard: 1200, fareVip: 1800, fareVerified: false },
  { id: 'r117', originName: 'Kericho', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 740, durationMinutes: 870, fareStandard: 2200, fareVip: 2800, fareVerified: false },
  { id: 'r118', originName: 'Kisumu', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 830, durationMinutes: 960, fareStandard: 2300, fareVip: 2800, fareBusiness: 2600, fareVerified: true },
  { id: 'r119', originName: 'Kisumu', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Kericho', distanceKm: 350, durationMinutes: 390, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'r120', originName: 'Siaya', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 380, durationMinutes: 450, fareStandard: 1800, fareVip: 2400, fareVerified: false },
  { id: 'r121', originName: 'Siaya', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 860, durationMinutes: 1000, fareStandard: 2300, fareVip: 2800, fareVerified: false },
  { id: 'r122', originName: 'Mtito Andei', destinationName: 'Nairobi', corridor: 'Nairobi-Mombasa', via: '', distanceKm: 230, durationMinutes: 270, fareStandard: 750, fareVip: 1000, fareVerified: false },
  { id: 'r123', originName: 'Mtito Andei', destinationName: 'Voi', corridor: 'Nairobi-Mombasa', via: '', distanceKm: 100, durationMinutes: 120, fareStandard: 400, fareVip: 600, fareVerified: false },
  { id: 'r124', originName: 'Mtito Andei', destinationName: 'Mombasa', corridor: 'Nairobi-Mombasa', via: '', distanceKm: 290, durationMinutes: 330, fareStandard: 900, fareVip: 1300, fareVerified: false },
  { id: 'r125', originName: 'Kibwezi', destinationName: 'Mombasa', corridor: 'Nairobi-Mombasa', via: '', distanceKm: 340, durationMinutes: 390, fareStandard: 1000, fareVip: 1400, fareVerified: false },
  { id: 'r126', originName: 'Kibwezi', destinationName: 'Nairobi', corridor: 'Nairobi-Mombasa', via: '', distanceKm: 200, durationMinutes: 240, fareStandard: 700, fareVip: 900, fareVerified: false },
  { id: 'r127', originName: 'Athi River', destinationName: 'Voi', corridor: 'Nairobi-Mombasa', via: '', distanceKm: 300, durationMinutes: 300, fareStandard: 1500, fareVip: 2000, fareVerified: false },
  { id: 'r128', originName: 'Athi River', destinationName: 'Mombasa', corridor: 'Nairobi-Mombasa', via: '', distanceKm: 460, durationMinutes: 480, fareStandard: 1600, fareVip: 2200, fareVerified: false },
  { id: 'r129', originName: 'Athi River', destinationName: 'Bamburi', corridor: 'Nairobi-Mombasa', via: '', distanceKm: 470, durationMinutes: 510, fareStandard: 1600, fareVip: 2200, fareVerified: false },
  { id: 'r130', originName: 'Athi River', destinationName: 'Mtito Andei', corridor: 'Nairobi-Mombasa', via: '', distanceKm: 170, durationMinutes: 180, fareStandard: 600, fareVip: 900, fareVerified: false },
  { id: 'r131', originName: 'Machakos', destinationName: 'Malindi', corridor: 'Eastern-Coast', via: 'Nairobi', distanceKm: 620, durationMinutes: 720, fareStandard: 1800, fareVip: 2400, fareVerified: false },
  { id: 'r132', originName: 'Embu', destinationName: 'Mombasa', corridor: 'Eastern-Coast', via: 'Nairobi', distanceKm: 600, durationMinutes: 690, fareStandard: 1800, fareVip: 2400, fareVerified: false },
  { id: 'r133', originName: 'Bomet', destinationName: 'Mombasa', corridor: 'Rift-Coast', via: 'Nairobi', distanceKm: 800, durationMinutes: 930, fareStandard: 2200, fareVip: 2800, fareVerified: false },
  { id: 'r134', originName: 'Watamu', destinationName: 'Nairobi', corridor: 'Nairobi-Mombasa', via: 'Malindi', distanceKm: 580, durationMinutes: 680, fareStandard: 1700, fareVip: 2200, fareVerified: false },
  { id: 'r135', originName: 'Watamu', destinationName: 'Mombasa', corridor: 'Coast', via: 'Malindi', distanceKm: 140, durationMinutes: 180, fareStandard: 1200, fareVip: 1600, fareVerified: false },
  { id: 'r136', originName: 'Watamu', destinationName: 'Lamu', corridor: 'Coast', via: 'Malindi', distanceKm: 100, durationMinutes: 120, fareStandard: 700, fareVip: 1000, fareVerified: false },
  { id: 'r137', originName: 'Kilifi', destinationName: 'Nairobi', corridor: 'Nairobi-Mombasa', via: 'Mombasa', distanceKm: 500, durationMinutes: 570, fareStandard: 1700, fareVip: 2200, fareVerified: false },
  { id: 'r138', originName: 'Kilifi', destinationName: 'Mombasa', corridor: 'Coast', via: '', distanceKm: 55, durationMinutes: 75, fareStandard: 500, fareVip: 800, fareVerified: false },
  { id: 'r139', originName: 'Bamburi', destinationName: 'Nairobi', corridor: 'Nairobi-Mombasa', via: 'Mombasa', distanceKm: 485, durationMinutes: 540, fareStandard: 1500, fareVip: 1900, fareVerified: false },
  { id: 'r140', originName: 'Bamburi', destinationName: 'Mombasa', corridor: 'Coast', via: '', distanceKm: 10, durationMinutes: 25, fareStandard: 300, fareVip: 500, fareVerified: false },
  { id: 'r141', originName: 'Malaba', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 490, durationMinutes: 550, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'r142', originName: 'Malaba', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 970, durationMinutes: 1090, fareStandard: 2500, fareVip: 3000, fareBusiness: 2700, fareVerified: true },
  { id: 'r143', originName: 'Meru', destinationName: 'Nairobi', corridor: 'Nairobi-Meru', via: '', distanceKm: 250, durationMinutes: 300, fareStandard: 800, fareVip: 1100, fareVerified: false },
  { id: 'r144', originName: 'Meru', destinationName: 'Mombasa', corridor: 'Eastern-Coast', via: 'Nairobi', distanceKm: 630, durationMinutes: 720, fareStandard: 2000, fareVip: 2800, fareVerified: false },
  { id: 'r145', originName: 'Kitui', destinationName: 'Nairobi', corridor: 'Eastern', via: '', distanceKm: 180, durationMinutes: 210, fareStandard: 600, fareVip: 800, fareVerified: false },
  { id: 'r146', originName: 'Kitui', destinationName: 'Mombasa', corridor: 'Eastern-Coast', via: '', distanceKm: 380, durationMinutes: 450, fareStandard: 1200, fareVip: 1700, fareBusiness: 1400, fareVerified: true },
  { id: 'r147', originName: 'Kendu Bay', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 380, durationMinutes: 460, fareStandard: 1600, fareVip: 2000, fareVerified: true },
  { id: 'r148', originName: 'Kendu Bay', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 860, durationMinutes: 1000, fareStandard: 2300, fareVip: 2800, fareVerified: false },
  { id: 'r149', originName: 'Oyugis', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Kisii', distanceKm: 340, durationMinutes: 410, fareStandard: 1600, fareVip: 2000, fareVerified: false },
  { id: 'r150', originName: 'Oyugis', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 820, durationMinutes: 950, fareStandard: 2300, fareVip: 2800, fareVerified: false },
  { id: 'r151', originName: 'Narok', destinationName: 'Nairobi', corridor: 'Nairobi-Maasai Mara', via: '', distanceKm: 150, durationMinutes: 180, fareStandard: 600, fareVip: 800, fareVerified: false },
  { id: 'r152', originName: 'Narok', destinationName: 'Mombasa', corridor: 'Rift-Coast', via: 'Nairobi', distanceKm: 630, durationMinutes: 720, fareStandard: 1800, fareVip: 2400, fareVerified: false },
  { id: 'r153', originName: 'Nyawita', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 370, durationMinutes: 440, fareStandard: 1600, fareVip: 2000, fareVerified: false },
  { id: 'r154', originName: 'Nyawita', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 850, durationMinutes: 980, fareStandard: 2300, fareVip: 2800, fareVerified: false },
  { id: 'r155', originName: 'Webuye', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Bungoma', distanceKm: 470, durationMinutes: 530, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'r156', originName: 'Webuye', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 950, durationMinutes: 1090, fareStandard: 2500, fareVip: 3000, fareVerified: false },
  { id: 'r157', originName: 'Kapsabet', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Eldoret', distanceKm: 350, durationMinutes: 400, fareStandard: 1800, fareVip: 2400, fareVerified: false },
  { id: 'r158', originName: 'Kapsabet', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 830, durationMinutes: 960, fareStandard: 2300, fareVip: 2800, fareVerified: false },
  { id: 'r159', originName: 'Mumias', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Kakamega', distanceKm: 410, durationMinutes: 470, fareStandard: 1800, fareVip: 2400, fareVerified: false },
  { id: 'r160', originName: 'Mumias', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 890, durationMinutes: 1020, fareStandard: 2300, fareVip: 2700, fareBusiness: 2500, fareVerified: true },
]

export const routeMap = new Map(routes.map(r => [`${r.originName}-${r.destinationName}`, r]))
