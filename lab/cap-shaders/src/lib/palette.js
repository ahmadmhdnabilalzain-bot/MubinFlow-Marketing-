import * as THREE from 'three';

// Brand tokens, display-space sRGB. Same names as the page CSS tokens.
// ColorManagement is off so a hex arrives in the shader untouched.
THREE.ColorManagement.enabled = false;

export const TOKENS = {
  ink: '#0a0c0d',
  deep: '#0e3b40',
  electric: '#2fb3a8',
  coral: '#ff6b4a',
  rose: '#ffb08a',
  sand: '#f6e9d6',
};

export function colour(name) {
  return new THREE.Color(TOKENS[name]);
}
