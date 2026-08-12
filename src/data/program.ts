import { ProgramDay } from '../types'

export const DEFAULT_PROGRAM: ProgramDay[] = [
  {
    id: 'push-a', name: 'Push A', focus: 'Pectoraux',
    items: [
      { exerciseId: 'developpe-couche-barre', sets: 4, repsLabel: '6-8' },
      { exerciseId: 'developpe-incline-halteres', sets: 3, repsLabel: '8-10' },
      { exerciseId: 'developpe-militaire-barre', sets: 3, repsLabel: '8-10' },
      { exerciseId: 'elevations-laterales', sets: 3, repsLabel: '12-15' },
      { exerciseId: 'extension-triceps-poulie', sets: 3, repsLabel: '10-12' },
      { exerciseId: 'extension-triceps-nuque', sets: 3, repsLabel: '10-12' },
    ],
  },
  {
    id: 'pull-a', name: 'Pull A', focus: 'Dos (largeur)',
    items: [
      { exerciseId: 'tractions', sets: 4, repsLabel: '6-10' },
      { exerciseId: 'rowing-barre', sets: 4, repsLabel: '8-10' },
      { exerciseId: 'tirage-horizontal-poulie', sets: 3, repsLabel: '10-12' },
      { exerciseId: 'face-pull', sets: 3, repsLabel: '15' },
      { exerciseId: 'curl-barre', sets: 3, repsLabel: '10-12' },
      { exerciseId: 'curl-marteau', sets: 3, repsLabel: '10-12' },
    ],
  },
  {
    id: 'legs-a', name: 'Legs A', focus: 'Quadriceps',
    items: [
      { exerciseId: 'squat-barre', sets: 4, repsLabel: '6-8' },
      { exerciseId: 'presse-a-cuisses', sets: 3, repsLabel: '10-12' },
      { exerciseId: 'fentes-marchees', sets: 3, repsLabel: '10/jambe' },
      { exerciseId: 'leg-extension', sets: 3, repsLabel: '12-15' },
      { exerciseId: 'mollets-debout', sets: 4, repsLabel: '12-15' },
    ],
  },
  {
    id: 'push-b', name: 'Push B', focus: 'Épaules',
    items: [
      { exerciseId: 'developpe-militaire-barre', sets: 4, repsLabel: '6-8' },
      { exerciseId: 'developpe-incline-barre', sets: 3, repsLabel: '8-10' },
      { exerciseId: 'dips', sets: 3, repsLabel: '8-12' },
      { exerciseId: 'elevations-laterales', sets: 4, repsLabel: '12-15' },
      { exerciseId: 'ecarte-poulie', sets: 3, repsLabel: '12-15' },
      { exerciseId: 'extension-triceps-corde', sets: 3, repsLabel: '12' },
    ],
  },
  {
    id: 'pull-b', name: 'Pull B', focus: 'Dos (épaisseur) + bras',
    items: [
      { exerciseId: 'souleve-de-terre', sets: 4, repsLabel: '5-6' },
      { exerciseId: 'rowing-t-bar', sets: 3, repsLabel: '8-10' },
      { exerciseId: 'tirage-vertical-large', sets: 3, repsLabel: '10-12' },
      { exerciseId: 'oiseau', sets: 3, repsLabel: '15' },
      { exerciseId: 'curl-pupitre', sets: 3, repsLabel: '10-12' },
      { exerciseId: 'curl-concentre', sets: 3, repsLabel: '12' },
    ],
  },
  {
    id: 'legs-b', name: 'Legs B', focus: 'Ischios / fessiers',
    items: [
      { exerciseId: 'souleve-de-terre-roumain', sets: 4, repsLabel: '8-10' },
      { exerciseId: 'hip-thrust', sets: 3, repsLabel: '10-12' },
      { exerciseId: 'leg-curl', sets: 3, repsLabel: '12-15' },
      { exerciseId: 'fentes-bulgares', sets: 3, repsLabel: '10/jambe' },
      { exerciseId: 'mollets-debout', sets: 4, repsLabel: '15' },
      { exerciseId: 'releve-jambes-suspendu', sets: 3, repsLabel: '15' },
      { exerciseId: 'crunch-poulie', sets: 3, repsLabel: '15' },
    ],
  },
  { id: 'repos', name: 'Repos', focus: 'Récupération complète', items: [] },
]

export const INDICATOR_LIFTS = ['squat-barre', 'developpe-couche-barre', 'souleve-de-terre', 'developpe-militaire-barre', 'rowing-barre', 'tractions']
export const GOAL_END_DATE = '2027-01-15'
