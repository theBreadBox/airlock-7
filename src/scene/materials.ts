import * as THREE from 'three'

/**
 * Shared materials, created once at module scope. Everything in the room is
 * procedural (MeshStandard + emissive) — no downloaded textures or models,
 * which keeps the repo self-contained and license-clean.
 */

export const wallMat = new THREE.MeshStandardMaterial({
  color: '#2a3038',
  metalness: 0.55,
  roughness: 0.6,
})

export const floorMat = new THREE.MeshStandardMaterial({
  color: '#1a1e24',
  metalness: 0.4,
  roughness: 0.85,
})

export const trimMat = new THREE.MeshStandardMaterial({
  color: '#3c444f',
  metalness: 0.7,
  roughness: 0.4,
})

export const darkMetalMat = new THREE.MeshStandardMaterial({
  color: '#22262c',
  metalness: 0.6,
  roughness: 0.5,
})

export const crateMat = new THREE.MeshStandardMaterial({
  color: '#41474e',
  metalness: 0.3,
  roughness: 0.8,
})

export const pipeMat = new THREE.MeshStandardMaterial({
  color: '#4c5560',
  metalness: 0.8,
  roughness: 0.35,
})

/** Warning-orange accents (locker, hazard trim). */
export const accentMat = new THREE.MeshStandardMaterial({
  color: '#b4551e',
  metalness: 0.4,
  roughness: 0.6,
})
