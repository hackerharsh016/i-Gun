import * as THREE from 'three';

export const ControllerState = {
  quaternion: new THREE.Quaternion(),
  acceleration: new THREE.Vector3(),
  velocity: new THREE.Vector2(), // For virtual joystick
  gestures: [] as string[],
  
  consumeGesture: (gesture: string) => {
    const index = ControllerState.gestures.indexOf(gesture);
    if (index > -1) {
      ControllerState.gestures.splice(index, 1);
      return true;
    }
    return false;
  }
};
