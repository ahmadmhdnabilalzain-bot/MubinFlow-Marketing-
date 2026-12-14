import * as THREE from 'three';

// Brand tokens, display-space sRGB. Same names as the page CSS tokens.
// ColorManagement is off so a hex arrives in the shader untouched.
THREE.ColorManagement.enabled = false;

export const TOKENS = {
  ink: '#0a0d24',
  deep: '#1a2bd6',
  electric: '#3d52ff',
  coral: '#ff6b4a',
  rose: '#ff9fbd',
  sand: '#f6e9d6',
};

export function colour(name) {
  return new THREE.Color(TOKENS[name]);
}
