export interface Town {
  id: string
  name: string
  region: string
}

export const towns: Town[] = [
  // Coast
  { id: '1', name: 'Mombasa', region: 'Coast' },
  { id: '2', name: 'Malindi', region: 'Coast' },
  { id: '3', name: 'Lamu', region: 'Coast' },
  { id: '4', name: 'Diani', region: 'Coast' },
  { id: '5', name: 'Kilifi', region: 'Coast' },
  { id: '6', name: 'Voi', region: 'Coast' },
  { id: '7', name: 'Mariakani', region: 'Coast' },
  { id: '8', name: 'Kwale', region: 'Coast' },
  { id: '52', name: 'Watamu', region: 'Coast' },
  { id: '53', name: 'Bamburi', region: 'Coast' },
  { id: '54', name: 'Mtwapa', region: 'Coast' },
  { id: '55', name: 'Mpeketoni', region: 'Coast' },
  { id: '56', name: 'Ukunda', region: 'Coast' },
  { id: '57', name: 'Mokowe', region: 'Coast' },

  // Nairobi area
  { id: '9', name: 'Nairobi', region: 'Nairobi' },
  { id: '10', name: 'Thika', region: 'Nairobi' },
  { id: '11', name: 'Juja', region: 'Nairobi' },
  { id: '12', name: 'Ruiru', region: 'Nairobi' },
  { id: '13', name: 'Kikuyu', region: 'Nairobi' },
  { id: '14', name: 'Limuru', region: 'Nairobi' },
  { id: '15', name: 'Athi River', region: 'Nairobi' },
  { id: '16', name: 'Kitengela', region: 'Nairobi' },

  // Rift Valley
  { id: '17', name: 'Nakuru', region: 'Rift Valley' },
  { id: '18', name: 'Naivasha', region: 'Rift Valley' },
  { id: '19', name: 'Eldoret', region: 'Rift Valley' },
  { id: '20', name: 'Kericho', region: 'Rift Valley' },
  { id: '21', name: 'Bomet', region: 'Rift Valley' },
  { id: '22', name: 'Narok', region: 'Rift Valley' },
  { id: '23', name: 'Kisii', region: 'Rift Valley' },
  { id: '24', name: 'Kisumu', region: 'Rift Valley' },
  { id: '25', name: 'Migori', region: 'Rift Valley' },
  { id: '26', name: 'Homa Bay', region: 'Rift Valley' },
  { id: '27', name: 'Kakamega', region: 'Rift Valley' },
  { id: '28', name: 'Bungoma', region: 'Rift Valley' },
  { id: '29', name: 'Webuye', region: 'Rift Valley' },
  { id: '30', name: 'Kitale', region: 'Rift Valley' },
  { id: '31', name: 'Eldama Ravine', region: 'Rift Valley' },
  { id: '32', name: 'Kabarnet', region: 'Rift Valley' },
  { id: '33', name: "Moi's Bridge", region: 'Rift Valley' },
  { id: '58', name: 'Siaya', region: 'Rift Valley' },
  { id: '59', name: 'Busia', region: 'Rift Valley' },
  { id: '60', name: 'Malaba', region: 'Rift Valley' },
  { id: '61', name: 'Kendu Bay', region: 'Rift Valley' },
  { id: '62', name: 'Oyugis', region: 'Rift Valley' },
  { id: '63', name: 'Nyawita', region: 'Rift Valley' },
  { id: '64', name: 'Mumias', region: 'Rift Valley' },
  { id: '65', name: 'Kapsabet', region: 'Rift Valley' },

  // Eastern
  { id: '34', name: 'Meru', region: 'Eastern' },
  { id: '35', name: 'Embu', region: 'Eastern' },
  { id: '36', name: 'Nyeri', region: 'Eastern' },
  { id: '37', name: 'Karatina', region: 'Eastern' },
  { id: '38', name: "Murang'a", region: 'Eastern' },
  { id: '39', name: 'Sagana', region: 'Eastern' },
  { id: '40', name: 'Machakos', region: 'Eastern' },
  { id: '41', name: 'Makindu', region: 'Eastern' },
  { id: '42', name: 'Mtito Andei', region: 'Eastern' },
  { id: '43', name: 'Kibwezi', region: 'Eastern' },
  { id: '44', name: 'Wote', region: 'Eastern' },
  { id: '45', name: 'Garissa', region: 'Eastern' },
  { id: '46', name: 'Mandera', region: 'Eastern' },
  { id: '47', name: 'Wajir', region: 'Eastern' },
  { id: '48', name: 'Isiolo', region: 'Eastern' },
  { id: '49', name: 'Marsabit', region: 'Eastern' },
  { id: '50', name: 'Lodwar', region: 'Eastern' },
  { id: '51', name: 'Kakuma', region: 'Eastern' },
  { id: '66', name: 'Kitui', region: 'Eastern' },

  // International
  { id: '67', name: 'Kampala', region: 'International' },
]

export const townMap = new Map(towns.map(t => [t.name, t]))
