import { useGLTF } from '@react-three/drei'

/** Meshopt-compressed Kenney CC0 models. See public/models/CREDITS.md. */
export const scenery = {
  house: '/models/scenery/house.glb',
  office: '/models/scenery/office.glb',
  garage: '/models/scenery/garage.glb',
  shop: '/models/scenery/shop.glb',
  billboard: '/models/scenery/billboard.glb',
  lamp: '/models/scenery/lamp.glb',
  palm: '/models/scenery/palm.glb',
  palmBend: '/models/scenery/palm-bend.glb',
  carSedan: '/models/scenery/car-sedan.glb',
  carTaxi: '/models/scenery/car-taxi.glb',
  carHatch: '/models/scenery/car-hatch.glb',
  parasol: '/models/scenery/parasol.glb',
  parasolB: '/models/scenery/parasol-b.glb',
  umbrella: '/models/scenery/umbrella.glb',
  rock: '/models/scenery/rock.glb',
  column: '/models/scenery/column.glb',
  tower: '/models/scenery/tower.glb',
  palmeira: '/models/scenery/palmeira-alta.glb',
  carro: '/models/scenery/carro.glb',
  carroSuv: '/models/scenery/carro-suv.glb',
  carro911: '/models/scenery/carro-911-branco.glb',
  hotel: '/models/scenery/predio-hotel-pessego.glb',
  residencial: '/models/scenery/predio-residencial-amarelo.glb',
} as const

export function preloadScenery(): void {
  useGLTF.preload(scenery.palmeira)
  useGLTF.preload(scenery.umbrella)
  useGLTF.preload(scenery.carro)
  useGLTF.preload(scenery.carroSuv)
  useGLTF.preload(scenery.carro911)
  useGLTF.preload(scenery.hotel)
  useGLTF.preload(scenery.residencial)
}
