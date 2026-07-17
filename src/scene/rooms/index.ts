import type { ComponentType } from 'react'
import { MaintenanceBay } from './MaintenanceBay'
import { PressureControl } from './PressureControl'
import { ReactorSpine } from './ReactorSpine'
import { SensorGallery } from './SensorGallery'
import { PodBay } from './PodBay'

/** Level id (levels.ts) → room component. Adding a deck registers here. */
export const ROOMS: Record<string, ComponentType> = {
  bay: MaintenanceBay,
  pressure: PressureControl,
  reactor: ReactorSpine,
  sensors: SensorGallery,
  podbay: PodBay,
}
